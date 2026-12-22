import mongoose from 'mongoose';

const visitorSchema = new mongoose.Schema(
  {
    _id: String,
    budget: {
      type: Number,
      required: [true, 'Budget is required'],
      min: [1, 'Budget must be at least ₹1'],
      max: [1000000, 'Budget must be ₹10,00,000 or less'],
    },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model('Visitor', visitorSchema);
