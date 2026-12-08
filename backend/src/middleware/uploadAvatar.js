const multer = require("multer");
const path = require("path");
const fs = require("fs");
const fsp = require("fs/promises");
const crypto = require("crypto");

const uploadDirectory = path.resolve(__dirname, "..", "..", "uploads", "avatars");
fs.mkdirSync(uploadDirectory, { recursive: true });

const allowedTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp"
]);

const allowedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp"]);

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadDirectory);
  },
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `avatar-${crypto.randomUUID()}${extension}`);
  }
});

const uploadAvatar = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
    files: 1
  },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!allowedTypes.has(file.mimetype) || !allowedExtensions.has(extension)) {
      return callback(new Error("Please upload a valid JPG, PNG, or WEBP image."));
    }
    callback(null, true);
  }
});

/**
 * Inspect file header magic bytes so spoofed extensions or MIME types cannot pass as images.
 * Returns "image/jpeg", "image/png", "image/webp", or null.
 */
async function detectAvatarFileType(filePath) {
  let handle;
  try {
    handle = await fsp.open(filePath, "r");
    const buffer = Buffer.alloc(12);
    const { bytesRead } = await handle.read(buffer, 0, 12, 0);

    if (
      bytesRead >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    ) {
      return "image/jpeg";
    }

    if (
      bytesRead >= 8 &&
      buffer.subarray(0, 8).equals(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
      )
    ) {
      return "image/png";
    }

    if (
      bytesRead >= 12 &&
      buffer.toString("latin1", 0, 4) === "RIFF" &&
      buffer.toString("latin1", 8, 12) === "WEBP"
    ) {
      return "image/webp";
    }

    return null;
  } catch {
    return null;
  } finally {
    await handle?.close().catch(() => {});
  }
}

uploadAvatar.uploadDirectory = uploadDirectory;
uploadAvatar.detectAvatarFileType = detectAvatarFileType;

module.exports = uploadAvatar;
