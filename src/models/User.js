import mongoose from 'mongoose';
import { customerDbConnection } from '../config/database.js';

// User model for reading customer data from customer DB
// This is a read-only model for admin app to access customer user data
// Schema matches the User model in customer app

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    name: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      enum: ['customer', 'admin', 'employee', 'stock_manager'],
      default: 'customer',
    },
    verified: {
      type: Boolean,
      default: false,
    },
    otp: {
      type: String,
    },
    otpExpiry: {
      type: Date,
    },
    addresses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Address',
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Get User model from customer DB connection
const getUserModel = () => {
  if (!customerDbConnection || customerDbConnection.readyState !== 1) {
    throw new Error('Customer DB connection not established');
  }

  if (customerDbConnection.models.User) {
    return customerDbConnection.models.User;
  }

  return customerDbConnection.model('User', userSchema);
};

// Export a proxy that forwards all method calls to the model
// This ensures the connection is established before using the model
export default new Proxy({}, {
  get(target, prop) {
    const model = getUserModel();
    const value = model[prop];
    if (typeof value === 'function') {
      return value.bind(model);
    }
    return value;
  },
});

