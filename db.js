// Simulated MongoDB using localStorage
const db = {
  // Key for localStorage
  STORAGE_KEY: 'users_management',

  // Initialize empty database
  init() {
    if (!localStorage.getItem(this.STORAGE_KEY)) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify([]));
    }
  },

  // Get all users
  getUsers() {
    const users = localStorage.getItem(this.STORAGE_KEY);
    return users ? JSON.parse(users) : [];
  },

  // Add new user (from form input)
  addUser(userData) {
    const users = this.getUsers();
    const newUser = {
      _id: Date.now().toString(), // Generate unique ID
      name: userData.name,
      email: userData.email,
      phone: userData.phone || '' // Handle optional field
    };
    users.push(newUser);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
    return newUser;
  },

  // Update existing user
  updateUser(id, updatedData) {
    const users = this.getUsers();
    const userIndex = users.findIndex(user => user._id === id);
    
    if (userIndex === -1) return null;
    
    const updatedUser = {
      ...users[userIndex],
      ...updatedData
    };
    
    users[userIndex] = updatedUser;
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
    return updatedUser;
  },

  // Delete user
  deleteUser(id) {
    const users = this.getUsers().filter(user => user._id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
    return { deletedCount: 1 };
  },

  // Get single user by ID
  getUser(id) {
    const users = this.getUsers();
    return users.find(user => user._id === id);
  }
};

// Initialize empty database
db.init();
window.db = db;