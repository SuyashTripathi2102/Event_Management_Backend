const db = require('../config/db');

exports.createEvent = async (data, userId) => {
    const { title, description, location, start_date, end_date, event_image, tags } = data;

    const conn = await db.getConnection();
    await conn.beginTransaction();

    try {
        // 1. Insert event
        const [eventResult] = await conn.query(
            `INSERT INTO events (title, description, location, start_date, end_date, event_image, created_by)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [title, description, location, start_date, end_date, event_image || null, userId]
        );
        const eventId = eventResult.insertId;

        
        for (let tagName of tags || []) {
            tagName = tagName.trim().toLowerCase();

            // Reuse existing tag or insert new one
            const [[existingTag]] = await conn.query("SELECT id FROM tags WHERE name = ?", [tagName]);
            const tagId = existingTag
                ? existingTag.id
                : (await conn.query("INSERT INTO tags (name) VALUES (?)", [tagName]))[0].insertId;

            // Link tag to event
            await conn.query("INSERT IGNORE INTO event_tags (event_id, tag_id) VALUES (?, ?)", [eventId, tagId]);
        }

        await conn.commit();
        return { eventId };

    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
};

exports.getEvents = async ({ location, from, to, tag, search, limit = 10, offset = 0 }) => {
    let query = `
        SELECT DISTINCT e.id, e.title, e.description, e.location,
               e.start_date, e.end_date, e.event_image, e.created_at
        FROM events e
        LEFT JOIN event_tags et ON et.event_id = e.id
        LEFT JOIN tags t ON t.id = et.tag_id
        WHERE 1=1
    `;
    const params = [];

    if (location) { 
        query += " AND e.location = ?"; params.push(location);
     }
    if (from)  { 
        query += " AND e.start_date >= ?"; params.push(from);
     }
    if (to)  { 
        query += " AND e.start_date <= ?"; params.push(to); 
    }
    if (tag)   {
         query += " AND t.name = ?"; params.push(tag); 
        }
    if (search)  
         { query += " AND e.title LIKE ?"; params.push(`%${search}%`); 
}

    query += " ORDER BY e.start_date ASC LIMIT ? OFFSET ?";
    params.push(Number(limit), Number(offset));

    const [rows] = await db.query(query, params);
    return rows;
};

exports.getEventById = async (id) => {
    const [event] = await db.query("SELECT * FROM events WHERE id = ?", [id]);
    if (event.length === 0) throw new Error("Event not found");

    const [tags] = await db.query(
        `SELECT t.id, t.name FROM tags t
         INNER JOIN event_tags et ON et.tag_id = t.id
         WHERE et.event_id = ?`,
        [id]
    );

    const [creator] = await db.query(
        "SELECT id, username, email FROM users WHERE id = ?",
        [event[0].created_by]
    );

    return { ...event[0], tags, created_by: creator[0] || null };
};

exports.updateEvent = async (id, data, userId) => {
    const [existing] = await db.query("SELECT * FROM events WHERE id = ?", [id]);
    if (existing.length === 0) throw new Error("Event not found");
    if (existing[0].created_by !== userId) throw new Error("Not authorized to update this event");

    const current = existing[0];
    const title       = data.title       ?? current.title;
    const description = data.description ?? current.description;
    const location    = data.location    ?? current.location;
    const start_date  = data.start_date  ?? current.start_date;
    const end_date    = data.end_date    ?? current.end_date;
    const event_image = data.event_image ?? current.event_image;

    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        await conn.query(
            `UPDATE events SET title=?, description=?, location=?, start_date=?, end_date=?, event_image=?
             WHERE id=?`,
            [title, description, location, start_date, end_date, event_image, id]
        );

        if (data.tags !== undefined) {
            await conn.query("DELETE FROM event_tags WHERE event_id = ?", [id]);

            for (let tagName of data.tags) {
                tagName = tagName.trim().toLowerCase();
                const [existing] = await conn.query("SELECT id FROM tags WHERE name = ?", [tagName]);

                let tagId;
                if (existing.length > 0) {
                    tagId = existing[0].id;
                } else {
                    const [newTag] = await conn.query("INSERT INTO tags (name) VALUES (?)", [tagName]);
                    tagId = newTag.insertId;
                }

                await conn.query(
                    "INSERT IGNORE INTO event_tags (event_id, tag_id) VALUES (?, ?)",
                    
                    [id, tagId]
                );
            }
        }

        await conn.commit();
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
};

exports.deleteEvent = async (id, userId) => {
    const [existing] = await db.query("SELECT * FROM events WHERE id = ?", [id]);
    if (existing.length === 0) throw new Error("Event not found");
    if (existing[0].created_by !== userId) throw new Error("Not authorized to delete this event");

    await db.query("DELETE FROM events WHERE id = ?", [id]);
};
