// DOM Elements
const userCountEl = document.getElementById('user-count');
const searchInput = document.getElementById('search-input');
const btnAddUser = document.getElementById('btn-add-user');
const btnEmptyAdd = document.getElementById('btn-empty-add');
const skeletonLoader = document.getElementById('skeleton-loader');
const emptyState = document.getElementById('empty-state');
const usersGrid = document.getElementById('users-grid');

// Modals & Forms
const userModal = document.getElementById('user-modal');
const modalTitle = document.getElementById('modal-title');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnCancelModal = document.getElementById('btn-cancel-modal');
const userForm = document.getElementById('user-form');
const submitText = document.getElementById('submit-text');
const formUserId = document.getElementById('form-user-id');
const formName = document.getElementById('form-name');
const formEmail = document.getElementById('form-email');
const formAge = document.getElementById('form-age');

// Error Elements
const errorName = document.getElementById('error-name');
const errorEmail = document.getElementById('error-email');
const errorAge = document.getElementById('error-age');

// Delete Modal
const deleteModal = document.getElementById('delete-modal');
const deleteUsername = document.getElementById('delete-username');
const btnCancelDelete = document.getElementById('btn-cancel-delete');
const btnConfirmDelete = document.getElementById('btn-confirm-delete');

// Toast Container
const toastContainer = document.getElementById('toast-container');

// App State
let allUsers = [];
let filteredUsers = [];
let deleteTargetId = null;

// Initial Fetch
document.addEventListener('DOMContentLoaded', () => {
  fetchUsers();
  setupEventListeners();
});

// Event Listeners Configuration
function setupEventListeners() {
  // Add User Clicks
  btnAddUser.addEventListener('click', () => openUserModal());
  btnEmptyAdd.addEventListener('click', () => openUserModal());
  
  // Close Modals
  btnCloseModal.addEventListener('click', closeUserModal);
  btnCancelModal.addEventListener('click', closeUserModal);
  btnCancelDelete.addEventListener('click', closeDeleteModal);
  
  // Submit Form
  userForm.addEventListener('submit', handleFormSubmit);
  
  // Delete User Confirmation
  btnConfirmDelete.addEventListener('click', confirmDeleteUser);
  
  // Search Filter
  searchInput.addEventListener('input', handleSearch);

  // Close modals when clicking outside
  window.addEventListener('click', (e) => {
    if (e.target === userModal) closeUserModal();
    if (e.target === deleteModal) closeDeleteModal();
  });
}

// Fetch Users from API
async function fetchUsers() {
  showLoading(true);
  try {
    const response = await fetch('/api/users');
    if (!response.ok) {
      throw new Error('Failed to load users from the server');
    }
    allUsers = await response.json();
    filteredUsers = [...allUsers];
    renderUsers();
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    showLoading(false);
  }
}

// Render Users to Grid
function renderUsers() {
  userCountEl.textContent = allUsers.length;
  usersGrid.innerHTML = '';

  if (filteredUsers.length === 0) {
    usersGrid.classList.add('hidden');
    emptyState.classList.remove('hidden');
    if (searchInput.value.trim() !== '') {
      emptyState.querySelector('h3').textContent = 'No Matches Found';
      emptyState.querySelector('p').textContent = 'Try adjusting your search terms or filters.';
      btnEmptyAdd.classList.add('hidden');
    } else {
      emptyState.querySelector('h3').textContent = 'No Users Found';
      emptyState.querySelector('p').textContent = 'Get started by creating a new user record in the in-memory database.';
      btnEmptyAdd.classList.remove('hidden');
    }
    return;
  }

  emptyState.classList.add('hidden');
  usersGrid.classList.remove('hidden');

  filteredUsers.forEach((user, index) => {
    const card = createUserCard(user, index);
    usersGrid.appendChild(card);
  });
}

// Helper to Get Avatar Initials
function getInitials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

// Create Card DOM Element
function createUserCard(user, index) {
  const card = document.createElement('div');
  card.className = 'user-card';
  
  // Alternate avatar gradients
  const avatarClass = index % 2 === 0 ? 'avatar-blue' : 'avatar-purple';
  const initials = getInitials(user.name);

  card.innerHTML = `
    <div>
      <div class="user-card-header">
        <div class="user-avatar ${avatarClass}">${initials}</div>
        <div class="user-title">
          <div class="user-name" title="${user.name}">${user.name}</div>
          <span class="user-age-badge">${user.age} Years Old</span>
        </div>
      </div>
      <div class="user-details">
        <div class="detail-item">
          <i class="fa-regular fa-envelope"></i>
          <span title="${user.email}">${user.email}</span>
        </div>
      </div>
    </div>
    <div class="user-actions">
      <button class="btn btn-secondary btn-edit" data-id="${user.id}">
        <i class="fa-regular fa-pen-to-square"></i> Edit
      </button>
      <button class="btn btn-secondary btn-danger btn-delete" style="background: rgba(239, 68, 68, 0.1); border-color: rgba(239, 68, 68, 0.2); color: var(--color-danger);" data-id="${user.id}">
        <i class="fa-regular fa-trash-can"></i> Delete
      </button>
    </div>
  `;

  // Attach dynamic button listeners inside card
  card.querySelector('.btn-edit').addEventListener('click', () => openUserModal(user));
  card.querySelector('.btn-delete').addEventListener('click', () => openDeleteModal(user));

  return card;
}

