const multer = require("multer");
const { MONGO_URI } = require("../config");
const GridFsStorage = require("multer-gridfs-storage").GridFsStorage;

const ALLOWED_MIME_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

const sanitizeName = (name) =>
  String(name || "photo.jpg")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(-60);

const storage = new GridFsStorage({
  url: MONGO_URI,
  options: { useNewUrlParser: true, useUnifiedTopology: true },
  file: (req, file) => {
    return {
      bucketName: "photos",
      filename: `${Date.now()}profile_${sanitizeName(file.originalname)}`,
    };
  },
});

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only PNG, JPG, and WebP images are allowed."), false);
  }
};

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});
