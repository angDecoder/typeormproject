/**
 * Created by Angad on 7th February 2023
 */

'use strict';

const logging                           = require('../logging/logging');
const jwtService                        = require('../services/jwtService');
const responses                         = require('../responses/responses');
const responseConstants                 = require('../responses/responseConstants');
const userDao                           = require("../modules/user/dao/userDao");

exports.authenticateUser = async (req, res, next) => {
  const apiReference = req.apiReference;
  const cache = { ...res.locals };

  logging.log(apiReference, {
    EVENT: "Authenticate User Middleware - Incoming Locals",
    Data: cache,
  });

  try {
    const authHeader = req.headers["authorization"] || req.headers["Authorization"];
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return responses.invalidAuthKey(res);
    }

    const token = authHeader.split(" ")[1];

    const decodedToken = await jwtService.verifyJWT(apiReference, token);
    if (!decodedToken || !decodedToken.email) {
      return responses.invalidAuthKey(res);
    }

    const userResult = await userDao.findUsers(apiReference, {
      email: decodedToken.email,
      limit: 1,
    });

    if (!userResult.success || userResult.data.length !== 1) {
      return responses.sessionExpired(res);
    }
    res.locals.auth_details = decodedToken

    return next();

  } catch (error) {
    logging.logError(apiReference, {
      EVENT: "ERROR AUTHENTICATING USER",
      error: error.message,
    });
    return responses.invalidAuthKey(res);
  }
};