// Search Filter Handling
function handleSearch(e) {
  const query = e.target.value.toLowerCase().trim();
  if (query === '') {
    filteredUsers = [...allUsers];
  } else {
    filteredUsers = allUsers.filter(user => 
      user.name.toLowerCase().includes(query) || 
      user.email.toLowerCase().includes(query)
    );
  }
  renderUsers();
}

// Modal Form Management (Add/Edit)
function openUserModal(user = null) {
  resetFormErrors();
  
  if (user) {
    // Edit Mode
    modalTitle.textContent = 'Edit User Details';
    submitText.textContent = 'Save Changes';
    formUserId.value = user.id;
    formName.value = user.name;
    formEmail.value = user.email;
    formAge.value = user.age;
  } else {
    // Add Mode
    modalTitle.textContent = 'Add New User';
    submitText.textContent = 'Create User';
    formUserId.value = '';
    userForm.reset();
  }
  
  userModal.classList.remove('hidden');
  formName.focus();
}

function closeUserModal() {
  userModal.classList.add('hidden');
  userForm.reset();
}

// Validation Handling
function validateForm() {
  let isValid = true;
  resetFormErrors();

  const name = formName.value.trim();
  const email = formEmail.value.trim();
  const age = Number(formAge.value);

  // Name check
  if (!name) {
    errorName.textContent = 'Full name is required';
    formName.classList.add('input-error');
    isValid = false;
  }

  // Email check
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    errorEmail.textContent = 'Email address is required';
    formEmail.classList.add('input-error');
    isValid = false;
  } else if (!emailRegex.test(email)) {
    errorEmail.textContent = 'Please enter a valid email address';
    formEmail.classList.add('input-error');
    isValid = false;
  }

  // Age check
  if (formAge.value === '') {
    errorAge.textContent = 'Age is required';
    formAge.classList.add('input-error');
    isValid = false;
  } else if (isNaN(age) || age <= 0) {
    errorAge.textContent = 'Age must be a positive number';
    formAge.classList.add('input-error');
    isValid = false;
  }

  return isValid;
}

function resetFormErrors() {
  errorName.textContent = '';
  errorEmail.textContent = '';
  errorAge.textContent = '';
  formName.classList.remove('input-error');
  formEmail.classList.remove('input-error');
  formAge.classList.remove('input-error');
}

// Form Submit Handling
async function handleFormSubmit(e) {
  e.preventDefault();
  
  if (!validateForm()) return;

  const id = formUserId.value;
  const userData = {
    name: formName.value.trim(),
    email: formEmail.value.trim(),
    age: parseInt(formAge.value, 10)
  };

  const isEdit = !!id;
  const url = isEdit ? `/api/users/${id}` : '/api/users';
  const method = isEdit ? 'PUT' : 'POST';

  try {
    const response = await fetch(url, {
      method: method,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(userData)
    });

    const data = await response.json();

    if (!response.ok) {
      if (data.error && data.error.details) {
        // Display backend validation details
        showToast(`Validation: ${data.error.details.join(', ')}`, 'error');
      } else {
        throw new Error(data.error?.message || 'Failed to save user record');
      }
      return;
    }

    showToast(
      isEdit ? 'User updated successfully' : 'New user created successfully', 
      'success'
    );
    closeUserModal();
    fetchUsers(); // Refresh list
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Delete Modal Management
function openDeleteModal(user) {
  deleteTargetId = user.id;
  deleteUsername.textContent = user.name;
  deleteModal.classList.remove('hidden');
}

function closeDeleteModal() {
  deleteModal.classList.add('hidden');
  deleteTargetId = null;
}

async function confirmDeleteUser() {
  if (!deleteTargetId) return;

  try {
    const response = await fetch(`/api/users/${deleteTargetId}`, {
      method: 'DELETE'
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to delete user');
    }

    showToast('User record deleted successfully', 'success');
    closeDeleteModal();
    fetchUsers();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Loader Utilities
function showLoading(isLoading) {
  if (isLoading) {
    skeletonLoader.classList.remove('hidden');
    usersGrid.classList.add('hidden');
    emptyState.classList.add('hidden');
  } else {
    skeletonLoader.classList.add('hidden');
  }
}

// Toast Notifications System
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let iconClass = 'fa-info-circle';
  if (type === 'success') iconClass = 'fa-check-circle';
  if (type === 'error') iconClass = 'fa-exclamation-circle';

  toast.innerHTML = `
    <i class="fa-solid ${iconClass}"></i>
    <span>${message}</span>
  `;

  toastContainer.appendChild(toast);

  // Auto-remove toast after transition completes
  setTimeout(() => {
    toast.remove();
  }, 4300);
}
