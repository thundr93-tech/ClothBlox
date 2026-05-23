const API_BASE = 'http://localhost:5000/api';
let currentAuthMode = 'login';
let authToken = localStorage.getItem('authToken');

// Initialize app
window.addEventListener('DOMContentLoaded', () => {
  if (authToken) {
    showDashboard();
  } else {
    showAuth();
  }
});

// Auth Functions
function toggleAuthMode() {
  currentAuthMode = currentAuthMode === 'login' ? 'signup' : 'login';
  const title = document.getElementById('authTitle');
  const emailGroup = document.getElementById('emailGroup');
  const confirmPasswordGroup = document.getElementById('confirmPasswordGroup');
  const submitBtn = document.querySelector('#authForm button');

  if (currentAuthMode === 'signup') {
    title.textContent = 'Create ClothBlox Account';
    emailGroup.style.display = 'block';
    confirmPasswordGroup.style.display = 'block';
    submitBtn.textContent = 'Sign Up';
    document.querySelector('.auth-switch a').textContent = 'Already have an account? Login';
  } else {
    title.textContent = 'Login to ClothBlox';
    emailGroup.style.display = 'none';
    confirmPasswordGroup.style.display = 'none';
    submitBtn.textContent = 'Login';
    document.querySelector('.auth-switch a').textContent = "Don't have an account? Sign Up";
  }
}

async function handleAuthSubmit(e) {
  e.preventDefault();
  const messageDiv = document.getElementById('authMessage');
  messageDiv.className = 'message';

  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  try {
    let url, data;

    if (currentAuthMode === 'signup') {
      const email = document.getElementById('email').value;
      const confirmPassword = document.getElementById('confirmPassword').value;
      url = `${API_BASE}/auth/signup`;
      data = { username, email, password, confirmPassword };
    } else {
      url = `${API_BASE}/auth/login`;
      data = { username, password };
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Authentication failed');
    }

    authToken = result.token;
    localStorage.setItem('authToken', authToken);
    messageDiv.textContent = result.message;
    messageDiv.classList.add('success');

    setTimeout(() => {
      showDashboard();
    }, 1500);
  } catch (error) {
    messageDiv.textContent = error.message;
    messageDiv.classList.add('error');
  }
}

function logout() {
  authToken = null;
  localStorage.removeItem('authToken');
  showAuth();
}

function showAuth() {
  document.getElementById('authContainer').style.display = 'flex';
  document.getElementById('dashboardContainer').style.display = 'none';
  document.getElementById('navLinks').innerHTML = '';
}

function showDashboard() {
  document.getElementById('authContainer').style.display = 'none';
  document.getElementById('dashboardContainer').style.display = 'flex';
  document.getElementById('navLinks').innerHTML = '<a href="#" onclick="logout()">Logout</a>';
  loadProfile();
  loadItems();
}

// Tab Switching
function switchTab(tab) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.sidebar-btn').forEach(el => el.classList.remove('active'));

  document.getElementById(tab + 'Tab').classList.add('active');
  event.target.classList.add('active');

  if (tab === 'items') loadItems();
  if (tab === 'published') loadPublished();
  if (tab === 'profile') loadProfile();
}

// Image Preview
document.addEventListener('DOMContentLoaded', () => {
  const imageUpload = document.getElementById('imageUpload');
  if (imageUpload) {
    imageUpload.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          document.getElementById('imagePreview').src = event.target.result;
        };
        reader.readAsDataURL(file);
      }
    });
  }
});

