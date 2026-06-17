const bcrypt = require("bcryptjs");
const express = require("express");
const fs = require("fs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const auth = require("../middleware/auth");
const { getRoleConfig } = require("../utils/roles");

const router = express.Router();
const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, "../../uploads"),
    filename: (_req, file, cb) => {
      const safeName = file.originalname.replace(/[^a-zA-Z0-9.]/g, "-");
      cb(null, `${Date.now()}-${safeName}`);
    }
  })
});

function signToken(user, role) {
  return jwt.sign({ id: user._id, role }, process.env.JWT_SECRET || "dev_secret_change_me", {
    expiresIn: "7d"
  });
}

function publicUser(user, role) {
  const obj = user.toObject();
  delete obj.passwordHash;
  return { ...obj, role };
}

router.post("/signup", async (req, res, next) => {
  try {
    const { role, username, phone, password } = req.body;
    if (!username || !phone || !password) {
      return res.status(400).json({ message: "Username, phone, and password are required" });
    }

    const { model, dashboard } = getRoleConfig(role);
    const existing = await model.findOne({ username: username.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: "Username already exists" });
    }

    const user = await model.create({
      username,
      phone,
      passwordHash: await bcrypt.hash(password, 10)
    });

    res.status(201).json({
      token: signToken(user, role),
      dashboard,
      user: publicUser(user, role)
    });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { role = "admin", username, password } = req.body;
    const { model, dashboard } = getRoleConfig(role);
    const user = await model.findOne({ username: String(username || "").toLowerCase().trim() });

    if (!user || !(await bcrypt.compare(password || "", user.passwordHash))) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    res.json({
      token: signToken(user, role),
      dashboard,
      user: publicUser(user, role)
    });
  } catch (err) {
    next(err);
  }
});

router.get("/me", auth(), (req, res) => {
  res.json({ user: publicUser(req.user, req.userRole) });
});

router.patch("/profile", auth(), async (req, res, next) => {
  try {
    const { model } = getRoleConfig(req.userRole);
    const profile = req.body.profile || req.body;
    const update = {};

    Object.entries(profile).forEach(([key, value]) => {
      update[`profile.${key}`] = value;
    });

    const user = await model
      .findByIdAndUpdate(req.user._id, { $set: update }, { new: true })
      .select("-passwordHash");

    res.json({ user: publicUser(user, req.userRole) });
  } catch (err) {
    next(err);
  }
});

router.post("/profile/photo", auth(), upload.single("photo"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Photo file is required" });
    }

    const photoUrl = `/uploads/${req.file.filename}`;
    const { model } = getRoleConfig(req.userRole);
    const user = await model
      .findByIdAndUpdate(req.user._id, { $set: { "profile.photoUrl": photoUrl } }, { new: true })
      .select("-passwordHash");

    res.json({ photoUrl, user: publicUser(user, req.userRole) });
  } catch (err) {
    next(err);
  }
});

router.patch("/account", auth(), async (req, res, next) => {
  try {
    const { model } = getRoleConfig(req.userRole);
    const profile = req.body.profile || {};
    const update = {};

    if (req.body.phone !== undefined) update.phone = req.body.phone;
    Object.entries(profile).forEach(([key, value]) => {
      update[`profile.${key}`] = value;
    });

    const user = await model.findByIdAndUpdate(req.user._id, { $set: update }, { new: true }).select("-passwordHash");
    res.json({ user: publicUser(user, req.userRole) });
  } catch (err) {
    next(err);
  }
});

router.patch("/password", auth(), async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current password and new password are required" });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    const { model } = getRoleConfig(req.userRole);
    const userWithPassword = await model.findById(req.user._id);
    const matches = await bcrypt.compare(currentPassword, userWithPassword.passwordHash);
    if (!matches) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    userWithPassword.passwordHash = await bcrypt.hash(newPassword, 10);
    await userWithPassword.save();

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    next(err);
  }
});

router.delete("/profile/photo", auth(), async (req, res, next) => {
  try {
    const { model } = getRoleConfig(req.userRole);
    const currentPhoto = req.user.profile?.photoUrl;

    if (currentPhoto?.startsWith("/uploads/")) {
      const filePath = path.join(__dirname, "../..", currentPhoto);
      fs.unlink(filePath, () => {});
    }

    const user = await model
      .findByIdAndUpdate(req.user._id, { $unset: { "profile.photoUrl": "" } }, { new: true })
      .select("-passwordHash");

    res.json({ photoUrl: null, user: publicUser(user, req.userRole) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
