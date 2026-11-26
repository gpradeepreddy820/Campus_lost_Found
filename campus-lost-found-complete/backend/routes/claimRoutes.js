const router = require("express").Router();
const { protect, adminOnly } = require("../middleware/authMiddleware");
const c = require("../controllers/claimController");
router.post("/", protect, c.createClaim);
router.get("/mine", protect, c.myClaims);
router.get("/", protect, adminOnly, c.allClaims);
router.patch("/:id", protect, adminOnly, c.reviewClaim);
module.exports = router;
