"use strict";

require("dotenv").config();

exports.APPLICATION_PORT = Number(process.env.APPLICATION_PORT);
exports.NODE_ENV = process.env.NODE_ENV;

exports.DB_CONFIG = {
  type        :'mysql',
  DB_HOST     : process.env.DB_HOST,
  DB_PORT     : Number(process.env.DB_PORT),
  DB_USER     : process.env.DB_USER,
  DB_PASSWORD : process.env.DB_PASSWORD,
  DB_NAME     : process.env.DB_NAME,
}