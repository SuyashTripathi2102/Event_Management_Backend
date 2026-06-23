const userService = require('../services/userServices');

exports.getProfile = async (req, res) => {
    try {
        const data = await userService.getProfile(req.user.id);
        res.status(200).json({ message: "Profile fetched", data });
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
};


