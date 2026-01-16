"use strict";

const { AppDataSource }       = require("../../../database/index");
const Product                    = require("../../../database/entity/productEntity");
const productRepository          = AppDataSource.getRepository(Product);
const logging                 = require("../../../logging/logging");

exports.findProducts = async (apiReference,opts,manager = null) => {
  let response = { success: false };
  logging.log(apiReference,{ EVENT : "FIND PRODUCTS DAO", opts });

  try {
    const repository = manager
      ? manager.getRepository(Product)
      : productRepository;

    let qb = repository.createQueryBuilder("p");

    if (opts.sku) {
      qb.andWhere("p.sku = :sku", { sku: opts.sku });
    }

    if (Array.isArray(opts.skuList) && opts.skuList.length) {
      qb.andWhere("p.sku IN (:...skuList)", {
        skuList: opts.skuList,
      });
    }

    if (opts.minStock !== undefined) {
      qb.andWhere("p.stockQty >= :minStock", {
        minStock: opts.minStock,
      });
    }

    if (opts.isDeleted !== undefined) {
      qb.andWhere("p.isDeleted = :isDeleted", {
        isDeleted: opts.isDeleted,
      });
    }

    if (opts.id) {
      qb.andWhere("p.id = :id", { id: opts.id });
    }

    if (opts.lockMode) {
      qb.setLock(opts.lockMode);
    }

    if (opts.skip !== undefined) {
      qb.skip(Number(opts.skip));
    }

    if (opts.limit !== undefined) {
      qb.take(Number(opts.limit));
    }

    qb.orderBy(
      `p.${opts.orderBy || "id"}`,
      opts.order === "ASC" ? "ASC" : "DESC"
    );

    const data = await qb.getMany();

    response.success = true;
    response.data = data;
    return response;
  } catch (error) {
    logging.logError(apiReference, {EVENT: "ERROR IN FIND PRODUCTS DAO",error,});
    response.error = error.message;
    return response;
  }
};

exports.updateStock = async (apiReference,opts,updateObj,manager = null) => {
  let response = { success: false };

  try {
    const repository = manager
      ? manager.getRepository(Product)
      : productRepository;

    const where = {
      isDeleted : false
    };

    if (opts.id) where.id = opts.id;
    if (opts.sku) where.sku = opts.sku;

    if (Object.keys(where).length === 0) {
      throw new Error("Update filter cannot be empty");
    }

    const result = await repository.update(where, updateObj);

    if (!result.affected || result.affected === 0) {
      throw new Error("No rows updated");
    }

    response.success = true;
    return response;
  } catch (error) {
    logging.logError(apiReference, {
      EVENT: "ERROR UPDATING PRODUCT STOCK",
      opts,
      updateObj,
      error: error.message,
    });

    response.error = error.message;
    return response;
  }
};

