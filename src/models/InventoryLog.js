import mongoose from 'mongoose';

// SOURCE OF TRUTH: Admin DB
// Inventory logs belong to supermarket_admin database

const inventoryLogSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    previousStock: {
      type: Number,
      required: true,
      min: 0,
    },
    adjustment: {
      type: Number,
      required: true,
    },
    newStock: {
      type: Number,
      required: true,
      min: 0,
    },
    reason: {
      type: String,
      enum: ['PURCHASE', 'DAMAGE', 'MANUAL_CORRECTION', 'RETURN'],
      required: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Uses default mongoose connection (supermarket_admin database)
const InventoryLog = mongoose.model('InventoryLog', inventoryLogSchema);

export default InventoryLog;

