"use strict";

const { EntitySchema } = require("typeorm");
const orderProperties = require("../../modules/order/properties/orderProperties");

module.exports = new EntitySchema({
  name: "Order",
  tableName: "tb_orders",

  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },

    createdBy: {
      type: Number,
      nullable: false,
    },

    orderNumber: {
      type: String,
      nullable: false,
    },

    status: {
      type: "enum",
      enum: Object.values(orderProperties.ORDER_STATUS),
      default: orderProperties.ORDER_STATUS.CONFIRMED,
    },

    totalAmount: {
      type: "decimal",
      precision: 10,
      scale: 2,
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

  indices: [
    {
      name: "IDX_ORDER_ORDER_NUMBER",
      columns: ["orderNumber"],
      unique: true,
    },
    {
      name: "IDX_ORDER_STATUS_DATE_CREATED",
      columns: ["status", "dateCreated"],
    },
    {
      name: "IDX_ORDER_CREATED_BY_DATE_CREATED",
      columns: ["createdBy", "dateCreated"],
    },
  ],

  relations: {
    orderItems: {
      type: "one-to-many",
      target: "OrderItem",
      inverseSide: "order",
    },
  },
});
