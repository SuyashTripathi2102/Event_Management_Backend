
const db = require('../config/db');

exports.getProfile = async (userId) => {
    const [rows] = await db.query(
        "SELECT id, username, email, profile_image, created_at FROM users WHERE id = ?",
        [userId]
    );
    if (rows.length === 0) throw new Error("User not found");
    return rows[0];
};