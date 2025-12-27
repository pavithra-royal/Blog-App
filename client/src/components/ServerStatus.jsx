import React, { useState, useEffect } from 'react';
import blogService from '../services/blogService';
import './ServerStatus.css';

const ServerStatus = () => {
  const [status, setStatus] = useState('checking');
  const [message, setMessage] = useState('Checking server status...');

  useEffect(() => {
    const checkServerStatus = async () => {
      try {
        const response = await blogService.healthCheck();
        setStatus('online');
        setMessage(response.message || 'Server is online');
      } catch (error) {
        setStatus('offline');
        setMessage(error.userMessage || 'Cannot connect to server');
      }
    };

    checkServerStatus();
  }, []);

  return (
    <div className={`server-status ${status}`}>
      <div className="status-indicator"></div>
      <span>{message}</span>
    </div>
  );
};

export default ServerStatus;