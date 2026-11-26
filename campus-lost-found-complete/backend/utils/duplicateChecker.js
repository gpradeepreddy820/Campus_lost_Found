
const Item = require("../models/Item");

const findDuplicates = async (item) => {
  const name = item.name.trim();
  const location = item.location.trim();

  const duplicates = await Item.find({
    type: item.type,
    category: item.category,
    name: {
      $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      $options: "i"
    },
    location: {
      $regex: `^${location.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      $options: "i"
    },
    status: { $in: ["Open", "Claim Pending"] }
  }).limit(5);

  return duplicates;
};

module.exports = findDuplicates;
