const mongoose = require('mongoose');

const clothingSchema = new mongoose.Schema({
  // User-provided clothing details
  name: { type: String, required: true, trim: true, maxlength: 80 },
  category: { type: String, required: true, trim: true, index: true },
  subcategory: { type: String, trim: true, default: '' },
  sleeveType: { type: String, trim: true, default: 'Not applicable' },
  color: { type: String, trim: true, default: '' },
  season: { type: String, trim: true, default: 'All season' },

  // Image is stored in Cloudinary; only its URL and public ID are stored here.
  imageUrl: { type: String, required: true },
  imagePublicId: { type: String, required: true },

  // Required by the wear-tracking feature.
  wearCount: { type: Number, default: 0, min: 0 },
  lastWorn: { type: Date, default: null },
  wearHistory: [{ type: Date }]
}, { timestamps: true });

clothingSchema.index({ name: 'text', category: 'text', subcategory: 'text', color: 'text' });

module.exports = mongoose.model('Clothing', clothingSchema);
