import mongoose from "mongoose";
import { ServerApiVersion } from "mongodb";

// SOURCE OF TRUTH: Admin DB
// This database owns all business-critical data: products, categories, orders, inventory
// Customer app can read and write orders here

const clientOptions = {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
  serverSelectionTimeoutMS: 5000,
};

// Get admin database URI - defaults to supermarket_admin
const getAdminDBURI = () => {
  // Use MONGO_ADMIN_URI if available, otherwise use base URI
  // The dbName option will set the actual database name
  if (process.env.MONGO_ADMIN_URI) {
    return process.env.MONGO_ADMIN_URI;
  }
  return process.env.MONGODB_URI || 'mongodb://localhost:27017';
};

// Get customer database URI - for reading user data
const getCustomerDBURI = () => {
  // Use MONGO_CUSTOMER_URI if available, otherwise use base URI
  // The dbName option will set the actual database name
  if (process.env.MONGO_CUSTOMER_URI) {
    return process.env.MONGO_CUSTOMER_URI;
  }
  return process.env.MONGODB_URI || process.env.MONGO_ADMIN_URI || 'mongodb://localhost:27017';
};

// Customer DB connection (for reading user data)
let customerDbConnection = null;

const connectCustomerDB = async () => {
  try {
    if (customerDbConnection && customerDbConnection.readyState === 1) {
      return customerDbConnection;
    }

    const mongoURI = getCustomerDBURI();
    customerDbConnection = mongoose.createConnection(mongoURI, {
      ...clientOptions,
      dbName: 'supermarket_customer',
    });

    // Wait for connection to be ready
    await new Promise((resolve, reject) => {
      customerDbConnection.once('connected', resolve);
      customerDbConnection.once('error', reject);
    });

    console.log(`✅ Customer MongoDB Connected (for Admin App)`);
    console.log(`   Host: ${customerDbConnection.host}`);
    console.log(`   Database: ${customerDbConnection.name}`);
    console.log(`   Purpose: Read user/customer data`);

    return customerDbConnection;
  } catch (error) {
    console.error(`❌ Customer MongoDB Connection Error: ${error.message}`);
    console.error(`   Admin app will continue but customer data may not be available`);
    return null;
  }
};

const connectDB = async () => {
  try {
    const mongoURI = getAdminDBURI();
    const conn = await mongoose.connect(mongoURI, {
      ...clientOptions,
      dbName: 'supermarket_admin', // Explicitly set the database name
    });

    const dbName = conn.connection.name;
    const host = conn.connection.host;

    console.log(`✅ Admin MongoDB Connected Successfully`);
    console.log(`   Host: ${host}`);
    console.log(`   Database: ${dbName}`);
    console.log(
      `   Note: Database "${dbName}" will be created automatically on first write if it doesn't exist`
    );
    console.log(`   SOURCE OF TRUTH: All business data (products, categories, orders) stored here`);

    // Also connect to customer DB for reading user data
    await connectCustomerDB();
  } catch (error) {
    console.error(`❌ Admin MongoDB Connection Error: ${error.message}`);
    console.error(`   Please check your MONGO_ADMIN_URI or MONGODB_URI in .env file`);
    console.error(`   Format: mongodb://localhost:27017/supermarket_admin`);
    console.error(
      `   Or for Atlas: mongodb+srv://user:pass@cluster.mongodb.net/supermarket_admin`
    );
    process.exit(1);
  }
};

export { connectCustomerDB, customerDbConnection };
export default connectDB;
