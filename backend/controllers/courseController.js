const db = require('../config/db');

// Get all courses with department name
exports.getAllCourses = async (req, res) => {
    try {
        const query = `
            SELECT c.CourseID, c.CourseName, c.Credits,
                   c.DepartmentID, d.DepartmentName
            FROM Course c
            LEFT JOIN Department d ON c.DepartmentID = d.DepartmentID
        `;
        const [courses] = await db.query(query);
        res.json({ success: true, data: courses });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get course by ID with department name
exports.getCourseById = async (req, res) => {
    try {
        const query = `
            SELECT c.CourseID, c.CourseName, c.Credits,
                   c.DepartmentID, d.DepartmentName
            FROM Course c
            LEFT JOIN Department d ON c.DepartmentID = d.DepartmentID
            WHERE c.CourseID = ?
        `;
        const [courses] = await db.query(query, [req.params.id]);
        
        if (courses.length === 0) {
            return res.status(404).json({ success: false, error: 'Course not found' });
        }
        
        res.json({ success: true, data: courses[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Create course
exports.createCourse = async (req, res) => {
    try {
        const { CourseName, Credits, DepartmentID } = req.body;
        
        if (!CourseName || !Credits) {
            return res.status(400).json({ success: false, error: 'CourseName and Credits are required' });
        }
        
        if (Credits < 1) {
            return res.status(400).json({ success: false, error: 'Credits must be at least 1' });
        }
        
        const query = 'INSERT INTO Course (CourseName, Credits, DepartmentID) VALUES (?, ?, ?)';
        const [result] = await db.query(query, [CourseName, Credits, DepartmentID || null]);
        
        res.status(201).json({ 
            success: true, 
            message: 'Course created successfully',
            data: { CourseID: result.insertId, CourseName, Credits, DepartmentID }
        });
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ success: false, error: 'Invalid DepartmentID' });
        }
        res.status(500).json({ success: false, error: error.message });
    }
};

// Update course
exports.updateCourse = async (req, res) => {
    try {
        const { CourseName, Credits, DepartmentID } = req.body;
        
        if (!CourseName || !Credits) {
            return res.status(400).json({ success: false, error: 'CourseName and Credits are required' });
        }
        
        if (Credits < 1) {
            return res.status(400).json({ success: false, error: 'Credits must be at least 1' });
        }
        
        const query = 'UPDATE Course SET CourseName = ?, Credits = ?, DepartmentID = ? WHERE CourseID = ?';
        const [result] = await db.query(query, [CourseName, Credits, DepartmentID || null, req.params.id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, error: 'Course not found' });
        }
        
        res.json({ 
            success: true, 
            message: 'Course updated successfully',
            data: { CourseID: req.params.id, CourseName, Credits, DepartmentID }
        });
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ success: false, error: 'Invalid DepartmentID' });
        }
        res.status(500).json({ success: false, error: error.message });
    }
};

// Delete course
exports.deleteCourse = async (req, res) => {
    try {
        // Check if course has scheduled classes
        const [scheduleCheck] = await db.query('SELECT COUNT(*) as count FROM ClassSchedule WHERE CourseID = ?', [req.params.id]);
        
        const query = 'DELETE FROM Course WHERE CourseID = ?';
        const [result] = await db.query(query, [req.params.id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, error: 'Course not found' });
        }
        
        let message = 'Course deleted successfully';
        if (scheduleCheck[0].count > 0) {
            message += `. ${scheduleCheck[0].count} associated class schedule(s) were also deleted.`;
        }
        
        res.json({ 
            success: true, 
            message
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};