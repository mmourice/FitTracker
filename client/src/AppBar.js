import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiHome, FiPlus } from 'react-icons/fi'
import './AppBar.css';

const AppBar = ({ title, showHomeIcon = true, showAddIcon = false, onAddClick }) => {
  const navigate = useNavigate();

  return (
    <header className="app-bar">
      <div className="left-icons">
        {showHomeIcon && (
          <button className="icon-button plain" onClick={() => navigate('/')}>
            <FiHome />
          </button>
        )}
      </div>
      <h1 className="app-bar-title">{title}</h1>
      <div className="right-icons">
        {showAddIcon && (
          <button className="icon-button plain" onClick={onAddClick}>
            <FiPlus />
          </button>
        )}
      </div>
    </header>
  );
};

export default AppBar;