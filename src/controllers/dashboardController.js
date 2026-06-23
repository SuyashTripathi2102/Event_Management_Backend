const dashboardService = require('../services/dashboardServices');

exports.getStats = async (req, res) => {
    try {
        const data = await dashboardService.getStats();
        res.status(200).json({ message: "Dashboard stats fetched", data });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
