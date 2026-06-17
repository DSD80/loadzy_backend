require("dotenv").config();

const cors = require("cors");
const express = require("express");
const fs = require("fs");
const http = require("http");
const jwt = require("jsonwebtoken");
const path = require("path");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const Message = require("./models/Message");
const authRoutes = require("./routes/auth.routes");
const chatRoutes = require("./routes/chat.routes");
const tripsRoutes = require("./routes/trips.routes");
const usersRoutes = require("./routes/users.routes");
const vehiclesRoutes = require("./routes/vehicles.routes");
const { getRoleConfig } = require("./utils/roles");

const app = express();
const server = http.createServer(app);
const allowedOrigins = (process.env.CLIENT_ORIGIN || "*").split(",").map((origin) => origin.trim());

fs.mkdirSync(path.join(__dirname, "../uploads"), { recursive: true });

const io = new Server(server, {
  cors: {
    origin: allowedOrigins.includes("*") ? "*" : allowedOrigins,
    methods: ["GET", "POST"]
  }
});

app.set("io", io);
app.use(cors({ origin: allowedOrigins.includes("*") ? "*" : allowedOrigins }));
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "loadzy-backend" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/trips", tripsRoutes);
app.use("/api/vehicles", vehiclesRoutes);
app.use("/api/chat", chatRoutes);

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Missing token"));

    const payload = jwt.verify(token, process.env.JWT_SECRET || "dev_secret_change_me");
    const { model } = getRoleConfig(payload.role);
    const user = await model.findById(payload.id).select("-passwordHash");
    if (!user) return next(new Error("Invalid user"));

    socket.user = user;
    socket.userRole = payload.role;
    next();
  } catch (err) {
    next(new Error("Socket authentication failed"));
  }
});

io.on("connection", (socket) => {
  socket.join(`${socket.userRole}:${socket.user._id}`);

  socket.on("chat:join", (room) => {
    if (room) socket.join(room);
  });

  socket.on("trip:join", (tripId) => {
    if (tripId) socket.join(`trip:${tripId}`);
  });

  socket.on("chat:send", async (payload, ack) => {
    try {
      const config = getRoleConfig(socket.userRole);
      const message = await Message.create({
        room: payload.room || `helpdesk:${socket.userRole}:${socket.user._id}`,
        senderRole: socket.userRole,
        sender: socket.user._id,
        senderModel: config.modelName,
        text: payload.text,
        trip: payload.trip
      });

      io.to(message.room).emit("chat:message", message);
      if (ack) ack({ ok: true, message });
    } catch (err) {
      if (ack) ack({ ok: false, message: err.message });
    }
  });
});

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

const port = process.env.PORT || 5000;

connectDB()
  .then(() => {
    server.listen(port, () => console.log(`Loadzy backend running on http://localhost:${port}`));
  })
  .catch((err) => {
    console.error("Failed to start backend", err);
    process.exit(1);
  });
