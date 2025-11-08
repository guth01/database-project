const db = require('../config/db');

// Get all faculty with department name
exports.getAllFaculty = async (req, res) => {
    try {
        const query = `
            SELECT f.FacultyID, f.Name, f.Email, f.Phone,
                   f.DepartmentID, d.DepartmentName
            FROM Faculty f
            LEFT JOIN Department d ON f.DepartmentID = d.DepartmentID
        `;
        const [faculty] = await db.query(query);
        res.json({ success: true, data: faculty });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get faculty by ID with department name
exports.getFacultyById = async (req, res) => {
    try {
        const query = `
            SELECT f.FacultyID, f.Name, f.Email, f.Phone,
                   f.DepartmentID, d.DepartmentName
            FROM Faculty f
            LEFT JOIN Department d ON f.DepartmentID = d.DepartmentID
            WHERE f.FacultyID = ?
        `;
        const [faculty] = await db.query(query, [req.params.id]);
        
        if (faculty.length === 0) {
            return res.status(404).json({ success: false, error: 'Faculty not found' });
        }
        
        res.json({ success: true, data: faculty[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Create faculty
exports.createFaculty = async (req, res) => {
    try {
        const { Name, Email, Phone, DepartmentID } = req.body;
        
        if (!Name || !Email) {
            return res.status(400).json({ success: false, error: 'Name and Email are required' });
        }
        
        const query = 'INSERT INTO Faculty (Name, Email, Phone, DepartmentID) VALUES (?, ?, ?, ?)';
        const [result] = await db.query(query, [Name, Email, Phone, DepartmentID || null]);
        
        res.status(201).json({ 
            success: true, 
            message: 'Faculty created successfully',
            data: { FacultyID: result.insertId, Name, Email, Phone, DepartmentID }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, error: 'Email already exists' });
        }
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ success: false, error: 'Invalid DepartmentID' });
        }
        res.status(500).json({ success: false, error: error.message });
    }
};

// Update faculty
exports.updateFaculty = async (req, res) => {
    try {
        const { Name, Email, Phone, DepartmentID } = req.body;
        
        if (!Name || !Email) {
            return res.status(400).json({ success: false, error: 'Name and Email are required' });
        }
        
        const query = 'UPDATE Faculty SET Name = ?, Email = ?, Phone = ?, DepartmentID = ? WHERE FacultyID = ?';
        const [result] = await db.query(query, [Name, Email, Phone, DepartmentID || null, req.params.id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, error: 'Faculty not found' });
        }
        
        res.json({ 
            success: true, 
            message: 'Faculty updated successfully',
            data: { FacultyID: req.params.id, Name, Email, Phone, DepartmentID }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, error: 'Email already exists' });
        }
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ success: false, error: 'Invalid DepartmentID' });
        }
        res.status(500).json({ success: false, error: error.message });
    }
};

// Delete faculty
exports.deleteFaculty = async (req, res) => {
    try {
        // Check if faculty is HOD
        const [hodCheck] = await db.query('SELECT * FROM DeptHead WHERE HOD_ID = ?', [req.params.id]);
        
        // Check if faculty has scheduled classes
        const [scheduleCheck] = await db.query('SELECT * FROM ClassSchedule WHERE FacultyID = ?', [req.params.id]);
        
        let warnings = [];
        if (hodCheck.length > 0) {
            warnings.push('This faculty is a Department Head. The HOD assignment will be removed.');
        }
        if (scheduleCheck.length > 0) {
            warnings.push(`This faculty has ${scheduleCheck.length} scheduled class(es). Faculty will be unassigned from schedules.`);
        }
        
        const query = 'DELETE FROM Faculty WHERE FacultyID = ?';
        const [result] = await db.query(query, [req.params.id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, error: 'Faculty not found' });
        }
        
        res.json({ 
            success: true, 
            message: 'Faculty deleted successfully',
            warnings: warnings.length > 0 ? warnings : undefined
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};