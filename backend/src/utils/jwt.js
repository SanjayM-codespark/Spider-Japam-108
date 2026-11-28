const jwt = require("jsonwebtoken");
const { getAppConfig } = require("../services/appConfig");

// The secret and expiry come from the settings table (see services/appConfig).
// Until the database is ready there is no secret, so tokens are neither issued
// nor accepted.
function currentConfig() {
    const config = getAppConfig();
    if (!config || !config.jwtSecret) {
        throw new Error("Server is still starting; please try again shortly.");
    }
    return config;
}

function signToken(payload) {
    const { jwtSecret, jwtExpiresIn } = currentConfig();
    return jwt.sign(payload, jwtSecret, { expiresIn: jwtExpiresIn || "7d" });
}

function verifyToken(token) {
    return jwt.verify(token, currentConfig().jwtSecret);
}

module.exports = { signToken, verifyToken };
