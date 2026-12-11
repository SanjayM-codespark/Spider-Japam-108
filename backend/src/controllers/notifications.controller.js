const { query } = require("../config/db");
const { toStoredPath, removeStoredFile } = require("../config/uploads");
const { paginateQuery } = require("../utils/pagination");
const fcm = require("../services/fcm");

// Android does not show a notification image larger than this.
const MAX_IMAGE_BYTES = 1024 * 1024;

const toId = (value) => (/^\d+$/.test(String(value || "")) ? Number(value) : null);

/**
 * Where a phone can fetch uploaded files from. PUBLIC_URL is the address of
 * this server including its base path; without it the address the admin panel
 * used for this request is taken.
 */
const publicUrl = (req) => {
    if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/+$/, "");
    const protocol = (req.get("x-forwarded-proto") || req.protocol).split(",")[0].trim();
    const base = (process.env.BASE_PATH || "").replace(/\/+$/, "");
    return `${protocol}://${req.get("x-forwarded-host") || req.get("host")}${base}`;
};

/**
 * Checks the chosen category, subcategory and content, each optional below the
 * one before, and returns what the app needs to open that page. Only what the
 * app can show is accepted: active categories and published content.
 */
const readTarget = async (body) => {
    const categoryId = toId(body.category_id);
    const subcategoryId = toId(body.subcategory_id);
    const contentId = toId(body.content_id);
    const target = { categoryId: null, subcategoryId: null, contentId: null, data: {} };

    if (!categoryId) {
        if (subcategoryId || contentId) return { error: "Choose a category first." };
        return target;
    }

    const category = await query(
        "SELECT name FROM categories WHERE id = $1 AND status = 'active'",
        [categoryId],
    );
    if (!category.rowCount) return { error: "That category is not available." };
    target.categoryId = categoryId;
    target.data = { categoryId, categoryName: category.rows[0].name };

    if (subcategoryId) {
        const subcategory = await query(
            "SELECT name FROM subcategories WHERE id = $1 AND category_id = $2 AND status = 'active'",
            [subcategoryId, categoryId],
        );
        if (!subcategory.rowCount) return { error: "That subcategory is not available." };
        target.subcategoryId = subcategoryId;
        Object.assign(target.data, { subcategoryId, subcategoryName: subcategory.rows[0].name });
    }

    if (contentId) {
        const content = await query(
            `SELECT 1 FROM sacred_library
             WHERE id = $1 AND category_id = $2 AND status = 'published'
               AND ($3::int IS NULL OR subcategory_id = $3)`,
            [contentId, categoryId, subcategoryId],
        );
        if (!content.rowCount) return { error: "That content is not available." };
        target.contentId = contentId;
        target.data.contentId = contentId;
    }

    return target;
};

/** GET /api/admin/notifications/targets: the choices for the three dropdowns. */
const listTargets = async (req, res) => {
    const categoryId = toId(req.query.category_id);
    const subcategoryId = toId(req.query.subcategory_id);

    const categories = await query(
        "SELECT id, name FROM categories WHERE status = 'active' ORDER BY name",
    );
    let subcategories = [];
    let contents = [];
    if (categoryId) {
        subcategories = (await query(
            "SELECT id, name FROM subcategories WHERE category_id = $1 AND status = 'active' ORDER BY name",
            [categoryId],
        )).rows;
        // A category without subcategories lists its content straight away.
        if (subcategoryId || !subcategories.length) {
            contents = (await query(
                `SELECT id, title AS name FROM sacred_library
                 WHERE category_id = $1 AND status = 'published'
                   AND ($2::int IS NULL OR subcategory_id = $2)
                 ORDER BY title`,
                [categoryId, subcategoryId],
            )).rows;
        }
    }

    return res.json({ success: true, categories: categories.rows, subcategories, contents });
};

/** GET /api/admin/notifications: what has been sent, newest first. */
const listNotifications = async (req, res) => {
    const { rows, pagination } = await paginateQuery(query, req, {
        sql: `SELECT n.id, n.title, n.body, n.image_url, n.status, n.error, n.created_at,
                     c.name AS category_name, s.name AS subcategory_name, sl.title AS content_title
              FROM push_notifications n
              LEFT JOIN categories c ON c.id = n.category_id
              LEFT JOIN subcategories s ON s.id = n.subcategory_id
              LEFT JOIN sacred_library sl ON sl.id = n.content_id
              ORDER BY n.id DESC`,
        countSql: "SELECT COUNT(*)::int AS total FROM push_notifications",
    });

    return res.json({
        success: true,
        configured: fcm.isConfigured(),
        notifications: rows,
        ...(pagination && { pagination }),
    });
};

/**
 * POST /api/admin/notifications (multipart): sends one to every phone.
 * The image is optional.
 */
const createNotification = async (req, res) => {
    const imageUrl = req.file ? toStoredPath(req.file.filename) : "";
    // A request that is turned down must not leave its upload behind.
    const reject = async (message, status = 400) => {
        await removeStoredFile(imageUrl);
        return res.status(status).json({ success: false, message });
    };

    const title = String(req.body?.title || "").trim();
    const body = String(req.body?.message || "").trim();
    if (!title) return reject("Title is required.");
    if (title.length > 100) return reject("Title must be 100 characters or fewer.");
    if (!body) return reject("Message is required.");
    if (body.length > 500) return reject("Message must be 500 characters or fewer.");
    if (req.file && req.file.size > MAX_IMAGE_BYTES) return reject("Image must be 1 MB or smaller.");
    if (!fcm.isConfigured()) {
        return reject("Push notifications are not set up on this server yet.", 503);
    }

    const target = await readTarget(req.body);
    if (target.error) return reject(target.error);

    let failure = "";
    try {
        await fcm.sendToAll({
            title,
            body,
            imageUrl: imageUrl && `${publicUrl(req)}${imageUrl}`,
            data: target.data,
        });
    } catch (err) {
        failure = err.message || "Sending failed.";
        console.error("Push notification failed:", failure);
    }

    // A failed one is kept too, so the history shows what happened.
    await query(
        `INSERT INTO push_notifications
             (title, body, image_url, category_id, subcategory_id, content_id, status, error)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
            title,
            body,
            imageUrl,
            target.categoryId,
            target.subcategoryId,
            target.contentId,
            failure ? "failed" : "sent",
            failure,
        ],
    );

    if (failure) {
        return res.status(502).json({ success: false, message: `Not sent: ${failure}` });
    }
    return res.status(201).json({ success: true, message: "Notification sent." });
};

/** DELETE /api/admin/notifications/:id: removes the history entry only. */
const deleteNotification = async (req, res) => {
    const id = toId(req.params.id);
    const result = id
        ? await query("DELETE FROM push_notifications WHERE id = $1 RETURNING image_url", [id])
        : { rowCount: 0 };
    if (!result.rowCount) {
        return res.status(404).json({ success: false, message: "Notification not found." });
    }
    await removeStoredFile(result.rows[0].image_url);
    return res.json({ success: true });
};

module.exports = {
    listTargets,
    listNotifications,
    createNotification,
    deleteNotification,
};
