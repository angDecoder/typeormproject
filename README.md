
## Instructions to run project

Step 1: Create env with all these values
  APPLICATION_PORT=5000
  DB_HOST=localhost
  DB_PORT=3306
  DB_USER=angshu
  DB_PASSWORD=Admin@123
  DB_NAME=sampleProject
  NODE_ENV=dev

Step 2: "npm i" to install the node modules

Step 3: "npm start" to start the project

## Questions asked in the document

1. How would you implement idempotent order creation? 
It is not implemented in the current project, but we can add it simply by adding asking the frontend system to send one unique key along with the order creation payload.
Using this unique key I can search my database if there is already order created using this unique key and accordingly reject or accept the request.

2. How would you implement idempotent order creation?
  a. Asynchronous processing : I will use messaging queues to save the order as 'pending' and only when it is saved in db I will change the status to 'confirmed'.
  b. Creating index : I will try to create index wherever possible to boost the speed of query. Aslo, i can save the further speed the query by caching some of the details to redis.
  c. Partition: I will also see if it is possible to create partition on dates, because the older data might not be needed for current queries. This way we can archive old orders and work on new orders.


3. Which indexes would you create ? 

A. Orders Table:
  a. orderNumber : Unique index for fast lookup
  b. (status, dateCreated) : For filtering orders by status and sorting by recent orders.
  c. (created_by, dateCreated) : To fetch user-specific order history efficiently.

B. Order Items Table:
  a. (orderId) : To fetch items for an order quickly.
  b. (productId) : To analyze product sales and inventory impact.

C. Products Table:
  a. sku : Unique index for fast product lookup during order creation.
  b. isDeleted : For filtering active products efficiently.
