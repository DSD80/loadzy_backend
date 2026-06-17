const mongoose = require("mongoose");

const operatorSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    profile: {
      fullName: String,
      email: String,
      organizationName: String,
      organizationAddress: String,
      pan: String,
      photoUrl: String
    },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Operator", operatorSchema);
