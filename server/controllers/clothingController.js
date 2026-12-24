const { Readable } = require('stream');
const Clothing = require('../models/Clothing');
const cloudinary = require('../config/cloudinary');

function uploadToCloudinary(fileBuffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'wearcount/clothes', resource_type: 'image' },
      (error, result) => error ? reject(error) : resolve(result)
    );
    Readable.from(fileBuffer).pipe(stream);
  });
}

exports.getClothes = async (req, res, next) => {
  try {
    const { search, category, subcategory, sleeveType, color, season } = req.query;
    const filter = {};
    if (category) filter.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
    if (subcategory) filter.subcategory = new RegExp(escapeRegex(subcategory), 'i');
    if (sleeveType) filter.sleeveType = sleeveType;
    if (color) filter.color = new RegExp(escapeRegex(color), 'i');
    if (season) filter.season = season;
    if (search) {
      const safe = escapeRegex(search);
      filter.$or = ['name', 'category', 'subcategory', 'sleeveType', 'color', 'season']
        .map(field => ({ [field]: new RegExp(safe, 'i') }));
    }
    const clothes = await Clothing.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: clothes.length, data: clothes });
  } catch (error) { next(error); }
};

exports.createClothing = async (req, res, next) => {
  let uploaded;
  try {
    const { name, category, subcategory, sleeveType, color, season } = req.body;
    if (!name?.trim() || !category?.trim()) {
      return res.status(400).json({ success: false, message: 'Clothing name and category are required.' });
    }
    if (!req.file) return res.status(400).json({ success: false, message: 'Please select a clothing image.' });

    uploaded = await uploadToCloudinary(req.file.buffer);
    const clothing = await Clothing.create({
      name, category, subcategory, sleeveType, color, season,
      imageUrl: uploaded.secure_url,
      imagePublicId: uploaded.public_id
    });
    res.status(201).json({ success: true, data: clothing });
  } catch (error) {
    if (uploaded?.public_id) await cloudinary.uploader.destroy(uploaded.public_id).catch(() => {});
    next(error);
  }
};

exports.updateClothing = async (req, res, next) => {
  let uploaded;
  try {
    const clothing = await Clothing.findById(req.params.id);
    if (!clothing) return res.status(404).json({ success: false, message: 'Clothing not found.' });

    const allowed = ['name', 'category', 'subcategory', 'sleeveType', 'color', 'season'];
    allowed.forEach(key => { if (req.body[key] !== undefined) clothing[key] = req.body[key]; });

    if (req.file) {
      uploaded = await uploadToCloudinary(req.file.buffer);
      const oldPublicId = clothing.imagePublicId;
      clothing.imageUrl = uploaded.secure_url;
      clothing.imagePublicId = uploaded.public_id;
      await clothing.save();
      if (oldPublicId) await cloudinary.uploader.destroy(oldPublicId).catch(() => {});
    } else {
      await clothing.save();
    }
    res.json({ success: true, data: clothing });
  } catch (error) {
    if (uploaded?.public_id) await cloudinary.uploader.destroy(uploaded.public_id).catch(() => {});
    next(error);
  }
};

exports.recordWear = async (req, res, next) => {
  try {
    const clothing = await Clothing.findByIdAndUpdate(
      req.params.id,
      { $inc: { wearCount: 1 }, $set: { lastWorn: new Date() }, $push: { wearHistory: new Date() } },
      { new: true, runValidators: true }
    );
    if (!clothing) return res.status(404).json({ success: false, message: 'Clothing not found.' });
    res.json({ success: true, data: clothing });
  } catch (error) { next(error); }
};

exports.deleteClothing = async (req, res, next) => {
  try {
    const clothing = await Clothing.findByIdAndDelete(req.params.id);
    if (!clothing) return res.status(404).json({ success: false, message: 'Clothing not found.' });
    if (clothing.imagePublicId) await cloudinary.uploader.destroy(clothing.imagePublicId).catch(() => {});
    res.json({ success: true, message: 'Clothing deleted.' });
  } catch (error) { next(error); }
};

function escapeRegex(value) { return value.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&'); }
