const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary Credentials
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configure Storage Engine for Multer with fallback
let storage;
try {
  storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: async (req, file) => {
      let folder = 'learnixo/uploads';
      if (file.fieldname === 'avatar') folder = 'learnixo/avatars';
      else if (file.fieldname === 'thumbnail' || file.fieldname === 'file') folder = 'learnixo/thumbnails';

      return {
        folder: folder,
        resource_type: 'auto',
      };
    },
  });
} catch (e) {
  storage = multer.memoryStorage();
}

const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB max limit
});

module.exports = { cloudinary, upload };
