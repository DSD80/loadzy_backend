const mongoose = require("mongoose");

const driverSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    profile: {
      name: String,
      email: String,
      pan: String,
      comfortableVehicle: String,
      license: String,
      address: String,
      photoUrl: String
    },
    currentLocation: {
      lat: Number,
      lng: Number,
      address: String,
      updatedAt: Date
    },
    isAvailable: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Driver", driverSchema);
