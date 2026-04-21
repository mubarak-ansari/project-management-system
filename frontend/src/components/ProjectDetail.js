import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';

const ProjectDetail = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [progress, setProgress] = useState(0);
  const [notes, setNotes] = useState('');
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const { user } = useAuth();

  const fetchProject = useCallback(async () => {
    try {
      const response = await axios.get(`/api/projects/${id}`);
      setProject(response.data);
      // Find user's progress
      const userAssignment = response.data.assignments.find(a => a.user_id === user.id);
      if (userAssignment) {
        setProgress(userAssignment.progress_percentage || 0);
        setNotes(userAssignment.notes || '');
      }
    } catch (error) {
      console.error('Error fetching project:', error);
    }
  }, [id, user.id]);

  const fetchUsers = useCallback(async () => {
    try {
      const response = await axios.get('/api/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  }, []);

  const updateProgress = async () => {
    try {
      await axios.put(`/api/projects/${id}/progress`, { progress_percentage: progress, notes });
      alert('Progress updated successfully');
      fetchProject();
    } catch (error) {
      console.error('Error updating progress:', error);
      alert('Error updating progress');
    }
  };

  const assignUser = async () => {
    if (!selectedUser) return;
    try {
      await axios.post(`/api/projects/${id}/assign`, { user_id: selectedUser });
      alert('User assigned successfully');
      setSelectedUser('');
      fetchProject();
    } catch (error) {
      console.error('Error assigning user:', error);
      alert('Error assigning user');
    }
  };

  useEffect(() => {
    fetchProject();
    if (user.role === 'admin') {
      fetchUsers();
    }
  }, [id, user.role, fetchProject, fetchUsers]);

  const removeUser = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this user from the project?')) return;
    try {
      await axios.delete(`/api/projects/${id}/assign/${userId}`);
      alert('User removed from project successfully');
      fetchProject();
    } catch (error) {
      console.error('Error removing user:', error);
      alert('Error removing user');
    }
  };

  if (!project) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <Navbar />
      <div style={{ padding: '20px' }}>
        <h1>{project.name}</h1>
        <p>{project.description}</p>
        <p>Status: {project.status}</p>
        <p>Start Date: {project.start_date}</p>
        <p>End Date: {project.end_date}</p>

        {(user.role === 'admin' || user.role === 'manager') && (
          <div className="card">
            <h2>Assign User</h2>
            <div className="form-group">
              <label>Select User:</label>
              <select value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)}>
                <option value="">Choose a user...</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                ))}
              </select>
            </div>
            <button onClick={assignUser} className="btn">Assign User</button>
          </div>
        )}

        <h2>Team Members</h2>
        {project.assignments.map(assignment => (
          <div key={assignment.id} className="card" style={{ marginBottom: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3>{assignment.name} ({assignment.email})</h3>
                <div className="progress-bar" style={{ margin: '10px 0' }}>
                  <div
                    className="progress-fill"
                    style={{ width: `${assignment.progress_percentage || 0}%` }}
                  ></div>
                </div>
                <p>Progress: {assignment.progress_percentage || 0}%</p>
                {assignment.notes && <p>Notes: {assignment.notes}</p>}
                <p>Last Updated: {assignment.progress_updated_at ? new Date(assignment.progress_updated_at).toLocaleDateString() : 'Never'}</p>
              </div>
              {(user.role === 'admin' || user.role === 'manager') && (
                <button onClick={() => removeUser(assignment.user_id)} className="btn btn-danger" style={{ height: 'fit-content' }}>
                  Remove
                </button>
              )}
            </div>
          </div>
        ))}

        {project.assignments.some(a => a.user_id === user.id) && (
          <div className="card">
            <h2>Update Your Progress</h2>
            <div className="form-group">
              <label>Progress (%):</label>
              <input
                type="number"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => setProgress(parseInt(e.target.value))}
              />
            </div>
            <div className="form-group">
              <label>Notes:</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows="4"
              />
            </div>
            <button onClick={updateProgress} className="btn">Update Progress</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectDetail;