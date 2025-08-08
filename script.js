document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const userForm = document.getElementById('userForm');
  const userFormContainer = document.getElementById('userFormContainer');
  const usersTableBody = document.getElementById('usersTableBody');
  const addUserBtn = document.getElementById('addUserBtn');
  const cancelBtn = document.getElementById('cancelBtn');
  const loadingOverlay = document.getElementById('loadingOverlay');

  // State
  let isEditMode = false;
  let currentUserId = null;

  // Event Listeners
  addUserBtn.addEventListener('click', showAddForm);
  cancelBtn.addEventListener('click', resetForm);
  userForm.addEventListener('submit', handleFormSubmit);

  // Initialize form validation
  initFormValidation();

  // Initial load
  loadUsers();

  // Functions
  function initFormValidation() {
    const nameInput = document.getElementById('name');
    const phoneInput = document.getElementById('phone');

    // Name validation (letters and spaces only, 2-50 chars)
    nameInput.addEventListener('input', () => {
      const isValid = /^[a-zA-Z\s]{2,50}$/.test(nameInput.value.trim());
      setFieldValidity(nameInput, isValid, 'Please enter a valid name (2-50 letters)');
    });

    // Phone validation (optional but must be valid if provided)
    phoneInput.addEventListener('input', () => {
      const phone = phoneInput.value.trim();
      const isValid = phone === '' || /^[\d\s\+\-\(\)]{7,15}$/.test(phone);
      setFieldValidity(phoneInput, isValid, 'Please enter a valid phone number');
    });
  }

  function setFieldValidity(inputElement, isValid, message) {
    if (isValid) {
      inputElement.setCustomValidity('');
      inputElement.classList.remove('invalid');
    } else {
      inputElement.setCustomValidity(message);
      inputElement.classList.add('invalid');
    }
  }

  function showAddForm() {
    isEditMode = false;
    currentUserId = null;
    userFormContainer.style.display = 'block';
    userForm.reset();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    userFormContainer.style.display = 'none';
    userForm.reset();
    isEditMode = false;
    currentUserId = null;
    // Clear validation states
    document.getElementById('name').classList.remove('invalid');
    document.getElementById('phone').classList.remove('invalid');
  }

  async function loadUsers() {
    showLoading('Loading users...');
    try {
      const users = await db.getUsers();
      renderUsers(users);
    } catch (error) {
      showNotification('Failed to load users', 'error');
    } finally {
      hideLoading();
    }
  }

  function renderUsers(users) {
    usersTableBody.innerHTML = users.length === 0 
      ? '<tr><td colspan="4">No users found</td></tr>'
      : users.map(user => `
          <tr>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.phone || '-'}</td>
            <td class="action-buttons">
              <button class="btn btn-primary edit-btn" data-id="${user._id}">Edit</button>
              <button class="btn btn-danger delete-btn" data-id="${user._id}">Delete</button>
            </td>
          </tr>
        `).join('');

    // Add event listeners to dynamic buttons
    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => editUser(e.target.dataset.id));
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => deleteUser(e.target.dataset.id));
    });
  }

  async function editUser(id) {
    showLoading('Loading user...');
    try {
      const user = await db.getUser(id);
      if (user) {
        document.getElementById('userId').value = user._id;
        document.getElementById('name').value = user.name;
        document.getElementById('email').value = user.email;
        document.getElementById('phone').value = user.phone || '';
        
        isEditMode = true;
        currentUserId = id;
        userFormContainer.style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (error) {
      showNotification('Failed to load user', 'error');
    } finally {
      hideLoading();
    }
  }

  async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    showLoading('Deleting user...');
    try {
      await db.deleteUser(id);
      showNotification('User deleted successfully', 'success');
      await loadUsers();
    } catch (error) {
      showNotification('Failed to delete user', 'error');
    } finally {
      hideLoading();
    }
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');

    // Trigger validation
    nameInput.dispatchEvent(new Event('input'));
    phoneInput.dispatchEvent(new Event('input'));

    // Check validity
    if (!nameInput.checkValidity() || !emailInput.checkValidity() || !phoneInput.checkValidity()) {
      showNotification('Please correct the form errors', 'error');
      return;
    }

    const userData = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      phone: phoneInput.value.trim()
    };

    showLoading(isEditMode ? 'Updating user...' : 'Saving user...');
    
    try {
      if (isEditMode) {
        await db.updateUser(currentUserId, userData);
        showNotification('User updated successfully', 'success');
      } else {
        await db.addUser(userData);
        showNotification('User added successfully', 'success');
      }
      
      resetForm();
      await loadUsers();
    } catch (error) {
      showNotification('Operation failed: ' + error.message, 'error');
    } finally {
      hideLoading();
    }
  }

  // UI Helpers
  function showLoading(message) {
    document.getElementById('loadingMessage').textContent = message;
    loadingOverlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function hideLoading() {
    loadingOverlay.style.display = 'none';
    document.body.style.overflow = 'auto';
  }

  function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.remove();
    }, 3000);
  }
});