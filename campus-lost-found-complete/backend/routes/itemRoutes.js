const router = require("express").Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const c = require("../controllers/itemController");

const uploadDir = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${path.extname(file.originalname).toLowerCase()}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype))
});

router.get("/", c.listItems);
router.post("/", protect, upload.single("image"), c.createItem);
router.get("/mine", protect, c.myItems);
router.patch("/:id", protect, c.updateItem);
router.delete("/:id", protect, c.deleteItem);
module.exports = router;
