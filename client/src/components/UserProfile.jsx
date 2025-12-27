import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './UserProfile.css';

const UserProfile = () => {
  const { user, logout, isAdmin } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="user-profile">
      <div className="user-info">
        <h3>{user.name}</h3>
        <p>@{user.username}</p>
        {user.email && <p>{user.email}</p>}
      </div>
      
      <div className="user-actions">
        {isAdmin && (
          <Link to="/admin" className="btn btn-primary">
            Admin Dashboard
          </Link>
        )}
        <button onClick={handleLogout} className="btn btn-secondary">
          Logout
        </button>
      </div>
    </div>
  );
};

export default UserProfile;