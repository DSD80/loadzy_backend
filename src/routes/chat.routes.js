const express = require("express");
const auth = require("../middleware/auth");
const Message = require("../models/Message");
const { getRoleConfig } = require("../utils/roles");

const router = express.Router();

function defaultRoom(req) {
  return req.query.room || req.body.room || `helpdesk:${req.userRole}:${req.user._id}`;
}

router.get("/messages", auth(["admin", "driver", "operator"]), async (req, res, next) => {
  try {
    const messages = await Message.find({ room: defaultRoom(req) }).sort({ createdAt: 1 }).limit(100);
    res.json({ messages });
  } catch (err) {
    next(err);
  }
});

router.post("/messages", auth(["admin", "driver", "operator"]), async (req, res, next) => {
  try {
    const config = getRoleConfig(req.userRole);
    const message = await Message.create({
      room: defaultRoom(req),
      senderRole: req.userRole,
      sender: req.user._id,
      senderModel: config.modelName,
      text: req.body.text,
      trip: req.body.trip
    });

    req.app.get("io").to(message.room).emit("chat:message", message);
    res.status(201).json({ message });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
