import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

// Helper functions for localStorage management
const getUsersFromStorage = () => {
  try {
    const users = localStorage.getItem('registeredUsers');
    return users ? JSON.parse(users) : [];
  } catch (error) {
    console.error('Error reading users from storage:', error);
    return [];
  }
};

const saveUsersToStorage = (users) => {
  try {
    localStorage.setItem('registeredUsers', JSON.stringify(users));
  } catch (error) {
    console.error('Error saving users to storage:', error);
  }
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registeredUsers, setRegisteredUsers] = useState([]);

  // Load registered users from localStorage on mount
  useEffect(() => {
    const users = getUsersFromStorage();
    setRegisteredUsers(users);
    
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setIsAuthenticated(true);
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const login = (username, password) => {
    // First check if it's the admin user (hardcoded for now)
    if (username === 'admin' && password === 'password') {
      const token = 'admin-jwt-token-' + Date.now();
      const userData = {
        id: 'admin-1',
        name: 'Admin User',
        username: 'admin',
        email: 'admin@blog.com',
        role: 'admin'
      };
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setIsAuthenticated(true);
      setUser(userData);
      return { success: true, user: userData };
    }
    
    // Then check if user exists in registered users
    const foundUser = registeredUsers.find(
      u => u.username === username && u.password === password
    );

    if (foundUser) {
      const token = 'jwt-token-' + Date.now();
      const userData = {
        id: foundUser.id,
        name: foundUser.name,
        username: foundUser.username,
        email: foundUser.email,
        role: foundUser.role || 'user'
      };
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setIsAuthenticated(true);
      setUser(userData);
      return { success: true, user: userData };
    } else {
      return { success: false, error: 'Invalid username or password' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
  };

  const register = (userData) => {
    // Check if username already exists
    if (registeredUsers.some(u => u.username === userData.username)) {
      return { success: false, error: 'Username already exists' };
    }

    // Check if email already exists
    if (registeredUsers.some(u => u.email === userData.email)) {
      return { success: false, error: 'Email already exists' };
    }

    // Create new user
    const newUser = {
      id: Date.now().toString(),
      name: userData.name,
      username: userData.username,
      email: userData.email,
      password: userData.password, // In real app, this should be hashed
      role: 'user',
      createdAt: new Date().toISOString()
    };

    // Save to registered users
    const updatedUsers = [...registeredUsers, newUser];
    setRegisteredUsers(updatedUsers);
    saveUsersToStorage(updatedUsers);

    // Auto-login after registration
    const token = 'jwt-token-' + Date.now();
    const sessionUserData = {
      id: newUser.id,
      name: newUser.name,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role
    };
    
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(sessionUserData));
    setIsAuthenticated(true);
    setUser(sessionUserData);

    return { success: true, user: sessionUserData };
  };

  // Check if user is admin
  const isAdmin = user && user.role === 'admin';

  return (
    <AuthContext.Provider value={{ 
      isAuthenticated, 
      user, 
      loading, 
      login, 
      logout, 
      register, 
      isAdmin,
      registeredUsers 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};