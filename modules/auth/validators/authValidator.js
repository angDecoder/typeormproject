
'use strict';

const Joi                       = require('joi');
const constants                 = require('../../../responses/responseConstants');
const validator                 = require("../../../validators/joiValidator");

const apiReferenceModule        = constants.modules.auth;
const headerSchema              = Joi.object().keys({});

exports.loginUser = async (req, res, next) => {
  req.apiReference = {
    module      : apiReferenceModule,
    api         : "loginUser"
  };

  const schema = Joi.object().keys({
    email : Joi.string().email().required(),
    password : Joi.string().required(),
  });

  let reqBody     = { ... req.query };
  let request     = { ... req, headers: req.headers };

  let validFields = await validator.validateFields(req.apiReference, request, reqBody, res, schema, headerSchema);
  if (validFields) {
    next();
  }
};