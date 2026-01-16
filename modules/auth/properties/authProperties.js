"use strict";

const handlebars              = require("handlebars");

exports.RESPONSE_MESSAGES = {
  EMAIL_ALREADY_EXISTS : handlebars.compile("User with email {{ email }} already exists."),
  INVALID_USER : handlebars.compile("User with email ({{ email }}) doesn't exists."),
}