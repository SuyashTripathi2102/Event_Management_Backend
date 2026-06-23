const db = require('../config/db');

exports.getStats = async () => {
    const [[{ totalEvents }]] = await db.query("SELECT COUNT(*) AS totalEvents FROM events");
    const [[{ totalUsers }]] = await db.query("SELECT COUNT(*) AS totalUsers FROM users");
    const [eventsByLocation] = await db.query(
        "SELECT location, COUNT(*) AS total FROM events GROUP BY location"
    );

    return { totalEvents, totalUsers, eventsByLocation };
};
