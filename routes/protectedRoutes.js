const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

router.get("/admin", authenticate, authorize("admin"), (req, res) => {
  res.send("Welcome Admin");
});

router.get("/manager", authenticate, authorize("manager"), (req, res) => {
  res.send("Welcome Manager");
});

router.get("/profile", authenticate, authorize("user"), (req, res) => {
  res.send("Welcome User");
});

module.exports = router;