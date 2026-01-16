"use strict";

const { AppDataSource }       = require("../../../database/index");
const User                    = require("../../../database/entity/userEntity");
const userRepository          = AppDataSource.getRepository(User);
const logging                 = require("../../../logging/logging");

exports.createUser = async (apiReference, opts) => {
  let response = { success : false };
  logging.log(apiReference,{ EVENT : "CREATE USER DAO", opts });

  try {
    const user = userRepository.create({
      name  : opts.name,
      email : opts.email,
      passwordHash : opts.passwordHash
    });
    const savedUser = await userRepository.save(user);

    response.data = savedUser;
    response.success = true;
    return response;
  } catch (error) {
    logging.logError(apiReference,{ EVENT : "ERROR IN CREATING NEW USER", error });

    response.error = "Error in creating new user.";
    response.success = false;
    return response;
  }
};

exports.findUsers = async (apiReference, opts = {}, manager = null) => {
  let response = { success: false };

  logging.log(apiReference, {EVENT: "Find users DAO",opts,});

  try {
    const repository = manager
      ? manager.getRepository("User")
      : AppDataSource.getRepository("User");

    let qb = repository.createQueryBuilder("u");

    qb.where("u.isDeleted = :isDeleted", { isDeleted: false });

    if (opts.id) {
      qb.andWhere("u.id = :id", { id: opts.id });
    }

    if (opts.name) {
      qb.andWhere("u.name = :name", { name: opts.name });
    }

    if (opts.email) {
      qb.andWhere("u.email = :email", { email: opts.email });
    }

    const limit = Math.min(Number(opts.limit) || 10, 100);
    const page = Number(opts.page) || 1;
    const offset = (page - 1) * limit;

    qb.take(limit).skip(offset);

    qb.orderBy("u.id", "DESC");

    const [users, total] = await qb.getManyAndCount();

    response.success = true;
    response.data = users;
    response.pagination = {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
    return response;
  } catch (error) {
    logging.logError(apiReference, {EVENT: "Error in findUsers",error: error.message,});

    response.success = false;
    response.error = "Error in finding user";
    return response;
  }
};

exports.updateUser = async (apiReference, opts , updateObj , manager = null) => {
  let response = { success: false };

  try {
    const repository = manager
      ? manager.getRepository(User)
      : userRepository;

    const where = { isDeleted: false };

    if (opts.id) where.id = opts.id;
    if (opts.email) where.email = opts.email;

    if (Object.keys(where).length === 1) {
      throw new Error("Update filter cannot be empty or only default");
    }

    const result = await repository.update(where, updateObj);

    if (!result.affected || result.affected === 0) {
      throw new Error("No user found or updated");
    }

    response.success = true;
    return response;
  } catch (error) {
    logging.logError(apiReference, {
      EVENT: "ERROR UPDATING USER",
      opts,
      updateObj,
      error: error.message,
    });

    response.error = error.message;
    return response;
  }
};
