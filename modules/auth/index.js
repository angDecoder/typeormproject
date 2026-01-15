"use strict";

const express                         = require("express");
const router                          = express.Router();
const authController                  = require("./controllers/authController");
const authValidator                   = require("./validators/authValidator");



router.use("/login",          authValidator.loginUser,        authController.loginUser);

module.exports = router;