import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <nav className="navbar">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
        <div>
          <Link to="/" style={{ fontSize: '1.2em', fontWeight: 'bold', marginRight: '20px' }}>
            PMS Dashboard
          </Link>
          <Link to="/">Dashboard</Link>
          <Link to="/projects" style={{ marginLeft: '15px' }}>Projects</Link>
          {(user?.role === 'admin' || user?.role === 'manager') && (
            <Link to="/add-project" style={{ marginLeft: '15px' }}>Add Project</Link>
          )}
          {user?.role === 'admin' && (
            <Link to="/users" style={{ marginLeft: '15px' }}>Users</Link>
          )}
        </div>
        <div>
          {user ? (
            <span style={{ marginRight: '15px' }}>
              Welcome, <strong>{user.name}</strong> ({user.role})
              <button onClick={handleLogout} className="btn btn-danger" style={{ marginLeft: '10px' }}>
                Logout
              </button>
            </span>
          ) : (
            <Link to="/login">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;