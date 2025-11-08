// API Base URL
const API_BASE_URL = 'http://localhost:3000/api';

// Global state
let departments = [];
let faculty = [];
let courses = [];
let deptHeads = [];
let schedules = [];

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    if (sessionStorage.getItem('adminLoggedIn') !== 'true') {
        window.location.href = 'login.html';
        return;
    }
    
    // Display admin name
    const adminName = sessionStorage.getItem('adminUsername') || 'Admin';
    document.getElementById('adminName').textContent = adminName;
    
    initializeTabs();
    loadAllData();
});

// Logout function
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.removeItem('adminLoggedIn');
        sessionStorage.removeItem('adminUsername');
        window.location.href = 'login.html';
    }
}

// Tab Management
function initializeTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabName = button.getAttribute('data-tab');
            switchTab(tabName);
        });
    });
}

function switchTab(tabName) {
    // Update active tab button
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Update active tab content
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.getElementById(tabName).classList.add('active');

    // Hide all forms when switching tabs
    hideAllForms();
    hideMessage();
}

function hideAllForms() {
    document.querySelectorAll('.form-container').forEach(form => form.classList.add('hidden'));
}

// Message Management
function showMessage(message, type = 'success') {
    const messageBox = document.getElementById('messageBox');
    messageBox.textContent = message;
    messageBox.className = `message-box ${type}`;
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        hideMessage();
    }, 5000);
}

function hideMessage() {
    document.getElementById('messageBox').classList.add('hidden');
}

// Load All Data
async function loadAllData() {
    await loadDepartments();
    await loadFaculty();
    await loadCourses();
    await loadDeptHeads();
    await loadSchedules();
}

// ==================== DEPARTMENTS ====================

async function loadDepartments() {
    try {
        const response = await fetch(`${API_BASE_URL}/departments`);
        const data = await response.json();
        
        if (data.success) {
            departments = data.data;
            renderDepartments();
            populateDepartmentDropdowns();
        }
    } catch (error) {
        console.error('Error loading departments:', error);
        showMessage('Failed to load departments: ' + error.message, 'error');
    }
}

