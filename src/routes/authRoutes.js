const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { upload } = require("../config/cloudinary");

router.post('/register', upload.single('profile_image'), authController.register);
router.post('/login', authController.login);

module.exports = router;