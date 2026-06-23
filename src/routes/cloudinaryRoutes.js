const { upload } = require('../config/cloudinary')
const express = require("express");
const router = express();

router.post('/avatar', authMiddleware, upload.single('image'), uploadImage)
router.delete('/avatar', authMiddleware, deleteImage)

module.exports = router;



// POST /api/users/avatar
// Headers: Authorization: Bearer <token>
// Body: form-data
//   KEY: image   TYPE: File   VALUE: [select file]
// Key facts to remember:

// req.file.path      → cloudinary URL (for displaying)
// req.file.filename  → public_id (for deleting)
// upload.single('image') → field name must match Postman KEY
