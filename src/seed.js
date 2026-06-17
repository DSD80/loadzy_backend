require("dotenv").config();

const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const Admin = require("./models/Admin");
const Driver = require("./models/Driver");
const Operator = require("./models/Operator");
const Vehicle = require("./models/Vehicle");

async function upsertUser(Model, username, phone, password, profile = {}) {
  const passwordHash = await bcrypt.hash(password, 10);
  return Model.findOneAndUpdate(
    { username },
    { username, phone, passwordHash, profile, isActive: true },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

async function seed() {
  await connectDB();

  const admin = await upsertUser(Admin, "admin", "9999999999", "admin123", {
    name: "Loadzy Admin",
    email: "admin@loadzy.local",
    location: "Chennai"
  });

  const operator = await upsertUser(Operator, "operator", "8888888888", "operator123", {
    fullName: "Demo Operator",
    email: "operator@loadzy.local",
    organizationName: "Demo Cargo Pvt Ltd",
    organizationAddress: "Chennai"
  });

  const driver = await upsertUser(Driver, "driver", "7777777777", "driver123", {
    name: "Demo Driver",
    email: "driver@loadzy.local",
    comfortableVehicle: "Truck",
    license: "TN00DEMO1234",
    address: "Chennai"
  });

  await Vehicle.deleteMany({ vehicleId: { $in: ["V123", "V456", "V789", "V290", "V160"] } });
  await Vehicle.insertMany([
    { vehicleId: "V123", type: "FlatBed", capacity: "18-28 tons", location: "Chennai", driver: driver._id },
    { vehicleId: "V456", type: "Eicher Pro 1049", capacity: "4-5 tons", location: "Chennai" },
    { vehicleId: "V789", type: "Tata 407", capacity: "2.25-2.5 tons", location: "Chennai" },
    { vehicleId: "V290", type: "Mahindra Jeeto", capacity: "600-700 kg", location: "Chennai" },
    { vehicleId: "V160", type: "Tata Ace", capacity: "600-750 kg", location: "Chennai" }
  ]);

  console.log("Seed complete");
  console.log("Admin: admin / admin123");
  console.log("Operator: operator / operator123");
  console.log("Driver: driver / driver123");
  console.log(`Demo operator id: ${operator._id}`);
  console.log(`Demo admin id: ${admin._id}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
