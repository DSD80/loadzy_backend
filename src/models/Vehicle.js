const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    vehicleId: { type: String, required: true, unique: true, trim: true },
    type: { type: String, required: true, trim: true },
    capacity: { type: String, trim: true },
    location: { type: String, trim: true },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: "Driver" },
    operator: { type: mongoose.Schema.Types.ObjectId, ref: "Operator" },
    availability: {
      type: String,
      enum: ["available", "onTrip", "maintenance"],
      default: "available"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Vehicle", vehicleSchema);
