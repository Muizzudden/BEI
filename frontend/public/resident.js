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
  
  if (!token || user.user_type !== 'resident') {
    window.location.href = 'login.html';
    return;
  }
  
  // Display user info
  document.getElementById('user-name').textContent = user.name || 'Resident';
  
  // Display house number
  const houseNumber = user.house_number || 'Not assigned';
  document.getElementById('user-house').textContent = houseNumber;
  
  // Update chat welcome message
  const chatBox = document.getElementById('chat-box');
  const systemMessage = chatBox.querySelector('.message.system');
  if (systemMessage) {
    systemMessage.textContent = `Welcome to the neighborhood chat! You are from House ${houseNumber}`;
  }
  
  return { token, user };
}

// Initialize Socket.io connection
let socket;
function initSocket() {
  try {
    socket = io();
    
    socket.on('connect', () => {
      console.log('Connected to server');
      // Show connection status
      const chatBox = document.getElementById('chat-box');
      if (chatBox.querySelector('.message.system')) {
        chatBox.querySelector('.message.system').textContent = 'Connected! Welcome to the neighborhood chat!';
      }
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
      addMessageToChat(message);
    });
    
    socket.on('security_update', (update) => {
      console.log('Security update received:', update);
      addSecurityUpdate(update);
    });
    
    socket.on('disconnect', () => {
      console.log('Disconnected from server');
    });
  } catch (error) {
    console.error('Socket initialization error:', error);
    alert('Failed to initialize real-time connection.');
  }
}

// Raise an alarm
async function raiseAlarm(type) {
  const { token } = checkAuth();
  
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
    
    const response = await fetch('/api/alarms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ type }),
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Alarm raised successfully:', data);
      alert(`${type.charAt(0).toUpperCase() + type.slice(1)} alarm raised successfully!`);
    } else {
      const errorData = await response.json();
      console.error('Alarm error:', errorData);
      alert(`Failed to raise alarm: ${errorData.message || 'Unknown error'}`);
    }
  } catch (error) {
    console.error('Error raising alarm:', error);
    if (error.name === 'AbortError') {
      alert('Request timed out. Please try again.');
    } else {
      alert('Error raising alarm. Please check your connection and try again.');
    }
  }
}

// Add alert to the list
function addAlertToList(alarm) {
  const alertList = document.getElementById('alert-list');
  const li = document.createElement('li');
  
  const time = new Date(alarm.timestamp).toLocaleTimeString();
  const houseInfo = alarm.house_number === 'Unknown' ? 'No house assigned' : `House ${alarm.house_number}`;
  const residentInfo = alarm.resident_name ? ` - ${alarm.resident_name}` : '';
  
  li.innerHTML = `<span class="type ${alarm.type}">${alarm.type.toUpperCase()}</span> - ${houseInfo}${residentInfo} - <span class="time">${time}</span>`;
  
  if (alertList.firstChild && alertList.firstChild.textContent === 'No recent alerts') {
    alertList.innerHTML = '';
  }
  
  alertList.insertBefore(li, alertList.firstChild);
}

// Send chat message
function sendMessage() {
  const input = document.getElementById('chat-input');
  const message = input.value.trim();
  
  // Input validation
  if (!message) {
    alert('Please enter a message');
    return;
  }
  
  if (message.length > 500) {
    alert('Message too long. Please keep it under 500 characters.');
    return;
  }
  
  // Rate limiting - prevent spam
  if (sendMessage.lastSent && Date.now() - sendMessage.lastSent < 1000) {
    alert('Please wait a moment before sending another message.');
    return;
  }
  
  if (message && socket && socket.connected) {
    const { user } = checkAuth();
    const messageData = {
      sender: user.name,
      house_number: user.house_number || 'Unknown',
      content: message,
      timestamp: new Date()
    };
    
    socket.emit('chat_message', messageData);
    input.value = '';
    sendMessage.lastSent = Date.now();
  } else if (!socket || !socket.connected) {
    alert('Not connected to server. Please refresh the page.');
  }
}

// Add message to chat
function addMessageToChat(message) {
  const chatBox = document.getElementById('chat-box');
  const messageDiv = document.createElement('div');
  const { user } = checkAuth();
  
  messageDiv.className = message.sender === user.name ? 'message self' : 'message neighbor';
  
  // Include house number in the message display
  const houseInfo = message.house_number ? ` (${message.house_number})` : '';
  messageDiv.textContent = `${message.sender}${houseInfo}: ${message.content}`;
  
  chatBox.appendChild(messageDiv);
  
  // Cleanup old messages to prevent memory leaks
  const messages = chatBox.querySelectorAll('.message');
  if (messages.length > 50) {
    // Remove oldest messages (excluding system message)
    const messagesToRemove = messages.length - 50;
    for (let i = 0; i < messagesToRemove; i++) {
      if (messages[i] && !messages[i].classList.contains('system')) {
        messages[i].remove();
      }
    }
  }
  
  chatBox.scrollTop = chatBox.scrollHeight;
}

// Add security update
function addSecurityUpdate(update) {
  const securityList = document.getElementById('security-list');
  const li = document.createElement('li');
  li.textContent = update.message;
  securityList.insertBefore(li, securityList.firstChild);
}

// Load alert history
async function loadAlertHistory() {
  const { token } = checkAuth();
  
  try {
    const response = await fetch('/api/alarms/history', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      const alertList = document.getElementById('alert-list');
      
      if (data.alarms.length === 0) {
        alertList.innerHTML = '<li>No recent alerts</li>';
      } else {
        alertList.innerHTML = '';
        data.alarms.forEach(alarm => {
          addAlertToList(alarm);
        });
      }
    } else {
      console.error('Failed to load alerts');
    }
  } catch (error) {
    console.error('Error loading alerts:', error);
  }
}

// Logout function
function logout() {
  localStorage.removeItem('bei_token');
  localStorage.removeItem('bei_user');
  window.location.href = 'login.html';
}

// Handle Enter key in chat
document.addEventListener('DOMContentLoaded', function() {
  const chatInput = document.getElementById('chat-input');
  const logoutBtn = document.getElementById('logout-btn');
  
  // Check authentication
  checkAuth();
  
  // Initialize socket
  initSocket();
  
  // Load alert history
  loadAlertHistory();
  
  // Chat input enter key
  chatInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      sendMessage();
    }
  });
  
  // Logout button
  logoutBtn.addEventListener('click', logout);
}); 