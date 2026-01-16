"use strict";

const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "OrderItem",
  tableName: "tb_order_items",

  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },

    orderId: {
      type: Number,
      nullable: false,
    },

    productId: {
      type: Number,
      nullable: false,
    },

    quantity: {
      type: Number,
      nullable: false,
    },

    unitPrice: {
      type: Number,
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
      name: "IDX_ORDER_ITEM_ORDER_ID",
      columns: ["orderId"],
    },
    {
      name: "IDX_ORDER_ITEM_PRODUCT_ID",
      columns: ["productId"],
    },
  ],

  relations: {
    order: {
      type: "many-to-one",
      target: "Order",
      joinColumn: { name: "orderId" },
      inverseSide: "orderItems",
    },
  },
});
