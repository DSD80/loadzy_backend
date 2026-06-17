const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    room: { type: String, required: true, index: true },
    senderRole: { type: String, enum: ["admin", "driver", "operator"], required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: "senderModel" },
    senderModel: { type: String, enum: ["Admin", "Driver", "Operator"], required: true },
    text: { type: String, trim: true },
    attachmentUrl: String,
    trip: { type: mongoose.Schema.Types.ObjectId, ref: "Trip" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);
