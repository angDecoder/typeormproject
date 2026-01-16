"use strict";

const { AppDataSource } = require("../../../database");
const Order = require("../../../database/entity/orderEntity"); 
const orderRepository = AppDataSource.getRepository(Order);
const logging = require("../../../logging/logging");

exports.createOrder = async (apiReference, opts, manager = null) => {
  let response = { success: false };

  try {
    const repository = manager
      ? manager.getRepository(Order)
      : orderRepository;

    const order = repository.create(opts);
    const savedOrder = await repository.save(order);

    response.success = true;
    response.data = savedOrder;
    return response;
  } catch (error) {
    logging.logError(apiReference, {
      EVENT: "ERROR CREATING ORDER",
      opts,
      error: error.message,
    });

    response.error = error.message;
    return response;
  }
};

exports.findOrders = async (apiReference, opts = {}, manager = null) => {
  let response = { success: false };

  try {
    const limit  = Math.min(Number(opts.limit) || 10, 100);
    const page   = Number(opts.page) || 1;
    const offset = (page - 1) * limit;

    const repository = manager
      ? manager.getRepository(Order)
      : AppDataSource.getRepository(Order);

    const query = repository.createQueryBuilder("o");

    if (opts.lockMode && manager) {
      query.setLock(opts.lockMode); 
    }

    query.where("o.isDeleted = :isDeleted", { isDeleted: false });

    if (opts.status) {
      query.andWhere("o.status = :status", { status: opts.status });
    }

    if (opts.from) {
      query.andWhere("o.dateCreated >= :from", { from: opts.from });
    }

    if (opts.to) {
      query.andWhere("o.dateCreated <= :to", { to: opts.to });
    }

    if (opts.createdBy) {
      query.andWhere("o.createdBy = :createdBy", {
        createdBy: opts.createdBy,
      });
    }

    /* 🔹 Total count BEFORE pagination */
    const total = await query.getCount();

    query
      .leftJoin(
        "tb_order_items",
        "oi",
        "oi.orderId = o.id AND oi.isDeleted = false"
      )
      .select([
        "o.id            AS id",
        "o.orderNumber   AS orderNumber",
        "o.status        AS status",
        "o.totalAmount   AS totalAmount",
        "o.dateCreated   AS dateCreated",
        "o.dateModified  AS dateModified",
      ])
      .addSelect("COUNT(oi.id)", "totalItems")
      .groupBy("o.id")
      .orderBy("o.dateCreated", "DESC")
      .limit(limit)
      .offset(offset);

    const ordersRaw = await query.getRawMany();

    const orders = ordersRaw.map((o) => ({
      ...o,
      totalItems: Number(o.totalItems || 0),
      totalAmount: Number(o.totalAmount || 0),
    }));

    response.success = true;
    response.data = orders;
    response.pagination = {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };

    return response;
  } catch (error) {
    logging.logError(apiReference, {
      EVENT: "ERROR FETCHING ORDERS",
      opts,
      error: error.stack,
    });

    response.error = error.message;
    return response;
  }
};

exports.updateOrder = async (apiReference,opts = {},updateObj = {},manager = null) => {
  let response = { success: false };

  try {
    const repository = manager
      ? manager.getRepository(Order)
      : AppDataSource.getRepository(Order);

    const where = {
      isDeleted: false,
    };

    if (opts.id) {
      where.id = opts.id;
    }

    if (opts.orderNumber) {
      where.orderNumber = opts.orderNumber;
    }

    if (Object.keys(where).length === 1) {
      throw new Error("Update filter cannot be empty");
    }

    if (!updateObj || Object.keys(updateObj).length === 0) {
      throw new Error("Update object cannot be empty");
    }

    const result = await repository.update(where, updateObj);

    if (!result.affected || result.affected === 0) {
      throw new Error("No order updated");
    }

    response.success = true;
    return response;
  } catch (error) {
    logging.logError(apiReference, {
      EVENT: "ERROR UPDATING ORDER",
      opts,
      updateObj,
      error: error.message,
    });

    response.error = error.message;
    return response;
  }
};