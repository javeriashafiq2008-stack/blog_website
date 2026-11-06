const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const validator = require("validator");
const User = require("../model/usermodel.cjs");

const sanitizeUser = (user) => {
  const plain = user.get ? user.get({ plain: true }) : user;
  const { password, ...safe } = plain;
  // Older rows may predate the role enum; default them to the safe reader role.
  return { ...safe, role: safe.role || "reader" };
};

const signToken = (user) =>
  jwt.sign({ id: user.userid }, process.env.JWT_SECRET, { expiresIn: "7d" });

const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name?.trim() || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ message: "Invalid email address" });
    }

    const existing = await User.findOne({ where: { email: email.toLowerCase() } });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const allowedSelfRoles = ["reader", "user"];
    const assignedRole = allowedSelfRoles.includes(role) ? "reader" : "reader";

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase(),
      password: hashedPassword,
      role: assignedRole,
    });

    return res.status(201).json({
      message: "Registration successful",
      data: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ message: "Registration failed", error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ where: { email: email.toLowerCase() } });
    if (!user || !user.password) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = signToken(user);

    return res.status(200).json({
      message: "Login successful",
      data: {
        token,
        user: sanitizeUser(user),
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Login failed", error: error.message });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    return res.status(200).json({
      message: "Current user fetched",
      data: sanitizeUser(req.user),
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch user", error: error.message });
  }
};

const getUser = async (req, res) => {
  try {
    const { id } = req.params;
    const isAdmin = req.user.role === "admin";
    const isSelf = req.user.userid === id;

    if (!isAdmin && !isSelf) {
      return res.status(403).json({ message: "You can only view your own profile" });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ message: "User fetched", data: sanitizeUser(user) });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch user", error: error.message });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({ order: [["createdAt", "DESC"]] });
    return res.status(200).json({
      message: "Users fetched",
      data: users.map(sanitizeUser),
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch users", error: error.message });
  }
};

const addUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name?.trim() || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ message: "Invalid email address" });
    }

    const allowedRoles = ["reader", "author", "admin"];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const existing = await User.findOne({ where: { email: email.toLowerCase() } });
    if (existing) {
      return res.status(409).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase(),
      password: hashedPassword,
      role,
    });

    return res.status(201).json({ message: "User created", data: sanitizeUser(user) });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create user", error: error.message });
  }
};

const updateData = async (req, res) => {
  try {
    const { id } = req.params;
    const isAdmin = req.user.role === "admin";
    const isSelf = req.user.userid === id;

    if (!isAdmin && !isSelf) {
      return res.status(403).json({ message: "You can only update your own account" });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { name, email, password, role } = req.body;
    const updates = {};

    if (name?.trim()) updates.name = name.trim();

    if (email) {
      if (!validator.isEmail(email)) {
        return res.status(400).json({ message: "Invalid email address" });
      }
      const duplicate = await User.findOne({ where: { email: email.toLowerCase() } });
      if (duplicate && duplicate.userid !== id) {
        return res.status(409).json({ message: "Email already in use" });
      }
      updates.email = email.toLowerCase();
    }

    if (password) {
      updates.password = await bcrypt.hash(password, 12);
    }

    if (role !== undefined) {
      if (!isAdmin) {
        return res.status(403).json({ message: "Only admins can change roles" });
      }
      const allowedRoles = ["reader", "author", "admin"];
      if (!allowedRoles.includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }
      updates.role = role;
    }

    await user.update(updates);

    return res.status(200).json({ message: "User updated", data: sanitizeUser(user) });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update user", error: error.message });
  }
};

const deleteuser = async (req, res) => {
  try {
    const { id } = req.params;
    const isAdmin = req.user.role === "admin";
    const isSelf = req.user.userid === id;

    if (!isAdmin && !isSelf) {
      return res.status(403).json({ message: "You can only delete your own account" });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await user.destroy();
    return res.status(200).json({ message: "User deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete user", error: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = req.user;
    const updates = {};

    if (name?.trim()) updates.name = name.trim();

    if (email) {
      if (!validator.isEmail(email)) {
        return res.status(400).json({ message: "Invalid email address" });
      }
      const duplicate = await User.findOne({ where: { email: email.toLowerCase() } });
      if (duplicate && duplicate.userid !== user.userid) {
        return res.status(409).json({ message: "Email already in use" });
      }
      updates.email = email.toLowerCase();
    }

    await user.update(updates);
    return res.status(200).json({ message: "Profile updated", data: sanitizeUser(user) });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update profile", error: error.message });
  }
};

const uploadProfileImage = async (req, res) => {
  try {
    if (!req.file?.path) {
      return res.status(400).json({ message: "No image uploaded" });
    }

    await req.user.update({ profileImage: req.file.path });

    return res.status(200).json({
      message: "Profile image updated",
      data: sanitizeUser(req.user),
      imageUrl: req.file.path,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to upload image", error: error.message });
  }
};

module.exports = {
  register,
  login,
  getCurrentUser,
  getUser,
  addUser,
  updateData,
  deleteuser,
  getAllUsers,
  updateProfile,
  uploadProfileImage,
};
