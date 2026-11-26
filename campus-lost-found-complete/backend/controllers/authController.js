const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

function makeToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

exports.register = async (req, res) => {
  try {
    const { name, studentId, email, password } = req.body;
    if (!name || !studentId || !email || !password)
      return res.status(400).json({ message: "Please complete all required fields." });
    if (password.length < 8)
      return res.status(400).json({ message: "Password must contain at least 8 characters." });
    const exists = await User.findOne({ $or: [{ email: email.toLowerCase() }, { studentId }] });
    if (exists) return res.status(409).json({ message: "Email or student ID is already registered." });
    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ name, studentId, email, password: hashed });
    res.status(201).json({
      message: "Account created successfully.",
      token: makeToken(user),
      user: { id: user._id, name: user.name, email: user.email, studentId: user.studentId, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: "Could not create account.", error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || "").toLowerCase() });
    if (!user || !(await bcrypt.compare(password || "", user.password)))
      return res.status(401).json({ message: "Incorrect email or password." });
    res.json({
      message: "Login successful.",
      token: makeToken(user),
      user: { id: user._id, name: user.name, email: user.email, studentId: user.studentId, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed." });
  }
};

exports.me = async (req, res) => res.json({ user: req.user });
