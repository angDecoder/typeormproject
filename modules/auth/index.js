"use strict";

const express                         = require("express");
const router                          = express.Router();
const authController                  = require("./controllers/authController");
const authValidator                   = require("./validators/authValidator");



router.post("/login",          authValidator.loginUser,        authController.loginUser);
router.post("/register",       authValidator.registerUser,     authController.registerUser);

module.exports = router;