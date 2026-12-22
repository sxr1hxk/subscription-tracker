import mongoose from 'mongoose';
import { isDateString } from '../utils/billing.js';

const subscriptionSchema = new mongoose.Schema(
  {
    visitorId: { type: String, required: true, index: true },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [60, 'Name must be 60 characters or fewer'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [1, 'Price must be at least ₹1'],
      max: [1000000, 'Price must be ₹10,00,000 or less'],
    },
    cycle: {
      type: String,
      required: [true, 'Billing cycle is required'],
      enum: { values: ['weekly', 'monthly', 'yearly'], message: 'Choose a billing cycle' },
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ['Entertainment', 'Music', 'Productivity', 'Health', 'Education', 'Other'],
        message: 'Choose a category',
      },
    },
    billingDate: {
      type: String,
      required: [true, 'Date is required'],
      validate: { validator: isDateString, message: 'Enter a valid date' },
    },
    isTrial: { type: Boolean, default: false },
    isUnused: { type: Boolean, default: false },
    isCancelled: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model('Subscription', subscriptionSchema);
