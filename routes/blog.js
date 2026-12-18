const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const Blog = require("../models/blog");
const { requireAuth } = require("../middlewares/authentication");

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const userUploadDir = path.join(__dirname, "..", "public", "uploads", String(req.user._id));
    fs.mkdirSync(userUploadDir, { recursive: true });
    return cb(null, userUploadDir);
  },
  filename: function (req, file, cb) {
    const safeName = path.basename(file.originalname);
    return cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed for the cover image."));
    }
    return cb(null, true);
  },
});

router.get("/add-new", requireAuth, (req, res) => {
  return res.render("addBlog", {
    user: req.user,
  });
});

router.get("/:id", async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate("createdBy", "name");
    if (!blog) return res.redirect("/");
    return res.render("blog", {
      user: req.user,
      blog,
    });
  } catch (error) {
    return res.redirect("/");
  }
});

router.post("/", requireAuth, (req, res) => {
  upload.single("coverImage")(req, res, async (err) => {
    if (err) {
      return res.status(400).render("addBlog", {
        user: req.user,
        error: err.message || "Failed to upload cover image.",
      });
    }

    const { title, body } = req.body;
    if (!title?.trim() || !body?.trim()) {
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).render("addBlog", {
        user: req.user,
        error: "Title and body are required.",
      });
    }

    await Blog.create({
      title,
      body,
      createdBy: req.user._id,
      coverImageURL: req.file ? `/uploads/${req.user._id}/${req.file.filename}` : undefined,
    });

    return res.redirect("/");
  });
});

module.exports = router;
