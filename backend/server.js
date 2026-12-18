const express = require("express");
const session = require("express-session");
const dotenv = require("dotenv");
const db = require("./database");
const path = require("path");
const fs = require("fs");
const multer = require("multer");

dotenv.config({
    path: path.join(__dirname, ".env")
});

const app = express();
const PORT = 3000;

// Create uploads folder
const uploadFolder = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadFolder, { recursive: true });

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Admin session
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: false
    }
}));

// Admin authentication
function requireAdmin(req, res, next) {
    if (req.session && req.session.isAdmin) {
        return next();
    }

    return res.status(401).json({
        message: "Please log in as admin"
    });
}

// Image upload settings
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadFolder);
    },
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const uniqueName = Date.now() + "-" +
            Math.round(Math.random() * 1E9) + extension;

        cb(null, uniqueName);
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPG, PNG and WEBP images are allowed."));
        }
    }
});

// Validate Google Maps link
function validMapLink(value) {
    try {
        const url = new URL(value);

        const allowedHosts = [
            "google.com",
            "www.google.com",
            "maps.google.com",
            "maps.app.goo.gl",
            "goo.gl",
            "google.co.in",
            "www.google.co.in"
        ];

        return (
            url.protocol === "https:" &&
            allowedHosts.includes(url.hostname)
        );
    } catch {
        return false;
    }
}

// Validate destination details
function validateDestination(body) {
    const {
        name,
        state,
        map_link,
        description
    } = body;

    if (
        typeof name !== "string" ||
        typeof state !== "string" ||
        typeof map_link !== "string" ||
        typeof description !== "string"
    ) {
        return false;
    }

    if (
        name.trim().length < 2 ||
        name.trim().length > 60 ||
        state.trim().length < 2 ||
        state.trim().length > 60 ||
        description.trim().length < 10 ||
        description.trim().length > 500 ||
        !validMapLink(map_link.trim())
    ) {
        return false;
    }

    // Validate attraction names and links
    for (let i = 1; i <= 3; i++) {
        const attractionName = body[`attraction${i}_name`];
        const attractionLink = body[`attraction${i}_link`];

        if (
            typeof attractionName !== "string" ||
            typeof attractionLink !== "string"
        ) {
            return false;
        }

        if (attractionName.trim() || attractionLink.trim()) {
            if (
                attractionName.trim().length < 2 ||
                attractionName.trim().length > 100 ||
                !validMapLink(attractionLink.trim())
            ) {
                return false;
            }
        }
    }

    return true;
}

// Serve admin login page
app.get("/south-india-control", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "admin.html"));
});

// Protect dashboard
app.get("/dashboard.html", requireAdmin, (req, res) => {
    res.sendFile(path.join(__dirname, "..", "dashboard.html"));
});

// Block direct admin file access
app.get("/admin.html", (req, res) => {
    res.sendStatus(404);
});

// Admin login
app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;

    if (
        username !== process.env.ADMIN_USERNAME ||
        password !== process.env.ADMIN_PASSWORD
    ) {
        return res.status(401).json({
            message: "Invalid username or password"
        });
    }

    req.session.isAdmin = true;

    res.status(200).json({
        message: "Admin login successful"
    });
});

// Admin logout
app.post("/api/admin/logout", (req, res) => {
    req.session.destroy(() => {
        res.status(200).json({
            message: "Logged out successfully"
        });
    });
});

// Check admin status
app.get("/api/admin/status", (req, res) => {
    res.json({
        isAdmin: Boolean(req.session?.isAdmin)
    });
});

// GET all destinations
app.get("/api/destinations", (req, res) => {
    const destinations = db.prepare(
        "SELECT * FROM destinations ORDER BY id"
    ).all();

    res.status(200).json(destinations);
});

// GET one destination
app.get("/api/destinations/:id", (req, res) => {
    const id = Number(req.params.id);

    const destination = db.prepare(
        "SELECT * FROM destinations WHERE id = ?"
    ).get(id);

    if (!destination) {
        return res.status(404).json({
            message: "Destination not found"
        });
    }

    res.status(200).json(destination);
});

