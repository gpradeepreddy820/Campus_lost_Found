const Claim = require("../models/Claim");
const Item = require("../models/Item");

exports.createClaim = async (req, res) => {
  try {
    const { itemId, proof } = req.body;
    if (!itemId || !proof || proof.trim().length < 10)
      return res.status(400).json({ message: "Select an item and provide at least 10 characters of proof." });
    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ message: "Item not found." });
    if (String(item.reportedBy) === String(req.user._id))
      return res.status(400).json({ message: "You cannot claim your own listing." });
    if (item.status === "Recovered" || item.status === "Closed")
      return res.status(400).json({ message: "This item is no longer available for claims." });
    const existing = await Claim.findOne({ item: itemId, claimant: req.user._id });
    if (existing) return res.status(409).json({ message: "You have already submitted a claim for this item." });
    const claim = await Claim.create({ item: itemId, claimant: req.user._id, proof });
    item.status = "Claim Pending";
    await item.save();
    res.status(201).json({ message: "Claim submitted for review.", claim });
  } catch (error) { res.status(500).json({ message: "Could not submit claim." }); }
};

exports.myClaims = async (req, res) => {
  const claims = await Claim.find({ claimant: req.user._id })
    .populate("item").sort({ createdAt: -1 });
  res.json(claims);
};

exports.allClaims = async (req, res) => {
  const claims = await Claim.find().populate("item").populate("claimant", "name email studentId")
    .sort({ createdAt: -1 });
  res.json(claims);
};

exports.reviewClaim = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Approved", "Rejected"].includes(status))
      return res.status(400).json({ message: "Status must be Approved or Rejected." });
    const claim = await Claim.findById(req.params.id).populate("item");
    if (!claim) return res.status(404).json({ message: "Claim not found." });
    claim.status = status;
    claim.reviewedBy = req.user._id;
    claim.reviewedAt = new Date();
    await claim.save();
    if (claim.item) {
      const pending = await Claim.countDocuments({ item: claim.item._id, status: "Pending" });
      if (status === "Approved") {
        claim.item.status = "Recovered";
        await Claim.updateMany({ item: claim.item._id, _id: { $ne: claim._id }, status: "Pending" }, { status: "Rejected", reviewedBy: req.user._id, reviewedAt: new Date() });
      } else if (pending === 0) {
        claim.item.status = "Open";
      }
      await claim.item.save();
    }
    res.json({ message: `Claim ${status.toLowerCase()}.`, claim });
  } catch (error) { res.status(500).json({ message: "Could not update claim." }); }
};
