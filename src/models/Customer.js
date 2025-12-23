import mongoose from 'mongoose';

// NOTE: Customer model in admin DB is for reference only
// Actual customer data (users) is stored in supermarket_customer database
// This model may be used for admin analytics/reporting purposes
// Orders reference customers via customerId (ObjectId from customer DB)

const customerSchema = new mongoose.Schema(
  {
    customerId: {
      type: String,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    isBlocked: {
      type: Boolean,
      default: false,
    },
    totalOrders: {
      type: Number,
      default: 0,
    },
    totalSpent: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Uses default mongoose connection (supermarket_admin database)
// NOTE: This is for reference only - actual customer data is in customer DB
const Customer = mongoose.model('Customer', customerSchema);

export default Customer;

