const Item = require("../models/Item");
const Claim = require("../models/Claim");

exports.listItems = async (req, res) => {
  try {
    const { search, category, location, type, status } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (location) filter.location = { $regex: location, $options: "i" };
    if (status) filter.status = status;
    if (search) filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { location: { $regex: search, $options: "i" } }
    ];
    const items = await Item.find(filter).populate("reportedBy", "name").sort({ createdAt: -1 });
    res.json(items);
  } catch (error) { res.status(500).json({ message: "Could not load items." }); }
};

exports.createItem = async (req, res) => {
  try {
    const { type, name, category, description, location, date } = req.body;
    if (!type || !name || !category || !description || !location || !date)
      return res.status(400).json({ message: "Please complete all required item details." });
    const item = await Item.create({
      type, name, category, description, location, date,
      image: req.file ? `/uploads/${req.file.filename}` : "",
      reportedBy: req.user._id
    });
    res.status(201).json({ message: "Item report submitted.", item });
  } catch (error) { res.status(500).json({ message: "Could not submit report.", error: error.message }); }
};

exports.myItems = async (req, res) => {
  const items = await Item.find({ reportedBy: req.user._id }).sort({ createdAt: -1 });
  res.json(items);
};

exports.updateItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found." });
    if (req.user.role !== "admin" && String(item.reportedBy) !== String(req.user._id))
      return res.status(403).json({ message: "You cannot edit this listing." });
    const allowed = ["name", "category", "description", "location", "status"];
    allowed.forEach(key => { if (req.body[key] !== undefined) item[key] = req.body[key]; });
    await item.save();
    res.json({ message: "Listing updated.", item });
  } catch (error) { res.status(500).json({ message: "Could not update listing." }); }
};

exports.deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found." });
    if (req.user.role !== "admin" && String(item.reportedBy) !== String(req.user._id))
      return res.status(403).json({ message: "You cannot delete this listing." });
    await Claim.deleteMany({ item: item._id });
    await item.deleteOne();
    res.json({ message: "Listing and related claims deleted." });
  } catch (error) { res.status(500).json({ message: "Could not delete listing." }); }
};
