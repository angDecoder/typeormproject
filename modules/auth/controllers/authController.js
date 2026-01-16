'use strict';

const responses                     = require('../../../responses/responses');
const logging                       = require('../../../logging/logging');
const authService                   = require("../services/authService");

exports.loginUser = async (req, res) => {
  const apiReference  = req.apiReference;
  const requestBody   = { ...req.body };

  try {
    const response = await authService.loginUser(apiReference, requestBody);
    logging.log(apiReference, { serviceResponse: response });
    if (response.success) {
      return responses.success(res, response.data, response.message);
    }

    return responses.failure(res, {}, response.error);
  } catch (error) {
    logging.logError(apiReference, { EVENT: "LOGIN USER ERROR", ERROR: error, STACK: error.stack });
    return responses.internalServerError(res);
  }
};

exports.registerUser = async (req, res) => {
  const apiReference  = req.apiReference;
  const requestBody   = { ...req.body };

  try {
    const response = await authService.registerUser(apiReference, requestBody);
    logging.log(apiReference, { serviceResponse: response });
    if (response.success) {
      return responses.success(res, response.data, response.message);
    }

    return responses.failure(res, {}, response.error);
  } catch (error) {
    logging.logError(apiReference, { EVENT: "LOGIN USER ERROR", ERROR: error, STACK: error.stack });
    return responses.internalServerError(res);
  }
};
