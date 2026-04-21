import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({ total: 0, inProgress: 0, completed: 0 });
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickProject, setQuickProject] = useState({ name: '', description: '' });
  const [quickUser, setQuickUser] = useState({ name: '', email: '', password: '', role: 'employee' });
  const [activeTab, setActiveTab] = useState('projects');
  const { user } = useAuth();

  const calculateStats = useCallback((projects) => {
    const total = projects.length;
    const inProgress = projects.filter(p => p.status === 'in_progress').length;
    const completed = projects.filter(p => p.status === 'completed').length;
    setStats({ total, inProgress, completed });
  }, []);

  const fetchProjects = useCallback(async () => {
    try {
      const response = await axios.get('/api/projects');
      setProjects(response.data);
      calculateStats(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  }, [calculateStats]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleQuickProjectSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/projects', quickProject);
      setQuickProject({ name: '', description: '' });
      setShowQuickAdd(false);
      fetchProjects();
    } catch (error) {
      console.error('Error creating project:', error);
    }
  };

  const handleQuickUserSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/auth/register', quickUser);
      setQuickUser({ name: '', email: '', password: '', role: 'employee' });
      setShowQuickAdd(false);
    } catch (error) {
      console.error('Error creating user:', error);
    }
  };

  return (
    <div>
      <Navbar />
      <div style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h1>Dashboard</h1>
          {(user.role === 'admin' || user.role === 'manager') && (
            <button onClick={() => setShowQuickAdd(!showQuickAdd)} className="btn">
              {showQuickAdd ? 'Cancel' : '+ Quick Add'}
            </button>
          )}
        </div>

        {showQuickAdd && (
          <div className="card" style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', marginBottom: '15px' }}>
              <button
                onClick={() => setActiveTab('projects')}
                className={`btn ${activeTab === 'projects' ? '' : 'btn-danger'}`}
                style={{ marginRight: '10px' }}
              >
                Add Project
              </button>
              {user.role === 'admin' && (
                <button
                  onClick={() => setActiveTab('users')}
                  className={`btn ${activeTab === 'users' ? '' : 'btn-danger'}`}
                >
                  Add User
                </button>
              )}
            </div>

            {activeTab === 'projects' && (
              <form onSubmit={handleQuickProjectSubmit}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'end' }}>
                  <div className="form-group" style={{ margin: '0' }}>
                    <label>Project Name:</label>
                    <input
                      type="text"
                      value={quickProject.name}
                      onChange={(e) => setQuickProject({...quickProject, name: e.target.value})}
                      required
                      style={{ width: '200px' }}
                    />
                  </div>
                  <div className="form-group" style={{ margin: '0' }}>
                    <label>Description:</label>
                    <input
                      type="text"
                      value={quickProject.description}
                      onChange={(e) => setQuickProject({...quickProject, description: e.target.value})}
                      style={{ width: '300px' }}
                    />
                  </div>
                  <button type="submit" className="btn">Add Project</button>
                </div>
              </form>
            )}

            {activeTab === 'users' && user.role === 'admin' && (
              <form onSubmit={handleQuickUserSubmit}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'end' }}>
                  <div className="form-group" style={{ margin: '0' }}>
                    <label>Name:</label>
                    <input
                      type="text"
                      value={quickUser.name}
                      onChange={(e) => setQuickUser({...quickUser, name: e.target.value})}
                      required
                      style={{ width: '150px' }}
                    />
                  </div>
                  <div className="form-group" style={{ margin: '0' }}>
                    <label>Email:</label>
                    <input
                      type="email"
                      value={quickUser.email}
                      onChange={(e) => setQuickUser({...quickUser, email: e.target.value})}
                      required
                      style={{ width: '200px' }}
                    />
                  </div>
                  <div className="form-group" style={{ margin: '0' }}>
                    <label>Password:</label>
                    <input
                      type="password"
                      value={quickUser.password}
                      onChange={(e) => setQuickUser({...quickUser, password: e.target.value})}
                      required
                      style={{ width: '150px' }}
                    />
                  </div>
                  <div className="form-group" style={{ margin: '0' }}>
                    <label>Role:</label>
                    <select
                      value={quickUser.role}
                      onChange={(e) => setQuickUser({...quickUser, role: e.target.value})}
                      style={{ width: '100px' }}
                    >
                      <option value="employee">Employee</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <button type="submit" className="btn">Add User</button>
                </div>
              </form>
            )}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '20px' }}>
          <div className="card">
            <h3>Total Projects</h3>
            <p>{stats.total}</p>
          </div>
          <div className="card">
            <h3>In Progress</h3>
            <p>{stats.inProgress}</p>
          </div>
          <div className="card">
            <h3>Completed</h3>
            <p>{stats.completed}</p>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Recent Projects</h2>
          <Link to="/projects" className="btn">View All Projects</Link>
        </div>

        <div className="project-list">
          {projects.slice(0, 6).map(project => (
            <div key={project.id} className="card" style={{ width: '300px' }}>
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <p>Status: {project.status}</p>
              <p>Start: {project.start_date || 'Not set'}</p>
              <p>End: {project.end_date || 'Not set'}</p>
              <Link to={`/projects/${project.id}`} className="btn">View Details</Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;