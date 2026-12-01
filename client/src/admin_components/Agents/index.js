import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../Sidebar';
import API_BASE_URL from '../../config/api';

const AdminAgents = () => {
  const [agents, setAgents] = useState([]);

  const history = useNavigate();

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/users`)
      .then((response) => response.json())
      .then((data) => {
        const agentList = data.filter((user) => user.type === 'agent');
        setAgents(agentList);
      })
      .catch((error) => {
        console.error('Error fetching agents:', error);
      });
  }, [history]);

  return (
    <div className='d-flex'>
      <Sidebar />
      <div className='w-100' style={{height:'90vh',marginTop:'10vh'}}>
        {agents.length === 0 && (
          <div className="main-container">
            <div className="admin-content">
              <h2>No Agents</h2>
              <p>
                Welcome to the Admin section. Currently, there are no agents to display.
              </p>
              {/* Add more content specific to the admin section here */}
            </div>
          </div>
        )}

        {agents.length !== 0 && (
          <div className="container-fluid p-4 w-100">
            <h2 style={{ fontSize: '26px', fontFamily: 'Roboto', fontWeight: 'bold' }}>
              Agents
            </h2>
            <div className="row">
              {agents.map((item) => (
                <div className="col-md-6 col-sm-12" key={item.username}>
                  <div className="card mb-4">
                    <div className="card-body">
                      <h5 className="card-title" style={{ fontWeight: 'bold' }}>
                        Name: {item.username}
                      </h5>
                      <button className="btn btn-success" onClick={() => history('/admin/complaints')}>
                        Assign Complaint
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminAgents;
