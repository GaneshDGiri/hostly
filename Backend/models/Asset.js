import mongoose from 'mongoose';

const assetSchema = new mongoose.Schema({
  projectName: { type: String, required: true },
  description: { type: String },
  fileUrl: { type: String }, // URL of the uploaded file
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Asset', assetSchema);