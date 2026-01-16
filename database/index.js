"use strict";

const envProperties             = require("../config/envProperties");


const {
  DB_CONFIG
} = envProperties;


require('reflect-metadata');


const { DataSource } = require('typeorm');

const AppDataSource = new DataSource({
  type        : DB_CONFIG.type,
  host        : DB_CONFIG.DB_HOST,
  port        : DB_CONFIG.DB_PORT,
  username    : DB_CONFIG.DB_USER,
  password    : DB_CONFIG.DB_PASSWORD,
  database    : process.env.DB_NAME,

  synchronize : true, 
  logging     : true,

  entities: [__dirname + '/entity/*.js'],
  // migrations: [__dirname + '/migration/*.js'],
});

const lockMode = {
  PESSIMISTIC_WRITE : "pessimistic_write"
}

module.exports = { 
  AppDataSource,
  lockMode
};
