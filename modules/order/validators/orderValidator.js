
'use strict';

const Joi                       = require('joi');
const constants                 = require('../../../responses/responseConstants');
const validator                 = require("../../../validators/joiValidator");

const apiReferenceModule        = constants.modules.order;
const headerSchema              = Joi.object().keys({});
const orderProperties           = require("../properties/orderProperties");

exports.createOrder = async (req, res, next) => {
  req.apiReference = {
    module      : apiReferenceModule,
    api         : "createOrder"
  };

  const schema = Joi.object({
    items: Joi.array().items(
      Joi.object({
        sku: Joi.string().trim().required(),
        qty: Joi.number().integer().min(1).required(),
      })
    ).min(1).required()
  });

  let reqBody     = { ... req.body };
  let request     = { ... req, headers: req.headers };

  let validFields = await validator.validateFields(req.apiReference, request, reqBody, res, schema, headerSchema);
  if (validFields) {
    next();
  }
};

exports.searchOrder = async (req, res, next) => {
  req.apiReference = {
    module      : apiReferenceModule,
    api         : "searchOrder"
  };

  const schema = Joi.object({
  status: Joi.string()
    .valid(...Object.values(orderProperties.ORDER_STATUS))
    .optional(),
  from: Joi.date().iso().optional(),      
  to: Joi.date().iso().optional(),
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional()
});

  let reqBody     = { ... req.query };
  let request     = { ... req, headers: req.headers };

  let validFields = await validator.validateFields(req.apiReference, request, reqBody, res, schema, headerSchema);
  if (validFields) {
    next();
  }
};

exports.cancelOrder = async (req, res, next) => {
  req.apiReference = {
    module      : apiReferenceModule,
    api         : "cancelOrder"
  };

  const schema = Joi.object().keys({
    orderNumber : Joi.string().required()
  })

  let reqBody     = { ... req.params };
  let request     = { ... req, headers: req.headers };

  let validFields = await validator.validateFields(req.apiReference, request, reqBody, res, schema, headerSchema);
  if (validFields) {
    next();
  }
};
