"use strict";

const { EntitySchema } = require("typeorm");

module.exports = new EntitySchema({
  name: "Product",
  tableName: "tb_products",

  columns: {
    id: {
      type: Number,
      primary: true,
      generated: true,
    },

    name: {
      type: String,
      nullable: false,
    },

    sku: {
      type: String,
      nullable: false,
      unique: true,
    },

    stockQty: {
      type: Number,
      nullable: false,
    },

    price: {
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
      name: "IDX_PRODUCT_SKU",
      columns: ["sku"],
      unique: true,
    },
    {
      name: "IDX_PRODUCT_IS_DELETED",
      columns: ["isDeleted"],
    },
  ],
});
