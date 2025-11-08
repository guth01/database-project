const db = require('../config/db');

// Get all class schedules with course and faculty names
exports.getAllSchedules = async (req, res) => {
    try {
        const query = `
            SELECT s.ScheduleID, s.Day, s.TimeSlot, s.Room,
                   s.CourseID, c.CourseName,
                   s.FacultyID, f.Name AS FacultyName
            FROM ClassSchedule s
            LEFT JOIN Course c ON s.CourseID = c.CourseID
            LEFT JOIN Faculty f ON s.FacultyID = f.FacultyID
        `;
        const [schedules] = await db.query(query);
        res.json({ success: true, data: schedules });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get class schedule by ID with course and faculty names
exports.getScheduleById = async (req, res) => {
    try {
        const query = `
            SELECT s.ScheduleID, s.Day, s.TimeSlot, s.Room,
                   s.CourseID, c.CourseName,
                   s.FacultyID, f.Name AS FacultyName
            FROM ClassSchedule s
            LEFT JOIN Course c ON s.CourseID = c.CourseID
            LEFT JOIN Faculty f ON s.FacultyID = f.FacultyID
            WHERE s.ScheduleID = ?
        `;
        const [schedules] = await db.query(query, [req.params.id]);
        
        if (schedules.length === 0) {
            return res.status(404).json({ success: false, error: 'Schedule not found' });
        }
        
        res.json({ success: true, data: schedules[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Create class schedule
exports.createSchedule = async (req, res) => {
    try {
        const { CourseID, FacultyID, Day, TimeSlot, Room } = req.body;
        
        if (!CourseID || !Day || !TimeSlot) {
            return res.status(400).json({ success: false, error: 'CourseID, Day, and TimeSlot are required' });
        }
        
        const query = 'INSERT INTO ClassSchedule (CourseID, FacultyID, Day, TimeSlot, Room) VALUES (?, ?, ?, ?, ?)';
        const [result] = await db.query(query, [CourseID, FacultyID || null, Day, TimeSlot, Room]);
        
        res.status(201).json({ 
            success: true, 
            message: 'Class schedule created successfully',
            data: { ScheduleID: result.insertId, CourseID, FacultyID, Day, TimeSlot, Room }
        });
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ success: false, error: 'Invalid CourseID or FacultyID' });
        }
        res.status(500).json({ success: false, error: error.message });
    }
};

// Update class schedule
exports.updateSchedule = async (req, res) => {
    try {
        const { CourseID, FacultyID, Day, TimeSlot, Room } = req.body;
        
        if (!CourseID || !Day || !TimeSlot) {
            return res.status(400).json({ success: false, error: 'CourseID, Day, and TimeSlot are required' });
        }
        
        const query = 'UPDATE ClassSchedule SET CourseID = ?, FacultyID = ?, Day = ?, TimeSlot = ?, Room = ? WHERE ScheduleID = ?';
        const [result] = await db.query(query, [CourseID, FacultyID || null, Day, TimeSlot, Room, req.params.id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, error: 'Schedule not found' });
        }
        
        res.json({ 
            success: true, 
            message: 'Class schedule updated successfully',
            data: { ScheduleID: req.params.id, CourseID, FacultyID, Day, TimeSlot, Room }
        });
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ success: false, error: 'Invalid CourseID or FacultyID' });
        }
        res.status(500).json({ success: false, error: error.message });
    }
};

// Delete class schedule
exports.deleteSchedule = async (req, res) => {
    try {
        const query = 'DELETE FROM ClassSchedule WHERE ScheduleID = ?';
        const [result] = await db.query(query, [req.params.id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, error: 'Schedule not found' });
        }
        
        res.json({ 
            success: true, 
            message: 'Class schedule deleted successfully'
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};