function renderDepartments() {
    const tbody = document.getElementById('departmentTableBody');
    
    if (departments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="no-data">No departments found. Add one to get started!</td></tr>';
        return;
    }

    tbody.innerHTML = departments.map(dept => `
        <tr>
            <td>${dept.DepartmentID}</td>
            <td><strong>${dept.DepartmentName}</strong></td>
            <td>${dept.HODName || '<span class="text-muted">Not assigned</span>'}</td>
            <td>${dept.HODEmail || '<span class="text-muted">-</span>'}</td>
            <td class="actions">
                <button class="btn btn-edit" onclick="editDepartment(${dept.DepartmentID})">Edit</button>
                <button class="btn btn-delete" onclick="deleteDepartment(${dept.DepartmentID})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function showDepartmentForm() {
    document.getElementById('departmentForm').classList.remove('hidden');
    document.getElementById('departmentFormTitle').textContent = 'Add New Department';
    document.getElementById('deptForm').reset();
    document.getElementById('deptId').value = '';
}

function hideDepartmentForm() {
    document.getElementById('departmentForm').classList.add('hidden');
}

function editDepartment(id) {
    const dept = departments.find(d => d.DepartmentID === id);
    if (!dept) return;

    document.getElementById('departmentFormTitle').textContent = 'Edit Department';
    document.getElementById('deptId').value = dept.DepartmentID;
    document.getElementById('deptName').value = dept.DepartmentName;
    document.getElementById('departmentForm').classList.remove('hidden');
    
    // Scroll to form
    document.getElementById('departmentForm').scrollIntoView({ behavior: 'smooth' });
}

async function saveDepartment(event) {
    event.preventDefault();
    
    const id = document.getElementById('deptId').value;
    const name = document.getElementById('deptName').value.trim();
    
    const isEdit = !!id;
    const url = isEdit 
        ? `${API_BASE_URL}/departments/${id}` 
        : `${API_BASE_URL}/departments`;
    
    try {
        const response = await fetch(url, {
            method: isEdit ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ DepartmentName: name })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(data.message, 'success');
            hideDepartmentForm();
            await loadDepartments();
        } else {
            showMessage(`Error: ${data.error}`, 'error');
        }
    } catch (error) {
        showMessage(`Failed to save department: ${error.message}`, 'error');
    }
}

async function deleteDepartment(id) {
    const dept = departments.find(d => d.DepartmentID === id);
    if (!confirm(`Are you sure you want to delete "${dept.DepartmentName}"?\n\nNote: This will fail if there are faculty or courses assigned to this department.`)) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/departments/${id}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(data.message, 'success');
            await loadDepartments();
        } else {
            showMessage(`Error: ${data.error}`, 'error');
        }
    } catch (error) {
        showMessage(`Failed to delete department: ${error.message}`, 'error');
    }
}

function populateDepartmentDropdowns() {
    const dropdowns = ['facultyDept', 'courseDept', 'hodDepartment'];
    
    dropdowns.forEach(dropdownId => {
        const select = document.getElementById(dropdownId);
        if (select) {
            const currentValue = select.value;
            select.innerHTML = '<option value="">-- Select Department --</option>' +
                departments.map(dept => 
                    `<option value="${dept.DepartmentID}">${dept.DepartmentName}</option>`
                ).join('');
            select.value = currentValue;
        }
    });
}

// ==================== FACULTY ====================

async function loadFaculty() {
    try {
        const response = await fetch(`${API_BASE_URL}/faculty`);
        const data = await response.json();
        
        if (data.success) {
            faculty = data.data;
            renderFaculty();
            populateFacultyDropdowns();
        }
    } catch (error) {
        console.error('Error loading faculty:', error);
        showMessage('Failed to load faculty: ' + error.message, 'error');
    }
}

function renderFaculty() {
    const tbody = document.getElementById('facultyTableBody');
    
    if (faculty.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="no-data">No faculty found. Add one to get started!</td></tr>';
        return;
    }

    tbody.innerHTML = faculty.map(fac => `
        <tr>
            <td>${fac.FacultyID}</td>
            <td><strong>${fac.Name}</strong></td>
            <td>${fac.Email}</td>
            <td>${fac.Phone || '<span class="text-muted">-</span>'}</td>
            <td>${fac.DepartmentName || '<span class="text-muted">Not assigned</span>'}</td>
            <td class="actions">
                <button class="btn btn-edit" onclick="editFaculty(${fac.FacultyID})">Edit</button>
                <button class="btn btn-delete" onclick="deleteFaculty(${fac.FacultyID})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function showFacultyForm() {
    populateDepartmentDropdowns();
    document.getElementById('facultyForm').classList.remove('hidden');
    document.getElementById('facultyFormTitle').textContent = 'Add New Faculty';
    document.getElementById('facForm').reset();
    document.getElementById('facultyId').value = '';
}

function hideFacultyForm() {
    document.getElementById('facultyForm').classList.add('hidden');
}

function editFaculty(id) {
    const fac = faculty.find(f => f.FacultyID === id);
    if (!fac) return;

    populateDepartmentDropdowns();
    document.getElementById('facultyFormTitle').textContent = 'Edit Faculty';
    document.getElementById('facultyId').value = fac.FacultyID;
    document.getElementById('facultyName').value = fac.Name;
    document.getElementById('facultyEmail').value = fac.Email;
    document.getElementById('facultyPhone').value = fac.Phone || '';
    document.getElementById('facultyDept').value = fac.DepartmentID || '';
    document.getElementById('facultyForm').classList.remove('hidden');
    
    document.getElementById('facultyForm').scrollIntoView({ behavior: 'smooth' });
}

async function saveFaculty(event) {
    event.preventDefault();
    
    const id = document.getElementById('facultyId').value;
    const name = document.getElementById('facultyName').value.trim();
    const email = document.getElementById('facultyEmail').value.trim();
    const phone = document.getElementById('facultyPhone').value.trim();
    const deptId = document.getElementById('facultyDept').value;
    
    const isEdit = !!id;
    const url = isEdit 
        ? `${API_BASE_URL}/faculty/${id}` 
        : `${API_BASE_URL}/faculty`;
    
    try {
        const response = await fetch(url, {
            method: isEdit ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                Name: name,
                Email: email,
                Phone: phone || null,
                DepartmentID: deptId || null
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(data.message, 'success');
            hideFacultyForm();
            await loadFaculty();
            await loadDeptHeads(); // Update HOD list
        } else {
            showMessage(`Error: ${data.error}`, 'error');
        }
    } catch (error) {
        showMessage(`Failed to save faculty: ${error.message}`, 'error');
    }
}

async function deleteFaculty(id) {
    const fac = faculty.find(f => f.FacultyID === id);
    if (!confirm(`Are you sure you want to delete "${fac.Name}"?\n\nNote: This will remove HOD assignments and unassign from class schedules.`)) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/faculty/${id}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            let message = data.message;
            if (data.warnings && data.warnings.length > 0) {
                message += '\n\nWarnings:\n' + data.warnings.join('\n');
            }
            showMessage(message, data.warnings ? 'warning' : 'success');
            await loadFaculty();
            await loadDeptHeads(); // Update HOD list
            await loadSchedules(); // Update schedules
        } else {
            showMessage(`Error: ${data.error}`, 'error');
        }
    } catch (error) {
        showMessage(`Failed to delete faculty: ${error.message}`, 'error');
    }
}

