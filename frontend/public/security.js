// Check if user is logged in
function checkAuth() {
  const token = localStorage.getItem('bei_token');
  let user = {};
  
  try {
    const userData = localStorage.getItem('bei_user');
    user = userData ? JSON.parse(userData) : {};
  } catch (error) {
    console.error('Error parsing user data:', error);
    localStorage.removeItem('bei_user');
    window.location.href = 'login.html';
    return;
  }
  
  if (!token || user.user_type !== 'security') {
    window.location.href = 'login.html';
    return;
  }
  
  // Display user info
  document.getElementById('user-name').textContent = user.name || 'Security Admin';
  return { token, user };
}

// Initialize Socket.io connection
let socket;
function initSocket() {
  try {
    socket = io();
    
    socket.on('connect', () => {
      console.log('Connected to server');
    });
    
    socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      alert('Failed to connect to server. Please check if the backend is running.');
    });
    
    socket.on('new_alarm', (alarm) => {
      console.log('New alarm received:', alarm);
      addAlertToList(alarm);
    });
    
    socket.on('chat_message', (message) => {
      console.log('Chat message received:', message);
      // Security can see all chat messages
    });
    
    socket.on('disconnect', () => {
      console.log('Disconnected from server');
    });
  } catch (error) {
    console.error('Socket initialization error:', error);
    alert('Failed to initialize real-time connection.');
  }
}

// Add alert to the list
function addAlertToList(alarm) {
  const alertList = document.getElementById('alert-list');
  const li = document.createElement('li');
  
  const time = new Date(alarm.timestamp).toLocaleTimeString();
  const houseInfo = alarm.house_number === 'Unknown' ? 'No house assigned' : `House ${alarm.house_number}`;
  const residentInfo = alarm.resident_name ? ` - ${alarm.resident_name}` : '';
  
  li.innerHTML = `
    <span class="type ${alarm.type}">${alarm.type.toUpperCase()}</span> - ${houseInfo}${residentInfo} - <span class="time">${time}</span>
    <button class="btn-action" onclick="respondToAlert(${alarm.id})">Respond</button>
  `;
  
  if (alertList.firstChild && alertList.firstChild.textContent === 'No active alerts') {
    alertList.innerHTML = '';
  }
  
  alertList.insertBefore(li, alertList.firstChild);
}

// Respond to alert
function respondToAlert(alarmId) {
  alert(`Responding to alert #${alarmId}...`);
  // Here you would typically update the alarm status in the database
}

// Send security message
function sendSecurityMessage() {
  const input = document.getElementById('message-input');
  const blockSelect = document.getElementById('block-select');
  const message = input.value.trim();
  const selectedBlock = blockSelect.value;
  
  if (message && socket && socket.connected) {
    const { user } = checkAuth();
    const messageData = {
      sender: user.name,
      sender_type: 'security',
      content: message,
      target_block: selectedBlock,
      timestamp: new Date()
    };
    
    socket.emit('security_message', messageData);
    input.value = '';
    alert(`Message sent to ${selectedBlock === 'all' ? 'all blocks' : `Block ${selectedBlock}`}!`);
  } else if (!socket || !socket.connected) {
    alert('Not connected to server. Please refresh the page.');
  }
}

// Broadcast emergency
function broadcastEmergency() {
  const input = document.getElementById('broadcast-input');
  const message = input.value.trim();
  
  if (message && socket && socket.connected) {
    const { user } = checkAuth();
    const emergencyData = {
      sender: user.name,
      sender_type: 'security',
      content: message,
      type: 'emergency',
      timestamp: new Date()
    };
    
    socket.emit('emergency_broadcast', emergencyData);
    input.value = '';
    alert('Emergency message broadcasted to all residents!');
  } else if (!socket || !socket.connected) {
    alert('Not connected to server. Please refresh the page.');
  }
}

// Load users (mock data for now)
function loadUsers() {
  const usersList = document.getElementById('users-list');
  usersList.innerHTML = `
    <li>Resident A01 - John Doe <button class="btn-edit" onclick="editUser('A01')">Edit</button> <button class="btn-remove" onclick="removeUser('A01')">Remove</button></li>
    <li>Resident B12 - Jane Smith <button class="btn-edit" onclick="editUser('B12')">Edit</button> <button class="btn-remove" onclick="removeUser('B12')">Remove</button></li>
    <li>Plaza Shop - Food Store <button class="btn-edit" onclick="editUser('plaza1')">Edit</button> <button class="btn-remove" onclick="removeUser('plaza1')">Remove</button></li>
  `;
}

// Edit user
function editUser(userId) {
  alert(`Editing user ${userId}...`);
  // Here you would typically show a modal with user details
}

// Remove user
function removeUser(userId) {
  if (confirm(`Are you sure you want to remove user ${userId}?`)) {
    alert(`User ${userId} removed.`);
    // Here you would typically make an API call to remove the user
  }
}

// Logout function
function logout() {
  localStorage.removeItem('bei_token');
  localStorage.removeItem('bei_user');
  window.location.href = 'login.html';
}

// Handle Enter key in inputs
document.addEventListener('DOMContentLoaded', function() {
  const messageInput = document.getElementById('message-input');
  const broadcastInput = document.getElementById('broadcast-input');
  const logoutBtn = document.getElementById('logout-btn');
  
  // Check authentication
  checkAuth();
  
  // Initialize socket
  initSocket();
  
  // Load users
  loadUsers();
  
  // Message input enter key
  messageInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      sendSecurityMessage();
    }
  });
  
  // Broadcast input enter key
  broadcastInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      broadcastEmergency();
    }
  });
  
  // Logout button
  logoutBtn.addEventListener('click', logout);
}); 