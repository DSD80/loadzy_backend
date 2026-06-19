const express = require("express");
const auth = require("../middleware/auth");
const Driver = require("../models/Driver");
const Trip = require("../models/Trip");
const Vehicle = require("../models/Vehicle");

const router = express.Router();

function mapsRouteUrl(pickupAddress, dropAddress) {
  const origin = encodeURIComponent(pickupAddress);
  const destination = encodeURIComponent(dropAddress);
  return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}`;
}

router.post("/", auth(["operator", "admin"]), async (req, res, next) => {
  try {
    const payload = {
      ...req.body,
      operator: req.userRole === "operator" ? req.user._id : req.body.operator,
      routeUrl: mapsRouteUrl(req.body.pickupAddress, req.body.dropAddress)
    };

    const trip = await Trip.create(payload);
    res.status(201).json({ trip });
  } catch (err) {
    next(err);
  }
});

router.get("/", auth(["admin", "operator", "driver"]), async (req, res, next) => {
  try {
    const query = {};
    if (req.userRole === "operator") query.operator = req.user._id;
    if (req.userRole === "driver") query.driver = req.user._id;
    if (req.query.status) query.status = req.query.status;

    const trips = await Trip.find(query)
      .populate("operator", "username profile.organizationName profile.fullName")
      .populate("driver", "username profile.name phone currentLocation")
      .populate("vehicle")
      .sort({ createdAt: -1 });

    res.json({ trips });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", auth(["admin", "operator", "driver"]), async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate("operator", "username profile.organizationName profile.fullName")
      .populate("driver", "username profile.name phone currentLocation")
      .populate("vehicle");
      
    if (!trip) return res.status(404).json({ message: "Trip not found" });
    res.json({ trip });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/assign", auth(["admin", "operator"]), async (req, res, next) => {
  try {
    const driver = await Driver.findById(req.body.driverId);
    if (!driver) return res.status(404).json({ message: "Driver not found" });

    const trip = await Trip.findByIdAndUpdate(
      req.params.id,
      { driver: driver._id, status: "assigned", vehicle: req.body.vehicleId || undefined },
      { new: true }
    )
      .populate("driver", "username profile.name phone")
      .populate("vehicle");

    if (req.body.vehicleId) {
      await Vehicle.findByIdAndUpdate(req.body.vehicleId, { availability: "onTrip", driver: driver._id });
    }

    req.app.get("io").to(`driver:${driver._id}`).emit("trip:assigned", trip);
    res.json({ trip });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/status", auth(["admin", "driver", "operator"]), async (req, res, next) => {
  try {
    const updateData = { $set: { status: req.body.status } };
    
    if (req.body.status === "pending") {
      updateData.$unset = { driver: 1, vehicle: 1 };
    }

    const trip = await Trip.findByIdAndUpdate(req.params.id, updateData, { new: true });
    
    // If pending, we should also free up the vehicle if it was assigned
    if (req.body.status === "pending" && trip.vehicle) {
      await Vehicle.findByIdAndUpdate(trip.vehicle, { availability: "available", $unset: { driver: 1 } });
    }

    res.json({ trip });
  } catch (err) {
    next(err);
  }
});

router.post("/:id/location", auth(["driver", "admin"]), async (req, res, next) => {
  try {
    const update = {
      lat: req.body.lat,
      lng: req.body.lng,
      address: req.body.address,
      note: req.body.note
    };

    const trip = await Trip.findByIdAndUpdate(
      req.params.id,
      { $push: { locationUpdates: update } },
      { new: true }
    );

    if (req.userRole === "driver") {
      await Driver.findByIdAndUpdate(req.user._id, {
        currentLocation: { ...update, updatedAt: new Date() }
      });
    }

    req.app.get("io").to(`trip:${trip._id}`).emit("location:update", {
      tripId: trip._id,
      update: trip.locationUpdates[trip.locationUpdates.length - 1]
    });

    res.json({ trip });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
