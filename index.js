/**
 * Created by Angad on 7th February 2023
 */

'use strict';

process.env.NODE_CONFIG_DIR       = 'config/';
const express                     = require('express');
const router                      = express.Router();
const app                         = express();


require('./middlewares').setUpMiddlewares(app);
app.use("/", require("./modules"));
require('./startup').initializeServer(app);