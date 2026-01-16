"use strict";

const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "User",
  tableName: "tb_users",

  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },

    accessToken : {
      type : String,
      default : "",
    },

    email: {
      type: String,
      unique: true,
      nullable: false,
    },

    passwordHash: {
      type: String,
      nullable: false,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },

    dateCreated: {
      type: "timestamp",
      createDate: true,
    },

    dateModified: {
      type: "timestamp",
      updateDate: true,
    },
  },
});
