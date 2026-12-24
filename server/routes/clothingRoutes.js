const express = require('express');
const multer = require('multer');
const controller = require('../controllers/clothingController');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype?.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed.'));
  }
});

router.route('/')
  .get(controller.getClothes)
  .post(upload.single('image'), controller.createClothing);
router.route('/:id')
  .put(upload.single('image'), controller.updateClothing)
  .delete(controller.deleteClothing);
router.patch('/:id/wear', controller.recordWear);

module.exports = router;
