import mongoose from "mongoose";
import { ServerApiVersion } from "mongodb";

// SOURCE OF TRUTH: Admin DB
// This database owns all business-critical data: products, categories, orders, inventory
// Customer app must never write here, only read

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
  if (process.env.MONGO_ADMIN_URI) {
    return process.env.MONGO_ADMIN_URI;
  }
  // Extract base URI and append admin DB name
  const baseURI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
  // Remove any existing database name and add supermarket_admin
  const uri = baseURI.replace(/\/[^\/]+$/, '') + '/supermarket_admin';
  return uri;
};

const connectDB = async () => {
  try {
    const mongoURI = getAdminDBURI();
    const conn = await mongoose.connect(mongoURI, clientOptions);

    const dbName = conn.connection.name;
    const host = conn.connection.host;

    console.log(`✅ Admin MongoDB Connected Successfully`);
    console.log(`   Host: ${host}`);
    console.log(`   Database: ${dbName}`);
    console.log(
      `   Note: Database "${dbName}" will be created automatically on first write if it doesn't exist`
    );
    console.log(`   SOURCE OF TRUTH: All business data (products, categories, orders) stored here`);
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

export default connectDB;