function populateFacultyDropdowns() {
    const dropdowns = ['hodFaculty', 'scheduleFaculty'];
    
    dropdowns.forEach(dropdownId => {
        const select = document.getElementById(dropdownId);
        if (select) {
            const currentValue = select.value;
            const baseOptions = dropdownId === 'scheduleFaculty' 
                ? '<option value="">-- Select Faculty --</option>'
                : '<option value="">-- Select Faculty --</option>';
            
            select.innerHTML = baseOptions +
                faculty.map(fac => 
                    `<option value="${fac.FacultyID}">${fac.Name} (${fac.Email})</option>`
                ).join('');
            select.value = currentValue;
        }
    });
}

// ==================== COURSES ====================

async function loadCourses() {
    try {
        const response = await fetch(`${API_BASE_URL}/courses`);
        const data = await response.json();
        
        if (data.success) {
            courses = data.data;
            renderCourses();
            populateCourseDropdowns();
        }
    } catch (error) {
        console.error('Error loading courses:', error);
        showMessage('Failed to load courses: ' + error.message, 'error');
    }
}

function renderCourses() {
    const tbody = document.getElementById('courseTableBody');
    
    if (courses.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="no-data">No courses found. Add one to get started!</td></tr>';
        return;
    }

    tbody.innerHTML = courses.map(course => `
        <tr>
            <td>${course.CourseID}</td>
            <td><strong>${course.CourseName}</strong></td>
            <td>${course.Credits}</td>
            <td>${course.DepartmentName || '<span class="text-muted">Not assigned</span>'}</td>
            <td class="actions">
                <button class="btn btn-edit" onclick="editCourse(${course.CourseID})">Edit</button>
                <button class="btn btn-delete" onclick="deleteCourse(${course.CourseID})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function showCourseForm() {
    populateDepartmentDropdowns();
    document.getElementById('courseForm').classList.remove('hidden');
    document.getElementById('courseFormTitle').textContent = 'Add New Course';
    document.getElementById('crsForm').reset();
    document.getElementById('courseId').value = '';
}

function hideCourseForm() {
    document.getElementById('courseForm').classList.add('hidden');
}

function editCourse(id) {
    const course = courses.find(c => c.CourseID === id);
    if (!course) return;

    populateDepartmentDropdowns();
    document.getElementById('courseFormTitle').textContent = 'Edit Course';
    document.getElementById('courseId').value = course.CourseID;
    document.getElementById('courseName').value = course.CourseName;
    document.getElementById('courseCredits').value = course.Credits;
    document.getElementById('courseDept').value = course.DepartmentID || '';
    document.getElementById('courseForm').classList.remove('hidden');
    
    document.getElementById('courseForm').scrollIntoView({ behavior: 'smooth' });
}

async function saveCourse(event) {
    event.preventDefault();
    
    const id = document.getElementById('courseId').value;
    const name = document.getElementById('courseName').value.trim();
    const credits = parseInt(document.getElementById('courseCredits').value);
    const deptId = document.getElementById('courseDept').value;
    
    if (credits < 1) {
        showMessage('Credits must be at least 1', 'error');
        return;
    }
    
    const isEdit = !!id;
    const url = isEdit 
        ? `${API_BASE_URL}/courses/${id}` 
        : `${API_BASE_URL}/courses`;
    
    try {
        const response = await fetch(url, {
            method: isEdit ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                CourseName: name,
                Credits: credits,
                DepartmentID: deptId || null
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(data.message, 'success');
            hideCourseForm();
            await loadCourses();
        } else {
            showMessage(`Error: ${data.error}`, 'error');
        }
    } catch (error) {
        showMessage(`Failed to save course: ${error.message}`, 'error');
    }
}

async function deleteCourse(id) {
    const course = courses.find(c => c.CourseID === id);
    if (!confirm(`Are you sure you want to delete "${course.CourseName}"?\n\nNote: This will also delete all associated class schedules (CASCADE).`)) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/courses/${id}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(data.message, 'success');
            await loadCourses();
            await loadSchedules(); // Update schedules
        } else {
            showMessage(`Error: ${data.error}`, 'error');
        }
    } catch (error) {
        showMessage(`Failed to delete course: ${error.message}`, 'error');
    }
}

function populateCourseDropdowns() {
    const select = document.getElementById('scheduleCourse');
    if (select) {
        const currentValue = select.value;
        select.innerHTML = '<option value="">-- Select Course --</option>' +
            courses.map(course => 
                `<option value="${course.CourseID}">${course.CourseName} (${course.Credits} credits)</option>`
            ).join('');
        select.value = currentValue;
    }
}

// ==================== DEPARTMENT HEADS ====================

async function loadDeptHeads() {
    try {
        const response = await fetch(`${API_BASE_URL}/deptheads`);
        const data = await response.json();
        
        if (data.success) {
            deptHeads = data.data;
            renderDeptHeads();
        }
    } catch (error) {
        console.error('Error loading department heads:', error);
        showMessage('Failed to load department heads: ' + error.message, 'error');
    }
}

function renderDeptHeads() {
    const tbody = document.getElementById('deptHeadTableBody');
    
    if (deptHeads.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="no-data">No department heads assigned. Assign one to get started!</td></tr>';
        return;
    }

    tbody.innerHTML = deptHeads.map(hod => `
        <tr>
            <td>${hod.HOD_ID}</td>
            <td><strong>${hod.FacultyName}</strong></td>
            <td>${hod.Email}</td>
            <td>${hod.DepartmentName}</td>
            <td class="actions">
                <button class="btn btn-edit" onclick="editDeptHead(${hod.HOD_ID})">Edit</button>
                <button class="btn btn-delete" onclick="deleteDeptHead(${hod.HOD_ID})">Remove</button>
            </td>
        </tr>
    `).join('');
}

function showDeptHeadForm() {
    populateDepartmentDropdowns();
    populateFacultyDropdowns();
    document.getElementById('deptHeadForm').classList.remove('hidden');
    document.getElementById('deptHeadFormTitle').textContent = 'Assign Department Head';
    document.getElementById('hodForm').reset();
    document.getElementById('originalHodId').value = '';
}

function hideDeptHeadForm() {
    document.getElementById('deptHeadForm').classList.add('hidden');
}

function editDeptHead(hodId) {
    const hod = deptHeads.find(h => h.HOD_ID === hodId);
    if (!hod) return;

    populateDepartmentDropdowns();
    populateFacultyDropdowns();
    document.getElementById('deptHeadFormTitle').textContent = 'Edit Department Head Assignment';
    document.getElementById('originalHodId').value = hod.HOD_ID;
    document.getElementById('hodFaculty').value = hod.HOD_ID;
    document.getElementById('hodDepartment').value = hod.DepartmentID;
    document.getElementById('deptHeadForm').classList.remove('hidden');
    
    document.getElementById('deptHeadForm').scrollIntoView({ behavior: 'smooth' });
}

async function saveDeptHead(event) {
    event.preventDefault();
    
    const originalHodId = document.getElementById('originalHodId').value;
    const hodId = document.getElementById('hodFaculty').value;
    const deptId = document.getElementById('hodDepartment').value;
    
    const isEdit = !!originalHodId;
    
    if (isEdit) {
        // Update existing HOD assignment
        try {
            const response = await fetch(`${API_BASE_URL}/deptheads/${originalHodId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ DepartmentID: deptId })
            });
            
            const data = await response.json();
            
            if (data.success) {
                showMessage(data.message, 'success');
                hideDeptHeadForm();
                await loadDeptHeads();
                await loadDepartments(); // Update departments to show new HOD
            } else {
                showMessage(`Error: ${data.error}`, 'error');
            }
        } catch (error) {
            showMessage(`Failed to update department head: ${error.message}`, 'error');
        }
    } else {
        // Create new HOD assignment
        try {
            const response = await fetch(`${API_BASE_URL}/deptheads`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    HOD_ID: hodId,
                    DepartmentID: deptId
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                showMessage(data.message, 'success');
                hideDeptHeadForm();
                await loadDeptHeads();
                await loadDepartments(); // Update departments to show new HOD
            } else {
                showMessage(`Error: ${data.error}`, 'error');
            }
        } catch (error) {
            showMessage(`Failed to assign department head: ${error.message}`, 'error');
        }
    }
}

