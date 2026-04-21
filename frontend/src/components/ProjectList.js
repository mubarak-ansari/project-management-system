import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Navbar from './Navbar';

const ProjectList = () => {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await axios.get('/api/projects');
      setProjects(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  return (
    <div>
      <Navbar />
      <div style={{ padding: '20px' }}>
        <h1>Projects</h1>
        <div className="project-list">
          {projects.map(project => (
            <div key={project.id} className="card" style={{ width: '300px' }}>
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <p>Status: {project.status}</p>
              <p>Start: {project.start_date}</p>
              <p>End: {project.end_date}</p>
              <Link to={`/projects/${project.id}`} className="btn">View Details</Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProjectList;