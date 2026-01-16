"use strict";

const logging = require("../../../logging/logging");
const userDao = require("../../user/dao/userDao");
const pwdService = require("../../../services/pwdService");
const authProperties = require("../properties/authProperties");
const jwtService = require("../../../services/jwtService");

exports.loginUser = async (apiReference, opts) => {
  let response = { success: false };
  logging.log(apiReference, { EVENT: "LOGIN USER SERVICE", opts });

  let userInfo = await userDao.findUsers(apiReference, {
    email: opts.email,
    limit: 1,
    skip: 0
  });
  logging.log(apiReference, { EVENT: "USER INFO RESPPONSE", userInfo });
  if (!userInfo.success) {
    return userInfo;
  }

  if( userInfo.data.length!==1 ){
    response.error = authProperties.RESPONSE_MESSAGES.INVALID_USER(opts.email);
    return response;
  }
  userInfo = userInfo.data[0];

  let tokenPayload = {
    email : userInfo.email,
    userId : userInfo.id
  };

  let accessToken = jwtService.createJWT(apiReference,tokenPayload,"2 days");

  await userDao.updateUser(apiReference,
    { email : userInfo.email },
    { accessToken}
  );

  response.data = {
    accessToken,
  };
  response.success = true;
  return response;
}

exports.registerUser = async (apiReference, opts) => {
  let response = { success: false };
  logging.log(apiReference, { EVENT: "REGISTER USER SERVICE", opts });

  opts.email = opts.email.toLowerCase();

  const existingUser = await userDao.findUsers(apiReference, {
    email: opts.email,
    limit: 1,
    skip: 0
  });
  logging.log(apiReference, { EVENT: "EXISTING USER RESPPONSE", existingUser });
  if (!existingUser.success) {
    return existingUser;
  }

  if (existingUser.data.length > 0) {
    response.error = authProperties.RESPONSE_MESSAGES.EMAIL_ALREADY_EXISTS(opts.email);
    return response;
  }

  const passwordHash = pwdService.encrypt(opts.password,10);

  let createdUser = await userDao.createUser(apiReference, {
    name: opts.name,
    email: opts.email,
    passwordHash,
  });
  logging.log(apiReference, { EVENT: "CREATED USER RESPONSE", createdUser });
  if( !createdUser.success ){
    return createdUser;
  }
  createdUser = createdUser.data;

  response.success = true;
  response.data = {
    id: createdUser.id,
    name: createdUser.name,
    email: createdUser.email,
  };
  return response;
};