async function deleteDeptHead(hodId) {
    const hod = deptHeads.find(h => h.HOD_ID === hodId);
    if (!confirm(`Are you sure you want to remove "${hod.FacultyName}" as HOD of ${hod.DepartmentName}?`)) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/deptheads/${hodId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(data.message, 'success');
            await loadDeptHeads();
            await loadDepartments(); // Update departments to clear HOD
        } else {
            showMessage(`Error: ${data.error}`, 'error');
        }
    } catch (error) {
        showMessage(`Failed to remove department head: ${error.message}`, 'error');
    }
}

// ==================== CLASS SCHEDULES ====================

async function loadSchedules() {
    try {
        const response = await fetch(`${API_BASE_URL}/schedules`);
        const data = await response.json();
        
        if (data.success) {
            schedules = data.data;
            renderSchedules();
        }
    } catch (error) {
        console.error('Error loading schedules:', error);
        showMessage('Failed to load schedules: ' + error.message, 'error');
    }
}

function renderSchedules() {
    const tbody = document.getElementById('scheduleTableBody');
    
    if (schedules.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">No class schedules found. Add one to get started!</td></tr>';
        return;
    }

    tbody.innerHTML = schedules.map(schedule => `
        <tr>
            <td>${schedule.ScheduleID}</td>
            <td><strong>${schedule.CourseName}</strong></td>
            <td>${schedule.FacultyName || '<span class="text-muted">Not assigned</span>'}</td>
            <td>${schedule.Day}</td>
            <td>${schedule.TimeSlot}</td>
            <td>${schedule.Room || '<span class="text-muted">-</span>'}</td>
            <td class="actions">
                <button class="btn btn-edit" onclick="editSchedule(${schedule.ScheduleID})">Edit</button>
                <button class="btn btn-delete" onclick="deleteSchedule(${schedule.ScheduleID})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function showScheduleForm() {
    populateCourseDropdowns();
    populateFacultyDropdowns();
    document.getElementById('scheduleForm').classList.remove('hidden');
    document.getElementById('scheduleFormTitle').textContent = 'Add New Schedule';
    document.getElementById('schForm').reset();
    document.getElementById('scheduleId').value = '';
}

function hideScheduleForm() {
    document.getElementById('scheduleForm').classList.add('hidden');
}

function editSchedule(id) {
    const schedule = schedules.find(s => s.ScheduleID === id);
    if (!schedule) return;

    populateCourseDropdowns();
    populateFacultyDropdowns();
    document.getElementById('scheduleFormTitle').textContent = 'Edit Schedule';
    document.getElementById('scheduleId').value = schedule.ScheduleID;
    document.getElementById('scheduleCourse').value = schedule.CourseID;
    document.getElementById('scheduleFaculty').value = schedule.FacultyID || '';
    document.getElementById('scheduleDay').value = schedule.Day;
    document.getElementById('scheduleTime').value = schedule.TimeSlot;
    document.getElementById('scheduleRoom').value = schedule.Room || '';
    document.getElementById('scheduleForm').classList.remove('hidden');
    
    document.getElementById('scheduleForm').scrollIntoView({ behavior: 'smooth' });
}

async function saveSchedule(event) {
    event.preventDefault();
    
    const id = document.getElementById('scheduleId').value;
    const courseId = document.getElementById('scheduleCourse').value;
    const facultyId = document.getElementById('scheduleFaculty').value;
    const day = document.getElementById('scheduleDay').value;
    const timeSlot = document.getElementById('scheduleTime').value.trim();
    const room = document.getElementById('scheduleRoom').value.trim();
    
    const isEdit = !!id;
    const url = isEdit 
        ? `${API_BASE_URL}/schedules/${id}` 
        : `${API_BASE_URL}/schedules`;
    
    try {
        const response = await fetch(url, {
            method: isEdit ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                CourseID: courseId,
                FacultyID: facultyId || null,
                Day: day,
                TimeSlot: timeSlot,
                Room: room || null
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(data.message, 'success');
            hideScheduleForm();
            await loadSchedules();
        } else {
            showMessage(`Error: ${data.error}`, 'error');
        }
    } catch (error) {
        showMessage(`Failed to save schedule: ${error.message}`, 'error');
    }
}

async function deleteSchedule(id) {
    const schedule = schedules.find(s => s.ScheduleID === id);
    if (!confirm(`Are you sure you want to delete this schedule?\n\nCourse: ${schedule.CourseName}\nDay: ${schedule.Day}\nTime: ${schedule.TimeSlot}`)) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/schedules/${id}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage(data.message, 'success');
            await loadSchedules();
        } else {
            showMessage(`Error: ${data.error}`, 'error');
        }
    } catch (error) {
        showMessage(`Failed to delete schedule: ${error.message}`, 'error');
    }
}
