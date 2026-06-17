const express = require("express");
const auth = require("../middleware/auth");
const Vehicle = require("../models/Vehicle");

const router = express.Router();

router.post("/", auth(["admin"]), async (req, res, next) => {
  try {
    const vehicle = await Vehicle.create(req.body);
    res.status(201).json({ vehicle });
  } catch (err) {
    next(err);
  }
});

router.get("/", auth(["admin", "operator"]), async (req, res, next) => {
  try {
    const query = {};
    if (req.query.type) query.type = new RegExp(req.query.type, "i");
    if (req.query.location) query.location = new RegExp(req.query.location, "i");
    if (req.query.availability) query.availability = req.query.availability;

    const vehicles = await Vehicle.find(query).populate("driver", "username profile.name phone");
    res.json({ vehicles });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", auth(["admin"]), async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ vehicle });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
