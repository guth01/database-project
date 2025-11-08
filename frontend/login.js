// Fixed admin credentials
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

// Check if already logged in
document.addEventListener('DOMContentLoaded', () => {
    if (sessionStorage.getItem('adminLoggedIn') === 'true') {
        window.location.href = 'index.html';
    }
    
    // Focus on username field
    document.getElementById('username').focus();
});

// Handle login form submission
function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    
    // Validate credentials
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        // Set session flag
        sessionStorage.setItem('adminLoggedIn', 'true');
        sessionStorage.setItem('adminUsername', username);
        
        // Show success and redirect
        showSuccess();
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 800);
    } else {
        // Show error message
        showError('Invalid username or password. Please try again.');
        
        // Clear password field
        document.getElementById('password').value = '';
        document.getElementById('password').focus();
    }
}

// Show error message
function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
    
    // Shake the login box
    document.querySelector('.login-box').style.animation = 'none';
    setTimeout(() => {
        document.querySelector('.login-box').style.animation = '';
    }, 10);
}

// Show success feedback
function showSuccess() {
    const btn = document.querySelector('.btn-login');
    btn.textContent = '✓ Login Successful!';
    btn.style.background = '#28a745';
}

// Handle Enter key on password field
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('password').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleLogin(e);
        }
    });
});
