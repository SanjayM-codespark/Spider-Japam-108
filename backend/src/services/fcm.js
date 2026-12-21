const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");

/**
 * Sends push notifications through Firebase Cloud Messaging's HTTP v1 API.
 *
 * It needs the service account key of the Firebase project, downloaded from
 * Firebase console > Project settings > Service accounts. The file is a secret:
 * it lives on the server only and is never committed.
 *
 * Every phone subscribes to a shared topic and to one of its own, so the server
 * holds no push tokens.
 */

const TOPIC = "all-users";
const SCOPE = "https://www.googleapis.com/auth/firebase.messaging";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

const keyPath = () =>
    path.resolve(
        __dirname,
        "..",
        "..",
        process.env.FIREBASE_SERVICE_ACCOUNT || "firebase-service-account.json",
    );

const readKey = () => {
    let key;
    try {
        key = JSON.parse(fs.readFileSync(keyPath(), "utf8"));
    } catch (err) {
        return null;
    }
    return key.project_id && key.client_email && key.private_key ? key : null;
};

const isConfigured = () => readKey() !== null;

let cached = null; // {token, expiresAt, email}

const accessToken = async (key) => {
    if (cached && cached.email === key.client_email && cached.expiresAt > Date.now()) {
        return cached.token;
    }

    const assertion = jwt.sign({ scope: SCOPE }, key.private_key, {
        algorithm: "RS256",
        issuer: key.client_email,
        audience: TOKEN_URL,
        expiresIn: 3600,
    });
    const response = await fetch(TOKEN_URL, {
        method: "POST",
        body: new URLSearchParams({
            grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
            assertion,
        }),
        signal: AbortSignal.timeout(15000),
    });
    const data = await response.json();
    if (!response.ok || !data.access_token) {
        throw new Error(data.error_description || data.error || "Firebase refused the service account.");
    }

    // A minute early, so a token never runs out on its way to Firebase.
    cached = {
        token: data.access_token,
        expiresAt: Date.now() + (data.expires_in - 60) * 1000,
        email: key.client_email,
    };
    return cached.token;
};

/**
 * @param {{title: string, body: string, imageUrl?: string, data?: object}} message
 */
const send = async (topic, { title, body, imageUrl, data = {} }) => {
    const key = readKey();
    if (!key) {
        throw new Error("Push notifications are not set up on this server.");
    }

    const token = await accessToken(key);
    const response = await fetch(
        `https://fcm.googleapis.com/v1/projects/${key.project_id}/messages:send`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                message: {
                    topic,
                    notification: { title, body, ...(imageUrl && { image: imageUrl }) },
                    // FCM only carries strings here.
                    data: Object.fromEntries(
                        Object.entries(data).map(([name, value]) => [name, String(value)]),
                    ),
                    android: {
                        priority: "high",
                        notification: { channel_id: "announcements" },
                    },
                },
            }),
            signal: AbortSignal.timeout(15000),
        },
    );

    if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error?.message || `Firebase answered ${response.status}.`);
    }
};

const sendToAll = (message) => send(TOPIC, message);

/** One install, which subscribes to a topic of its own. The app builds the same name. */
const sendToDevice = (deviceId, message) =>
    send(`device-${deviceId.replace(/[^a-zA-Z0-9_.~-]/g, "-")}`, message);

module.exports = { isConfigured, sendToAll, sendToDevice, TOPIC };
