const express = require("express");
const auth = require("../middleware/auth");
const Admin = require("../models/Admin");
const Driver = require("../models/Driver");
const Operator = require("../models/Operator");

const router = express.Router();

router.get("/drivers", auth(["admin", "operator"]), async (_req, res, next) => {
  try {
    const drivers = await Driver.find({ isActive: true }).select("-passwordHash").sort({ createdAt: -1 });
    res.json({ drivers });
  } catch (err) {
    next(err);
  }
});

router.get("/operators", auth(["admin"]), async (_req, res, next) => {
  try {
    const operators = await Operator.find().select("-passwordHash").sort({ createdAt: -1 });
    res.json({ operators });
  } catch (err) {
    next(err);
  }
});

router.get("/admins", auth(["admin"]), async (_req, res, next) => {
  try {
    const admins = await Admin.find().select("-passwordHash").sort({ createdAt: -1 });
    res.json({ admins });
  } catch (err) {
    next(err);
  }
});

router.patch("/:role/:id/active", auth(["admin"]), async (req, res, next) => {
  try {
    const models = { admin: Admin, driver: Driver, operator: Operator };
    const Model = models[req.params.role];
    if (!Model) return res.status(400).json({ message: "Invalid role" });

    const user = await Model.findByIdAndUpdate(
      req.params.id,
      { isActive: Boolean(req.body.isActive) },
      { new: true }
    ).select("-passwordHash");

    res.json({ user });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
