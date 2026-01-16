"use strict";

const { AppDataSource, lockMode } = require("../../../database");
const productDao = require("../../product/dao/productDao");
const orderDao = require("../dao/orderDao");
const logging = require("../../../logging/logging");
const orderItemDao = require("../dao/orderItemDao");
const orderProperties = require("../properties/orderProperties");

exports.createOrder = async (apiReference, opts) => {
  let response = { success: false };

  logging.log(apiReference, {EVENT: "CREATE ORDER WITH LOCK",opts,});

  try {
    await AppDataSource.transaction(async (manager) => {
      const skuList = opts.items.map(i => i.sku);

      const productResult = await productDao.findProducts(apiReference,
        {
          skuList,
          isDeleted: false,
          lockMode: lockMode.PESSIMISTIC_WRITE,
        },
        manager
      );

      if (!productResult.success) {
        throw new Error(productResult.error);
      }

      const products = productResult.data;

      if (products.length !== skuList.length) {
        throw new Error("One or more products not found");
      }

      let totalAmount = 0;
      const orderItems = [];

      for (const item of opts.items) {
        const product = products.find(p => p.sku === item.sku);

        if (!product) {
          throw new Error(`Product not found for SKU ${item.sku}`);
        }

        if (product.stockQty < item.qty) {
          throw new Error(`Insufficient stock for SKU ${item.sku}`);
        }

        totalAmount += product.price * item.qty;

        orderItems.push({
          productId: product.id,
          quantity: item.qty,
          unitPrice: product.price,
        });

        product.stockQty -= item.qty;

        const stockUpdate = await productDao.updateStock(apiReference,
          { id : product.id },
          { stockQty : product.stockQty },
          manager
        );

        if (!stockUpdate.success) {
          throw new Error(stockUpdate.error);
        }
      }

      let orderObj = {
        orderNumber: `ORD-${crypto.randomUUID()}`,
        status: orderProperties.ORDER_STATUS.CONFIRMED,
        totalAmount,
        createdBy : opts.userId,
      }
      const orderResult = await orderDao.createOrder(apiReference,orderObj,manager,);

      if (!orderResult.success) {
        throw new Error(orderResult.error);
      }

      let orderItemList = orderItems.map(i => ({
        ...i,
        orderId: orderResult.data.id,
      }))
      const itemsResult = await orderItemDao.createOrderItems(
        apiReference,
        orderItemList,
        manager,
      );

      if (!itemsResult.success) {
        throw new Error(itemsResult.error);
      }

      response.success = true;
      response.data = {
        orderId: orderResult.data.id,
        orderNumber: orderResult.data.orderNumber,
        totalAmount,
      };
    });

    return response;
  } catch (error) {
    logging.logError(apiReference, {
      EVENT: "ORDER FAILED (LOCK)",
      error: error.message,
    });

    response.error = error.message;
    return response;
  }
};

exports.searchOrder = async(apiReference,opts)=>{
  let response = { success : false };
  logging.log(apiReference,{ EVENT : "SERCH ORDER SERVICE", opts });

  let orderResult = await orderDao.findOrders(apiReference,{
    createdBy : opts.userId,
    limit : opts.limit,
    page : opts.page,
    status : opts.status,
    from : opts.from,
    to : opts.to
  });

  response.data = orderResult;
  response.success = true;
  return response;
}

exports.cancelOrder = async (apiReference, opts) => {
  let response = { success: false };

  logging.log(apiReference, {EVENT: "CANCEL ORDER SERVICE",opts,});

  try {
    await AppDataSource.transaction(async (manager) => {

      const orderResult = await orderDao.findOrders(
        apiReference,
        {
          id: opts.id,
          createdBy : opts.userId,
          lockMode: lockMode.PESSIMISTIC_WRITE,
          limit: 1,
        },
        manager
      );

      if (!orderResult.success || orderResult.data.length !== 1) {
        throw new Error("Order not found");
      }

      const order = orderResult.data[0];

      let allowedStatus = [
        orderProperties.ORDER_STATUS.PENDING,
        orderProperties.ORDER_STATUS.CONFIRMED,
      ]
      if (!allowedStatus.includes(order.status)) {
        throw new Error("Only PENDING or CONFIRMED orders can be cancelled");
      }

      const orderItemsResult = await orderItemDao.findOrderItems(
        apiReference,
        { orderId: order.id },
        manager
      );

      if (!orderItemsResult.success) {
        throw new Error("Failed to fetch order items");
      }

      const orderItems = orderItemsResult.data;

      let updateStockPromise = [];
      for (const item of orderItems) {
        let pr = productDao.updateStock(
          apiReference,
          { id: item.productId },
          {
            stockQty: () => `stockQty + ${item.quantity}`, 
          },
          manager
        );
        updateStockPromise.push(pr);
      }
      await Promise.all(updateStockPromise);

      const updateOrderResult = await orderDao.updateOrder(
        apiReference,
        { id: order.id },
        { status: orderProperties.ORDER_STATUS.CANCELLED },
        manager
      );

      if (!updateOrderResult.success) {
        throw new Error("Failed to cancel order");
      }

      response.success = true;
      response.data = {
        orderNumber : order.orderNumber,
        orderId: order.id,
        status: orderProperties.ORDER_STATUS.CANCELLED,
      };
    });

    return response;
  } catch (error) {
    logging.logError(apiReference, {
      EVENT: "CANCEL ORDER FAILED",
      error: error.message,
    });

    response.error = error.message;
    return response;
  }
};