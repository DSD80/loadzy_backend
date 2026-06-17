const Admin = require("../models/Admin");
const Driver = require("../models/Driver");
const Operator = require("../models/Operator");

const roleConfig = {
  admin: { model: Admin, modelName: "Admin", dashboard: "AdminDashboard.html" },
  driver: { model: Driver, modelName: "Driver", dashboard: "Dashboard-Driver.html" },
  operator: { model: Operator, modelName: "Operator", dashboard: "opdash.html" }
};

function getRoleConfig(role) {
  const config = roleConfig[role];
  if (!config) {
    const error = new Error("Invalid role");
    error.status = 400;
    throw error;
  }
  return config;
}

module.exports = { roleConfig, getRoleConfig };
