"use strict";

const express = require("express");
const router = express.Router();
const orderValidator = require("./validators/orderValidator");
const orderController = require("./controllers/orderController");
const authValidator = require('../../validators/authValidator');
const userAuth = authValidator.authenticateUser;

router.post("/", orderValidator.createOrder, userAuth, orderController.createOrder);
router.get("/", orderValidator.searchOrder, userAuth, orderController.searchOrder)
router.post("/:orderNumber/cancel", orderValidator.cancelOrder, userAuth, orderController.cancelOrder)

module.exports = router;