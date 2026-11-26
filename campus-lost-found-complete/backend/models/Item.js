const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
  type: { type: String, enum: ["Lost", "Found"], required: true },
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  location: { type: String, required: true },
  date: { type: Date, required: true },
  image: { type: String, default: "" },
  status: { type: String, enum: ["Open", "Claim Pending", "Recovered", "Closed"], default: "Open" },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

module.exports = mongoose.model("Item", itemSchema);
