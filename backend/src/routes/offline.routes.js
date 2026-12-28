const express = require("express");
const zlib = require("zlib");
const { currentBundle } = require("../services/offlineBundle");

const router = express.Router();

// The package is several MB of text, which gzip shrinks to a fraction.
let packed = { version: null, data: null };

// The app sends the version it holds and is only sent the package when it differs.
router.get("/offline/bundle", async (req, res) => {
    try {
        const bundle = await currentBundle();
        if (req.query.version === bundle.version) {
            return res.json({ success: true, unchanged: true });
        }
        if (!req.acceptsEncodings("gzip")) {
            return res.json({ success: true, bundle });
        }
        if (packed.version !== bundle.version) {
            packed = { version: bundle.version, data: zlib.gzipSync(JSON.stringify({ success: true, bundle })) };
        }
        res.set({ "Content-Type": "application/json; charset=utf-8", "Content-Encoding": "gzip", Vary: "Accept-Encoding" });
        return res.send(packed.data);
    } catch (err) {
        console.error("offline bundle error:", err.message);
        return res.status(500).json({ success: false, message: "Could not build the offline content." });
    }
});

module.exports = router;
