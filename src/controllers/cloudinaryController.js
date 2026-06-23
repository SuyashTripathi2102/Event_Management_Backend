const { cloudinary } = require('../config/cloudinary')
const db = require('../config/db')

// Upload
exports.uploadImage = async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" })
    const url = req.file.path;
    await db.query("UPDATE users SET profile_image=? WHERE id=?", [url, req.user.id])
    res.status(200).json({ message: "Uploaded", url })
}

// Delete
exports.deleteImage = async (req, res) => {
    const [rows] = await db.query("SELECT profile_image FROM users WHERE id=?", [req.user.id])
    if (!rows[0].profile_image) return res.status(400).json({ error: "No image to delete" })

    const urlParts = rows[0].profile_image.split('/')
    const publicId = urlParts[urlParts.length - 1].split('.')[0]

    await cloudinary.uploader.destroy(publicId)
    await db.query("UPDATE users SET profile_image=NULL WHERE id=?", [req.user.id])
    res.status(200).json({ message: "Deleted" })
}



