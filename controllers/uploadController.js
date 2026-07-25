const uploadFile = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    let fileUrl = req.file.path || req.file.secure_url;
    
    // If buffer exists from memory storage, convert to Data URI
    if (!fileUrl && req.file.buffer) {
      const b64 = Buffer.from(req.file.buffer).toString('base64');
      fileUrl = `data:${req.file.mimetype};base64,${b64}`;
    }

    res.json({
      success: true,
      message: 'File uploaded successfully',
      url: fileUrl,
      filename: req.file.filename || req.file.originalname,
    });
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { uploadFile };
