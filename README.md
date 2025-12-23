# Supermarket Admin Backend API

Node.js + Express + MongoDB backend for the Supermarket Admin Panel.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

3. Update `.env` with your MongoDB connection string:
```
MONGODB_URI=mongodb://localhost:27017/supermarket-admin
JWT_SECRET=your-secret-key-here
```

4. Start the server:
```bash
npm run dev
```

## Seed Data

Run the seed script to populate the database with demo data:

```bash
npm run seed
```

This creates:
- 1 Admin user (admin@supermarket.com / admin123)
- 2 Inventory managers
- 3 Employees
- 50+ products across 10 categories
- 20+ customers
- 25 orders

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - List products
- `GET /api/products/:id` - Get product
- `POST /api/products` - Create product (Admin, Inventory Manager)
- `PUT /api/products/:id` - Update product (Admin, Inventory Manager)
- `DELETE /api/products/:id` - Delete product (Admin)
- `PUT /api/products/bulk-stock` - Bulk update stock

### Categories
- `GET /api/categories` - List categories
- `GET /api/categories/:id` - Get category
- `POST /api/categories` - Create category (Admin)
- `PUT /api/categories/:id` - Update category (Admin)
- `DELETE /api/categories/:id` - Delete category (Admin)

### Inventory
- `GET /api/inventory` - List inventory
- `GET /api/inventory/logs` - Get inventory logs
- `GET /api/inventory/alerts` - Get low stock alerts
- `POST /api/inventory/adjust` - Adjust inventory (Admin, Inventory Manager)

### Orders
- `GET /api/orders` - List orders
- `GET /api/orders/:id` - Get order
- `GET /api/orders/stats` - Get order statistics
- `PUT /api/orders/:id/status` - Update order status
- `PUT /api/orders/:id/assign` - Assign order to employee (Admin)

### Employees
- `GET /api/employees` - List employees (Admin)
- `GET /api/employees/:id` - Get employee (Admin)
- `POST /api/employees` - Create employee (Admin)
- `PUT /api/employees/:id` - Update employee (Admin)
- `DELETE /api/employees/:id` - Delete employee (Admin)
- `GET /api/employees/:id/orders` - Get employee orders

### Users (Customers)
- `GET /api/users/customers` - List customers (Admin)
- `GET /api/users/customers/:id` - Get customer (Admin)
- `GET /api/users/customers/:id/orders` - Get customer orders (Admin)
- `PUT /api/users/customers/:id/block` - Block/unblock customer (Admin)

### Analytics
- `GET /api/analytics/dashboard` - Dashboard KPIs
- `GET /api/analytics/sales` - Sales analytics
- `GET /api/analytics/top-products` - Top selling products
- `GET /api/analytics/category-sales` - Category-wise sales
- `GET /api/analytics/inventory-turnover` - Inventory turnover

## Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## Role-Based Access Control

- **ADMIN**: Full access to all features
- **INVENTORY_MANAGER**: Product and inventory management
- **EMPLOYEE**: Order fulfillment only

