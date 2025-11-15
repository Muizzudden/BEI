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
  
  if (!token || user.user_type !== 'plaza') {
    window.location.href = 'login.html';
    return;
  }
  
  // Display user info
  document.getElementById('user-name').textContent = user.name || 'Plaza Shop';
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
        chatBox.querySelector('.message.system').textContent = 'Connected! Welcome to Plaza customer service!';
      }
    });
    
    socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      alert('Failed to connect to server. Please check if the backend is running.');
    });
    
    socket.on('new_order', (order) => {
      console.log('New order received:', order);
      addOrderToList(order);
    });
    
    socket.on('chat_message', (message) => {
      console.log('Chat message received:', message);
      addMessageToChat(message);
    });
    
    socket.on('disconnect', () => {
      console.log('Disconnected from server');
    });
  } catch (error) {
    console.error('Socket initialization error:', error);
    alert('Failed to initialize real-time connection.');
  }
}

// Add order to the list
function addOrderToList(order) {
  const orderList = document.getElementById('order-list');
  const li = document.createElement('li');
  
  if (orderList.firstChild && orderList.firstChild.textContent === 'No orders yet') {
    orderList.innerHTML = '';
  }
  
  li.innerHTML = `Order #${order.id} - ${order.customer} - ${order.items} <button class="btn-action" onclick="viewOrder(${order.id})">View</button>`;
  orderList.insertBefore(li, orderList.firstChild);
}

// Send chat message
function sendMessage() {
  const input = document.getElementById('chat-input');
  const message = input.value.trim();
  
  if (message && socket && socket.connected) {
    const { user } = checkAuth();
    const messageData = {
      sender: user.name,
      plaza_name: user.plaza_name || 'Unknown Plaza',
      content: message,
      timestamp: new Date()
    };
    
    socket.emit('chat_message', messageData);
    input.value = '';
  } else if (!socket || !socket.connected) {
    alert('Not connected to server. Please refresh the page.');
  }
}

// Add message to chat
function addMessageToChat(message) {
  const chatBox = document.getElementById('chat-box');
  const messageDiv = document.createElement('div');
  const { user } = checkAuth();
  
  messageDiv.className = message.sender === user.name ? 'message self' : 'message resident';
  
  // Include plaza/house info in the message display
  const info = message.plaza_name ? ` (${message.plaza_name})` : message.house_number ? ` (${message.house_number})` : '';
  messageDiv.textContent = `${message.sender}${info}: ${message.content}`;
  
  chatBox.appendChild(messageDiv);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// Update product price
function updatePrice(productType, button) {
  const li = button.parentElement;
  const input = li.querySelector('input[type="number"]');
  const newPrice = input.value;
  
  // Here you would typically send this to the backend
  console.log(`Updated ${productType} price to ${newPrice}`);
  
  // Visual feedback
  button.textContent = 'Updated!';
  button.style.background = '#4caf50';
  setTimeout(() => {
    button.textContent = 'Update';
    button.style.background = '#1976d2';
  }, 2000);
}

// Add new product
function addNewProduct() {
  const productName = prompt('Enter product name:');
  if (productName) {
    const productPrice = prompt('Enter product price:');
    if (productPrice) {
      const productList = document.getElementById('product-list');
      const li = document.createElement('li');
      li.innerHTML = `
        <span>${productName}</span>
        <input type="number" value="${productPrice}" min="0" step="100">
        <span class="currency">₦</span>
        <button class="btn-edit" onclick="updatePrice('${productName.toLowerCase()}', this)">Update</button>
      `;
      productList.appendChild(li);
    }
  }
}

// View order details
function viewOrder(orderId) {
  alert(`Viewing order #${orderId} details...`);
  // Here you would typically show a modal with order details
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
  
  // Chat input enter key
  chatInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      sendMessage();
    }
  });
  
  // Logout button
  logoutBtn.addEventListener('click', logout);
}); 