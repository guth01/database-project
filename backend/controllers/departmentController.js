const db = require('../config/db');

// Get all departments with HOD details
exports.getAllDepartments = async (req, res) => {
    try {
        const query = `
            SELECT d.DepartmentID, d.DepartmentName,
                   h.HOD_ID, f.Name AS HODName, f.Email AS HODEmail
            FROM Department d
            LEFT JOIN DeptHead h ON d.DepartmentID = h.DepartmentID
            LEFT JOIN Faculty f ON h.HOD_ID = f.FacultyID
        `;
        const [departments] = await db.query(query);
        res.json({ success: true, data: departments });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get department by ID with HOD details
exports.getDepartmentById = async (req, res) => {
    try {
        const query = `
            SELECT d.DepartmentID, d.DepartmentName,
                   h.HOD_ID, f.Name AS HODName, f.Email AS HODEmail
            FROM Department d
            LEFT JOIN DeptHead h ON d.DepartmentID = h.DepartmentID
            LEFT JOIN Faculty f ON h.HOD_ID = f.FacultyID
            WHERE d.DepartmentID = ?
        `;
        const [departments] = await db.query(query, [req.params.id]);
        
        if (departments.length === 0) {
            return res.status(404).json({ success: false, error: 'Department not found' });
        }
        
        res.json({ success: true, data: departments[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Create department
exports.createDepartment = async (req, res) => {
    try {
        const { DepartmentName } = req.body;
        
        if (!DepartmentName) {
            return res.status(400).json({ success: false, error: 'DepartmentName is required' });
        }
        
        const query = 'INSERT INTO Department (DepartmentName) VALUES (?)';
        const [result] = await db.query(query, [DepartmentName]);
        
        res.status(201).json({ 
            success: true, 
            message: 'Department created successfully',
            data: { DepartmentID: result.insertId, DepartmentName }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, error: 'Department name already exists' });
        }
        res.status(500).json({ success: false, error: error.message });
    }
};

// Update department
exports.updateDepartment = async (req, res) => {
    try {
        const { DepartmentName } = req.body;
        
        if (!DepartmentName) {
            return res.status(400).json({ success: false, error: 'DepartmentName is required' });
        }
        
        const query = 'UPDATE Department SET DepartmentName = ? WHERE DepartmentID = ?';
        const [result] = await db.query(query, [DepartmentName, req.params.id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, error: 'Department not found' });
        }
        
        res.json({ 
            success: true, 
            message: 'Department updated successfully',
            data: { DepartmentID: req.params.id, DepartmentName }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, error: 'Department name already exists' });
        }
        res.status(500).json({ success: false, error: error.message });
    }
};

// Delete department
exports.deleteDepartment = async (req, res) => {
    try {
        const query = 'DELETE FROM Department WHERE DepartmentID = ?';
        const [result] = await db.query(query, [req.params.id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, error: 'Department not found' });
        }
        
        res.json({ 
            success: true, 
            message: 'Department deleted successfully'
        });
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(400).json({ 
                success: false, 
                error: 'Cannot delete department. Faculty or courses are still assigned to it.'
            });
        }
        res.status(500).json({ success: false, error: error.message });
    }
};