// POST new destination (admin only)
app.post(
    "/api/destinations",
    requireAdmin,
    upload.single("image"),
    (req, res) => {
        if (!validateDestination(req.body)) {
            if (req.file) fs.unlinkSync(req.file.path);

            return res.status(400).json({
                message: "Please enter valid destination, description and attraction details."
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a destination image."
            });
        }

        const {
            name,
            state,
            map_link,
            description,
            attraction1_name,
            attraction1_link,
            attraction2_name,
            attraction2_link,
            attraction3_name,
            attraction3_link
        } = req.body;

        const image = "/uploads/" + req.file.filename;

        const result = db.prepare(`
            INSERT INTO destinations (
                name, state, image, map_link, description,
                attraction1_name, attraction1_link,
                attraction2_name, attraction2_link,
                attraction3_name, attraction3_link
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
            name.trim(),
            state.trim(),
            image,
            map_link.trim(),
            description.trim(),
            attraction1_name.trim(),
            attraction1_link.trim(),
            attraction2_name.trim(),
            attraction2_link.trim(),
            attraction3_name.trim(),
            attraction3_link.trim()
        );

        const destination = db.prepare(
            "SELECT * FROM destinations WHERE id = ?"
        ).get(result.lastInsertRowid);

        res.status(201).json({
            message: "Destination added successfully",
            destination
        });
    }
);

// PUT update destination (admin only)
app.put(
    "/api/destinations/:id",
    requireAdmin,
    upload.single("image"),
    (req, res) => {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id < 1) {
            if (req.file) fs.unlinkSync(req.file.path);

            return res.status(400).json({
                message: "Invalid destination ID"
            });
        }

        const existing = db.prepare(
            "SELECT * FROM destinations WHERE id = ?"
        ).get(id);

        if (!existing) {
            if (req.file) fs.unlinkSync(req.file.path);

            return res.status(404).json({
                message: "Destination not found"
            });
        }

        if (!validateDestination(req.body)) {
            if (req.file) fs.unlinkSync(req.file.path);

            return res.status(400).json({
                message: "Please enter valid destination, description and attraction details."
            });
        }

        const {
            name,
            state,
            map_link,
            description,
            attraction1_name,
            attraction1_link,
            attraction2_name,
            attraction2_link,
            attraction3_name,
            attraction3_link
        } = req.body;

        const image = req.file
            ? "/uploads/" + req.file.filename
            : existing.image;

        db.prepare(`
            UPDATE destinations
            SET
                name = ?,
                state = ?,
                image = ?,
                map_link = ?,
                description = ?,
                attraction1_name = ?,
                attraction1_link = ?,
                attraction2_name = ?,
                attraction2_link = ?,
                attraction3_name = ?,
                attraction3_link = ?
            WHERE id = ?
        `).run(
            name.trim(),
            state.trim(),
            image,
            map_link.trim(),
            description.trim(),
            attraction1_name.trim(),
            attraction1_link.trim(),
            attraction2_name.trim(),
            attraction2_link.trim(),
            attraction3_name.trim(),
            attraction3_link.trim(),
            id
        );

        const updated = db.prepare(
            "SELECT * FROM destinations WHERE id = ?"
        ).get(id);

        res.status(200).json({
            message: "Destination updated successfully",
            destination: updated
        });
    }
);

// DELETE destination (admin only)
app.delete("/api/destinations/:id", requireAdmin, (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            message: "Invalid destination ID"
        });
    }

    const result = db.prepare(
        "DELETE FROM destinations WHERE id = ?"
    ).run(id);

    if (result.changes === 0) {
        return res.status(404).json({
            message: "Destination not found"
        });
    }

    res.status(200).json({
        message: "Destination deleted successfully"
    });
});

// Handle upload errors
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            message: err.code === "LIMIT_FILE_SIZE"
                ? "Image must be 5 MB or smaller."
                : err.message
        });
    }

    if (err) {
        return res.status(400).json({
            message: err.message
        });
    }

    next();
});

// Block public access to backend files
app.use("/backend", (req, res) => {
    res.sendStatus(404);
});

// Serve uploaded images
app.use("/uploads", express.static(uploadFolder));

// Serve public website files
app.use(express.static(path.join(__dirname, "..")));

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});