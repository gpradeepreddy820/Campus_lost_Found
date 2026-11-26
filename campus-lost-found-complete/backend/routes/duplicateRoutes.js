
const router = require("express").Router();
const { protect } = require("../middleware/authMiddleware");
const findDuplicates = require("../utils/duplicateChecker");

router.post("/", protect, async (req, res) => {
  try {
    const { type, name, category, location } = req.body;

    if (!type || !name || !category || !location) {
      return res.status(400).json({
        message: "Please provide all required item details."
      });
    }

    const duplicates = await findDuplicates({
      type,
      name,
      category,
      location
    });

    res.status(200).json({
      hasDuplicates: duplicates.length > 0,
      count: duplicates.length,
      duplicates
    });

  } catch (error) {
    console.error("Duplicate check error:", error);

    res.status(500).json({
      message: "Unable to check duplicate items."
    });
  }
});

module.exports = router;