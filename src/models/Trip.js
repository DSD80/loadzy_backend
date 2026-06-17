const mongoose = require("mongoose");

const tripSchema = new mongoose.Schema(
  {
    operator: { type: mongoose.Schema.Types.ObjectId, ref: "Operator", required: true },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: "Driver" },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle" },
    loadType: { type: String, required: true, trim: true },
    loadWeight: { type: String, required: true, trim: true },
    pickupAddress: { type: String, required: true, trim: true },
    dropAddress: { type: String, required: true, trim: true },
    pickupDate: String,
    dropDate: String,
    pickupTime: String,
    dropTime: String,
    vehicleType: String,
    paymentMode: String,
    routeUrl: String,
    status: {
      type: String,
      enum: ["pending", "assigned", "in_transit", "completed", "cancelled"],
      default: "pending"
    },
    locationUpdates: [
      {
        lat: Number,
        lng: Number,
        address: String,
        note: String,
        createdAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Trip", tripSchema);
