document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('register-form');
  const registerBtn = document.querySelector('.btn-register');
  const errorDiv = document.getElementById('error-message');
  const userTypeSelect = document.getElementById('user-type');
  const extraFields = document.getElementById('extra-fields');
  const extraInput = document.getElementById('extra-input');

  // Show extra fields based on user type
  userTypeSelect.addEventListener('change', function() {
    if (this.value === 'resident') {
      extraFields.style.display = 'block';
      extraInput.placeholder = 'House Number (e.g. A01)';
      extraInput.required = true;
    } else if (this.value === 'plaza') {
      extraFields.style.display = 'block';
      extraInput.placeholder = 'Plaza Name';
      extraInput.required = true;
    } else {
      extraFields.style.display = 'none';
      extraInput.required = false;
    }
  });

  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    errorDiv.textContent = '';
    registerBtn.disabled = true;
    registerBtn.textContent = 'Registering...';
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const user_type = userTypeSelect.value;
    let house_number = null, plaza_name = null;
    
    if (user_type === 'resident') {
      house_number = extraInput.value || null;
    } else if (user_type === 'plaza') {
      plaza_name = extraInput.value || null;
    }
    
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, user_type, house_number, plaza_name })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        errorDiv.textContent = data.message || 'Registration failed.';
        registerBtn.disabled = false;
        registerBtn.textContent = 'Register';
        return;
      }
      
      // Auto-login after registration
      const loginRes = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const loginData = await loginRes.json();
      
      if (!loginRes.ok) {
        errorDiv.textContent = 'Registered, but login failed.';
        registerBtn.disabled = false;
        registerBtn.textContent = 'Register';
        return;
      }
      
      localStorage.setItem('bei_token', loginData.token);
      localStorage.setItem('bei_user', JSON.stringify(loginData.user));
      
      if (loginData.user.user_type === 'resident') {
        window.location.href = 'resident.html';
      } else if (loginData.user.user_type === 'plaza') {
        window.location.href = 'plaza.html';
      } else if (loginData.user.user_type === 'security') {
        window.location.href = 'security.html';
      } else {
        errorDiv.textContent = 'Unknown user type.';
      }
    } catch (err) {
      errorDiv.textContent = 'Network error. Please check if the backend is running.';
      console.error('Registration error:', err);
    }
    
    registerBtn.disabled = false;
    registerBtn.textContent = 'Register';
  });
}); 