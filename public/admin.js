const API_BASE = '';
let authToken = localStorage.getItem('adminToken');

// DOM Elements
const loginScreen = document.getElementById('login-screen');
const adminPanel = document.getElementById('admin-panel');
const loginForm = document.getElementById('login-form');
const passwordInput = document.getElementById('password');
const loginError = document.getElementById('login-error');
const productsGrid = document.getElementById('products-grid');
const emptyState = document.getElementById('empty-state');
const productModal = document.getElementById('product-modal');
const productForm = document.getElementById('product-form');
const modalTitle = document.getElementById('modal-title');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  if (authToken) {
    showAdminPanel();
    loadProducts();
  } else {
    showLoginScreen();
  }
});

// Event Listeners
loginForm.addEventListener('submit', handleLogin);
document.getElementById('logout-btn').addEventListener('click', handleLogout);
document.getElementById('add-product-btn').addEventListener('click', () => openModal());
document.getElementById('cancel-btn').addEventListener('click', closeModal);
productForm.addEventListener('submit', handleProductSubmit);

document.getElementById('product-image-file').addEventListener('change', handleImageUpload);
document.getElementById('product-image-url').addEventListener('input', (e) => {
  document.getElementById('product-image').value = e.target.value;
  if (e.target.value) {
    document.getElementById('preview-img').src = e.target.value;
    document.getElementById('image-preview').classList.remove('hide');
  }
});

// Functions
function showLoginScreen() {
  loginScreen.classList.remove('hide');
  adminPanel.classList.add('hide');
}

function showAdminPanel() {
  loginScreen.classList.add('hide');
  adminPanel.classList.remove('hide');
}

async function handleLogin(e) {
  e.preventDefault();
  const password = passwordInput.value;

  try {
    const response = await fetch(`${API_BASE}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });

    const data = await response.json();

    if (data.success) {
      authToken = data.token;
      localStorage.setItem('adminToken', authToken);
      showAdminPanel();
      loadProducts();
    } else {
      loginError.textContent = data.error || 'Erro ao fazer login';
      loginError.classList.remove('hide');
    }
  } catch (error) {
    loginError.textContent = 'Erro de conexão';
    loginError.classList.remove('hide');
  }
}

function handleLogout() {
  localStorage.removeItem('adminToken');
  authToken = null;
  showLoginScreen();
  passwordInput.value = '';
  loginError.classList.add('hide');
}

async function loadProducts() {
  try {
    const response = await fetch(`${API_BASE}/api/products`);
    const products = await response.json();

    productsGrid.innerHTML = '';

    if (products.length === 0) {
      emptyState.classList.remove('hide');
      productsGrid.classList.add('hide');
    } else {
      emptyState.classList.add('hide');
      productsGrid.classList.remove('hide');

      products.forEach(product => {
        const card = createProductCard(product);
        productsGrid.appendChild(card);
      });
    }
  } catch (error) {
    console.error('Erro ao carregar produtos:', error);
  }
}

function createProductCard(product) {
  const card = document.createElement('div');
  card.className = 'bg-white rounded-lg shadow-md overflow-hidden fade-in';
  
  const imageUrl = product.image || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"%3E%3Crect fill="%23f4f0e6" width="200" height="200"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="14" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3ESem imagem%3C/text%3E%3C/svg%3E';

  card.innerHTML = `
    <img src="${imageUrl}" alt="${product.name}" class="w-full h-48 object-cover">
    <div class="p-4">
      <h3 class="font-medium text-lg mb-1">${product.name}</h3>
      <p class="text-[#b89b5e] font-bold text-xl mb-2">R$ ${parseFloat(product.price).toFixed(2).replace('.', ',')}</p>
      <p class="text-gray-600 text-sm mb-4 line-clamp-2">${product.description || 'Sem descrição'}</p>
      <div class="flex gap-2">
        <button onclick="editProduct(${product.id})" class="flex-1 bg-gray-100 hover:bg-gray-200 py-2 px-3 rounded text-sm transition-colors">
          Editar
        </button>
        <button onclick="deleteProduct(${product.id})" class="bg-red-100 hover:bg-red-200 text-red-600 py-2 px-3 rounded text-sm transition-colors">
          Excluir
        </button>
      </div>
    </div>
  `;

  return card;
}

function openModal(product = null) {
  productModal.classList.remove('hide');
  
  if (product) {
    modalTitle.textContent = 'Editar Produto';
    document.getElementById('product-id').value = product.id;
    document.getElementById('product-name').value = product.name;
    document.getElementById('product-price').value = product.price;
    document.getElementById('product-description').value = product.description || '';
    document.getElementById('product-image').value = product.image || '';
    document.getElementById('product-image-url').value = product.image || '';
    
    if (product.image) {
      document.getElementById('preview-img').src = product.image;
      document.getElementById('image-preview').classList.remove('hide');
    }
  } else {
    modalTitle.textContent = 'Novo Produto';
    productForm.reset();
    document.getElementById('product-id').value = '';
    document.getElementById('product-image').value = '';
    document.getElementById('image-preview').classList.add('hide');
  }
}

function closeModal() {
  productModal.classList.add('hide');
}

// Make functions global for onclick handlers
window.editProduct = async function(id) {
  try {
    const response = await fetch(`${API_BASE}/api/products/${id}`);
    const product = await response.json();
    openModal(product);
  } catch (error) {
    console.error('Erro ao carregar produto:', error);
  }
};

window.deleteProduct = async function(id) {
  if (!confirm('Tem certeza que deseja excluir este produto?')) return;

  try {
    const response = await fetch(`${API_BASE}/api/products/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken}` },
    });

    if (response.ok) {
      loadProducts();
    } else {
      alert('Erro ao excluir produto');
    }
  } catch (error) {
    console.error('Erro ao excluir produto:', error);
  }
};

async function handleImageUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append('image', file);

  try {
    const response = await fetch(`${API_BASE}/api/upload`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${authToken}` },
      body: formData,
    });

    const data = await response.json();
    
    if (data.success) {
      document.getElementById('product-image').value = data.filename;
      document.getElementById('product-image-url').value = data.filename;
      document.getElementById('preview-img').src = data.filename;
      document.getElementById('image-preview').classList.remove('hide');
    }
  } catch (error) {
    console.error('Erro ao fazer upload:', error);
    alert('Erro ao fazer upload da imagem');
  }
}

async function handleProductSubmit(e) {
  e.preventDefault();

  const productId = document.getElementById('product-id').value;
  const productData = {
    name: document.getElementById('product-name').value,
    price: parseFloat(document.getElementById('product-price').value),
    description: document.getElementById('product-description').value,
    image: document.getElementById('product-image').value,
  };

  const url = productId 
    ? `${API_BASE}/api/products/${productId}`
    : `${API_BASE}/api/products`;
  
  const method = productId ? 'PUT' : 'POST';

  try {
    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
      body: JSON.stringify(productData),
    });

    if (response.ok) {
      closeModal();
      loadProducts();
    } else {
      const data = await response.json();
      alert(data.error || 'Erro ao salvar produto');
    }
  } catch (error) {
    console.error('Erro ao salvar produto:', error);
    alert('Erro ao salvar produto');
  }
}