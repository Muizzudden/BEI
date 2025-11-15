document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('login-form');
  const loginBtn = document.querySelector('.btn-login');
  const errorDiv = document.getElementById('error-message');

  // Check if user is already logged in
  const token = localStorage.getItem('bei_token');
  const user = localStorage.getItem('bei_user');
  
  if (token && user) {
    try {
      const userData = JSON.parse(user);
      // Redirect based on user type
      if (userData.user_type === 'resident') {
        window.location.href = 'resident.html';
      } else if (userData.user_type === 'plaza') {
        window.location.href = 'plaza.html';
      } else if (userData.user_type === 'security') {
        window.location.href = 'security.html';
      }
    } catch (error) {
      console.error('Error parsing user data:', error);
      localStorage.removeItem('bei_token');
      localStorage.removeItem('bei_user');
    }
  }

  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    errorDiv.textContent = '';
    loginBtn.disabled = true;
    loginBtn.textContent = 'Logging in...';
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        errorDiv.textContent = data.message || 'Login failed.';
        loginBtn.disabled = false;
        loginBtn.textContent = 'Login';
        return;
      }
      
      // Save JWT and user info
      localStorage.setItem('bei_token', data.token);
      localStorage.setItem('bei_user', JSON.stringify(data.user));
      
      // Redirect based on user_type
      if (data.user.user_type === 'resident') {
        window.location.href = 'resident.html';
      } else if (data.user.user_type === 'plaza') {
        window.location.href = 'plaza.html';
      } else if (data.user.user_type === 'security') {
        window.location.href = 'security.html';
      } else {
        errorDiv.textContent = 'Unknown user type.';
      }
    } catch (err) {
      errorDiv.textContent = 'Network error. Please check if the backend is running.';
      console.error('Login error:', err);
    }
    
    loginBtn.disabled = false;
    loginBtn.textContent = 'Login';
  });
}); 