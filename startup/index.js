'use strict';

const apiReferenceModule      = "startup";

const logging                 = require('../logging/logging');
const database                = require('../database');
const httpLib                 = require('./../services/httpService');
const envProperties           = require("../config/envProperties");

const initializeDb = async(apiReference)=>{
  try {
    logging.log(apiReference,{ EVENT : "################ INITIALISE DATABASE ################" });
    await database.AppDataSource.initialize();
    logging.log(apiReference,{EVENT : "############## DATABASE CONNNECTED ##################"});
  } catch (error) {
    console.log(error);
    logging.logError(apiReference,{ EVENT : "DB CONNECTION FAILED" });
    throw new Error("DB connection failed");
  }
}

const initializeServer = async (app) => {
  let apiReference = {
    module  : apiReferenceModule,
    api     : "initialize"
  };
  try {
    //initialize all db connections
    await initializeDb(apiReference);
    const server = await httpLib.startHttpServer(envProperties.APPLICATION_PORT,app);
  } catch (error) {
    logging.logError(apiReference, {EVENT: "initializeServer", ERROR: error});
    console.log(error);
    throw new Error(error);
  }
};

exports.initializeServer  = initializeServer;
