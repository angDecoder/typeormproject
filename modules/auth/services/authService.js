"use strict";

exports.loginUser = async(apiReference,loginBody)=>{
  
  let response = { success : false };
  logging.log(apiReference,{ EVENT : "LOGIN USER SERVICE", loginBody });


  response.data = {};
  response.success = true;
  return response;
}