// Generator Functions
async function generateItem() {
  const messageDiv = document.getElementById('generationMessage');
  const itemType = document.getElementById('itemType').value;
  const prompt = document.getElementById('prompt').value;
  const imageUpload = document.getElementById('imageUpload');

  if (!prompt) {
    messageDiv.textContent = 'Please describe your item';
    messageDiv.className = 'message error';
    return;
  }

  messageDiv.textContent = '🔄 Generating with AI...';
  messageDiv.className = 'message';
  messageDiv.style.display = 'block';

  try {
    let imageUrl = null;
    if (imageUpload && imageUpload.files[0]) {
      const reader = new FileReader();
      imageUrl = await new Promise((resolve) => {
        reader.onload = (e) => resolve(e.target.result);
        reader.readAsDataURL(imageUpload.files[0]);
      });
    }

    const response = await fetch(`${API_BASE}/generator/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ prompt, itemType, imageUrl })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Generation failed');
    }

    messageDiv.textContent = `✅ ${result.message}\n\n${result.description}`;
    messageDiv.className = 'message success';
    document.getElementById('prompt').value = '';
    document.getElementById('imageUpload').value = '';
    document.getElementById('imagePreview').src = '';

    setTimeout(() => {
      loadItems();
      switchTab('items');
    }, 2000);
  } catch (error) {
    messageDiv.textContent = `❌ ${error.message}`;
    messageDiv.className = 'message error';
  }
}

async function loadItems() {
  try {
    const response = await fetch(`${API_BASE}/generator/items`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const items = await response.json();
    const itemsList = document.getElementById('itemsList');

    itemsList.innerHTML = items.map(item => `
      <div class="item-card">
        <div class="item-image">🎨</div>
        <div class="item-content">
          <h3>${item.name}</h3>
          <p><strong>Type:</strong> ${item.item_type || 'N/A'}</p>
          <p>${item.description.substring(0, 100)}...</p>
          <div class="item-actions">
            <button class="btn-small" onclick="publishItem(${item.id}, '${item.name}')">🚀 Publish</button>
            <button class="btn-small" onclick="deleteItem(${item.id})">🗑️ Delete</button>
          </div>
        </div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Error loading items:', error);
  }
}

async function loadPublished() {
  try {
    const response = await fetch(`${API_BASE}/roblox/published`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const items = await response.json();
    const publishedList = document.getElementById('publishedList');

    publishedList.innerHTML = items.map(item => `
      <div class="item-card">
        <div class="item-image">✅</div>
        <div class="item-content">
          <h3>${item.name}</h3>
          <p><strong>Roblox ID:</strong> ${item.roblox_id}</p>
          <p>${item.description.substring(0, 100)}...</p>
          <div class="item-actions">
            <button class="btn-small" onclick="openRobloxItem('${item.roblox_id}')">📱 View on Roblox</button>
          </div>
        </div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Error loading published items:', error);
  }
}

async function loadProfile() {
  try {
    const response = await fetch(`${API_BASE}/user/profile`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const user = await response.json();
    const profileInfo = document.getElementById('profileInfo');

    profileInfo.innerHTML = `
      <div class="profile-item">
        <span class="profile-label">Username:</span>
        <span class="profile-value">${user.username}</span>
      </div>
      <div class="profile-item">
        <span class="profile-label">Email:</span>
        <span class="profile-value">${user.email}</span>
      </div>
      <div class="profile-item">
        <span class="profile-label">Member Since:</span>
        <span class="profile-value">${new Date(user.created_at).toLocaleDateString()}</span>
      </div>
    `;
  } catch (error) {
    console.error('Error loading profile:', error);
  }
}

async function publishItem(itemId, itemName) {
  const itemPrice = prompt('Enter item price (in Robux):', '100');
  if (!itemPrice) return;

  try {
    const response = await fetch(`${API_BASE}/roblox/publish/${itemId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({
        itemName,
        itemPrice: parseInt(itemPrice),
        assetType: 'clothing'
      })
    });

    const result = await response.json();

    if (response.ok) {
      alert(`✅ ${result.message}\nRoblox ID: ${result.robloxId}`);
      loadItems();
      loadPublished();
    } else {
      alert(`❌ ${result.error}`);
    }
  } catch (error) {
    alert(`Error: ${error.message}`);
  }
}

async function deleteItem(itemId) {
  if (!confirm('Are you sure you want to delete this item?')) return;
  // Implement delete endpoint if needed
  alert('Delete functionality coming soon!');
}

function openRobloxItem(robloxId) {
  window.open(`https://www.roblox.com/catalog/${robloxId}`, '_blank');
}
