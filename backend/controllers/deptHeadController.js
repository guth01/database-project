const db = require('../config/db');

// Get all department heads with details
exports.getAllDeptHeads = async (req, res) => {
    try {
        const query = `
            SELECT h.HOD_ID, f.Name AS FacultyName, f.Email, f.Phone,
                   h.DepartmentID, d.DepartmentName
            FROM DeptHead h
            LEFT JOIN Faculty f ON h.HOD_ID = f.FacultyID
            LEFT JOIN Department d ON h.DepartmentID = d.DepartmentID
        `;
        const [deptHeads] = await db.query(query);
        res.json({ success: true, data: deptHeads });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get department head by HOD_ID
exports.getDeptHeadById = async (req, res) => {
    try {
        const query = `
            SELECT h.HOD_ID, f.Name AS FacultyName, f.Email, f.Phone,
                   h.DepartmentID, d.DepartmentName
            FROM DeptHead h
            LEFT JOIN Faculty f ON h.HOD_ID = f.FacultyID
            LEFT JOIN Department d ON h.DepartmentID = d.DepartmentID
            WHERE h.HOD_ID = ?
        `;
        const [deptHeads] = await db.query(query, [req.params.hodId]);
        
        if (deptHeads.length === 0) {
            return res.status(404).json({ success: false, error: 'Department Head not found' });
        }
        
        res.json({ success: true, data: deptHeads[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Create department head assignment
exports.createDeptHead = async (req, res) => {
    try {
        const { HOD_ID, DepartmentID } = req.body;
        
        if (!HOD_ID || !DepartmentID) {
            return res.status(400).json({ success: false, error: 'HOD_ID and DepartmentID are required' });
        }
        
        // Check if faculty exists
        const [facultyCheck] = await db.query('SELECT * FROM Faculty WHERE FacultyID = ?', [HOD_ID]);
        if (facultyCheck.length === 0) {
            return res.status(400).json({ success: false, error: 'Faculty ID does not exist' });
        }
        
        // Check if faculty is already HOD of another department
        const [hodCheck] = await db.query('SELECT * FROM DeptHead WHERE HOD_ID = ?', [HOD_ID]);
        if (hodCheck.length > 0) {
            return res.status(400).json({ success: false, error: 'This faculty is already HOD of another department' });
        }
        
        const query = 'INSERT INTO DeptHead (HOD_ID, DepartmentID) VALUES (?, ?)';
        const [result] = await db.query(query, [HOD_ID, DepartmentID]);
        
        res.status(201).json({ 
            success: true, 
            message: 'Department Head assigned successfully',
            data: { HOD_ID, DepartmentID }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, error: 'Department already has a HOD or this faculty is already a HOD' });
        }
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ success: false, error: 'Invalid HOD_ID or DepartmentID' });
        }
        res.status(500).json({ success: false, error: error.message });
    }
};

// Update department head assignment
exports.updateDeptHead = async (req, res) => {
    try {
        const { DepartmentID } = req.body;
        
        if (!DepartmentID) {
            return res.status(400).json({ success: false, error: 'DepartmentID is required' });
        }
        
        const query = 'UPDATE DeptHead SET DepartmentID = ? WHERE HOD_ID = ?';
        const [result] = await db.query(query, [DepartmentID, req.params.hodId]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, error: 'Department Head not found' });
        }
        
        res.json({ 
            success: true, 
            message: 'Department Head updated successfully',
            data: { HOD_ID: req.params.hodId, DepartmentID }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, error: 'Department already has a HOD' });
        }
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ success: false, error: 'Invalid DepartmentID' });
        }
        res.status(500).json({ success: false, error: error.message });
    }
};

// Delete department head assignment
exports.deleteDeptHead = async (req, res) => {
    try {
        const query = 'DELETE FROM DeptHead WHERE HOD_ID = ?';
        const [result] = await db.query(query, [req.params.hodId]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, error: 'Department Head not found' });
        }
        
        res.json({ 
            success: true, 
            message: 'Department Head assignment removed successfully'
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};