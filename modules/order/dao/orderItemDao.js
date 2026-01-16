"use strict";

const { AppDataSource } = require("../../../database");
const OrderItem = require("../../../database/entity/orderItemEntity"); 
const orderItemRepository = AppDataSource.getRepository(OrderItem);
const logging = require("../../../logging/logging");

exports.createOrderItems = async (apiReference,opts = [],manager = null
) => {
  let response = { success: false };

  try {
    if (!Array.isArray(opts) || opts.length === 0) {
      throw new Error("Order opts cannot be empty");
    }

    const repository = manager
      ? manager.getRepository(OrderItem)
      : orderItemRepository;

    const entities = repository.create(opts);
    await repository.save(entities);

    response.success = true;
    return response;
  } catch (error) {
    logging.logError(apiReference, {
      EVENT: "ERROR CREATING ORDER ITEMS",
      opts,
      error: error.message,
    });

    response.error = error.message;
    return response;
  }
};

exports.findOrderItems = async (apiReference,opts = {},manager = null) => {
  let response = { success: false };

  try {
    const repository = manager
      ? manager.getRepository(OrderItem)
      : AppDataSource.getRepository(OrderItem);

    const limit  = Math.min(Number(opts.limit) || 50, 100);
    const page   = Number(opts.page) || 1;
    const offset = (page - 1) * limit;

    const query = repository.createQueryBuilder("oi");

    if (opts.lockMode && manager) {
      query.setLock(opts.lockMode);
    }

    query.where("oi.isDeleted = :isDeleted", { isDeleted: false });

    if (opts.id) {
      query.andWhere("oi.id = :id", { id: opts.id });
    }

    if (opts.orderId) {
      query.andWhere("oi.orderId = :orderId", { orderId: opts.orderId });
    }

    if (opts.productId) {
      query.andWhere("oi.productId = :productId", { productId: opts.productId });
    }

    const total = await query.getCount();

    query
      .orderBy("oi.dateCreated", "DESC")
      .limit(limit)
      .offset(offset);

    const items = await query.getMany();

    response.success = true;
    response.data = items;
    response.pagination = {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };

    return response;
  } catch (error) {
    logging.logError(apiReference, {
      EVENT: "ERROR FINDING ORDER ITEMS",
      opts,
      error: error.stack,
    });

    response.error = error.message;
    return response;
  }
};

