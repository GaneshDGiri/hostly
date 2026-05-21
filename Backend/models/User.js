import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  mobile: { type: String, default: '' },
  plan: {
    name: { type: String, default: 'Hobby' },
    buyDate: { type: Date, default: null },
    expiryDate: { type: Date, default: null }
  }
}, { timestamps: true });

export default mongoose.model('User', userSchema);