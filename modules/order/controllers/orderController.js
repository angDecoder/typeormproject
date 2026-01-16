'use strict';

const responses                     = require('../../../responses/responses');
const logging                       = require('../../../logging/logging');
const orderService                   = require("../service/orderService");

exports.createOrder = async (req, res) => {
  const apiReference  = req.apiReference;
  const requestBody   = { ...req.body };
  const locals = { ...res.locals }

  requestBody.userId = locals.auth_details.userId;
  requestBody.email = locals.auth_details.email;

  try {
    const response = await orderService.createOrder(apiReference, requestBody);
    logging.log(apiReference, { serviceResponse: response });
    if (response.success) {
      return responses.success(res, response.data, response.message);
    }

    return responses.failure(res, {}, response.error);
  } catch (error) {
    logging.logError(apiReference, { EVENT: "CREATE ORDER ERROR", ERROR: error, STACK: error.stack });
    return responses.internalServerError(res);
  }
};

exports.searchOrder = async (req, res) => {
  const apiReference  = req.apiReference;
  const requestBody   = { ...req.query };
  const locals = { ...res.locals }

  requestBody.userId = locals.auth_details.userId;
  requestBody.email = locals.auth_details.email;

  try {
    const response = await orderService.searchOrder(apiReference, requestBody);
    logging.log(apiReference, { serviceResponse: response });
    if (response.success) {
      return responses.success(res, response.data, response.message);
    }

    return responses.failure(res, {}, response.error);
  } catch (error) {
    logging.logError(apiReference, { EVENT: "SEARCH ORDER ERROR", ERROR: error, STACK: error.stack });
    return responses.internalServerError(res);
  }
};

exports.cancelOrder = async (req, res) => {
  const apiReference  = req.apiReference;
  const requestBody   = { ...req.param };
  const locals = { ...res.locals }

  requestBody.userId = locals.auth_details.userId;
  requestBody.email = locals.auth_details.email;

  try {
    const response = await orderService.cancelOrder(apiReference, requestBody);
    logging.log(apiReference, { serviceResponse: response });
    if (response.success) {
      return responses.success(res, response.data, response.message);
    }

    return responses.failure(res, {}, response.error);
  } catch (error) {
    logging.logError(apiReference, { EVENT: "SEARCH ORDER ERROR", ERROR: error, STACK: error.stack });
    return responses.internalServerError(res);
  }
};
