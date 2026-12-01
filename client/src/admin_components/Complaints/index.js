import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import Sidebar from '../Sidebar';
import API_BASE_URL from '../../config/api';

// Styled components
const MainContainer = styled.div`
  display:flex;
`;

const AdminContent = styled.div`
margin-top:10vh;
  text-align: center;
`;

const ComplaintCard = styled.div`
  width: 100%;
  box-shadow: 0 0 20px #bbbbbb;
  margin-bottom: 1.5rem;
  padding: 1.5rem;
`;

const CardTitle = styled.h5`
  font-weight: bold;
  font-size: 20px;
`;

const CardText = styled.p`
  font-weight: bold;
  font-size: 20px;
`;

const StatusButtons = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const StatusButton = styled.button`
  &.btn-success {
    background-color: #28a745;
  }
  &.btn-warning {
    background-color: #ffc107;
  }
`;

const SelectAgentContainer = styled.div`
  display: flex;
`;

// Component
const Complaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [agents, setAgents] = useState([]);
  const [selectedAgents, setSelectedAgents] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [draftStatus, setDraftStatus] = useState('pending');

  const history = useNavigate();

  const fetchComplaints = () => {
    fetch(`${API_BASE_URL}/api/complaints`)
      .then((response) => response.json())
      .then((data) => {
        setComplaints(data);
      })
      .catch((error) => {
        console.error('Error fetching complaints:', error);
      });
  };

  useEffect(() => {
    const token = localStorage.getItem('adminJwtToken');
    if (!token) {
      history('/login');
    } else {
      fetchComplaints();

      // Fetch agents
      fetch(`${API_BASE_URL}/api/users`)
        .then((response) => response.json())
        .then((data) => {
          const agentList = data.filter((user) => user.type === 'agent');
          setAgents(agentList);
        })
        .catch((error) => {
          console.error('Error fetching agents:', error);
        });
    }
  }, [history]);

  const onSubmitStatus = (id, status) => {
    fetch(`${API_BASE_URL}/api/complaints/${id}/update-status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    })
      .then((response) => response.json())
      .then(() => {
        setEditingId(null);
        fetchComplaints();
      })
      .catch((error) => {
        console.error('Error updating status:', error);
      });
  };

  const onAssign = (customerId, complaintId, selectedAgentId) => {
    if (!selectedAgentId) {
      alert('Please select an agent');
      return;
    }

    const details = {
      customerId,
      complaintId,
      agentId: selectedAgentId,
    };

    fetch(`${API_BASE_URL}/api/agents`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(details),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to assign complaint');
        }
        return response.json();
      })
      .then(() => {
        alert('Complaint Assigned Successfully!');
        setSelectedAgents((prev) => ({ ...prev, [complaintId]: '' }));
        fetchComplaints();
      })
      .catch((error) => {
        console.error('Error assigning complaint:', error);
        alert('Error assigning complaint');
      });
  };

  return (
    <MainContainer>
      <Sidebar/>
        <div className='w-100' style={{marginTop:'10vh',height:'90vh',overflow:'auto'}}>
          {complaints.length === 0 && (
            <MainContainer>
              <AdminContent>
                <h2>No Complaints</h2>
                <p>
                  Welcome to the Admin section. Currently, there are no complaints to display.
                </p>
                {/* Add more content specific to the admin section here */}
              </AdminContent>
            </MainContainer>
          )}

          {complaints.length !== 0 && (
            <div className="container p-4">
              <div className="row">
                <div className="col-md-12">
                  <h2 style={{ fontWeight: 'bold' }}>All Complaints</h2>
                </div>
              </div>
              <div className="row">
                {complaints.map((complaint) => (
                  <div className="col-12 col-md-6" key={complaint._id}>
                    <ComplaintCard>
                      <div className="card-body text-start">
                        <CardTitle>
                          <span style={{ fontWeight: 'bold', fontSize: '20px' }}>Id:</span> {complaint._id}
                        </CardTitle>
                        <CardText>
                          <span style={{ fontWeight: 'bold', fontSize: '20px' }}>Complaint:</span>{' '}
                          {complaint.complaintDetails}
                        </CardText>
                        <CardText>
                          <span style={{ fontWeight: 'bold', fontSize: '20px' }}>Date:</span>{' '}
                          {new Date(complaint.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </CardText>
                        <StatusButtons>
                          {editingId !== complaint._id && (
                            <>
                              <CardText>
                                <span style={{ fontWeight: 'bold', fontSize: '20px' }}>Status:</span>{' '}
                                {complaint.status}
                              </CardText>
                              {complaint.status === 'pending' && (
                                <StatusButton
                                  className="btn btn-warning"
                                  onClick={() => {
                                    setEditingId(complaint._id);
                                    setDraftStatus(complaint.status);
                                  }}
                                >
                                  Change Status
                                </StatusButton>
                              )}
                              {complaint.status === 'solved' && (
                                <StatusButton className="btn btn-success" disabled={true}>
                                  Completed
                                </StatusButton>
                              )}
                            </>
                          )}

                          {editingId === complaint._id && (
                            <div>
                              <select
                                className="form-select"
                                value={draftStatus}
                                onChange={(e) => setDraftStatus(e.target.value)}
                              >
                                <option value="pending">Pending</option>
                                <option value="solved">Solved</option>
                              </select>
                              <StatusButton
                                className="btn btn-primary mt-2"
                                onClick={() => onSubmitStatus(complaint._id, draftStatus)}
                              >
                                Submit
                              </StatusButton>
                            </div>
                          )}
                        </StatusButtons>

                        <CardText>
                          <span style={{ fontWeight: 'bold', fontSize: '20px' }}>Agent Id:</span> {complaint.agent}
                        </CardText>
                        {complaint.agent === ' ' && <label>Select Agent</label>}
                        {complaint.agent === ' ' && (
                          <SelectAgentContainer>
                            <select
                              className="form-select"
                              value={selectedAgents[complaint._id] || ''}
                              onChange={(e) =>
                                setSelectedAgents((prev) => ({
                                  ...prev,
                                  [complaint._id]: e.target.value,
                                }))
                              }
                            >
                              <option value="">Select an Agent</option>
                              {agents.map((agent) => (
                                <option key={agent._id} value={agent._id}>
                                  {agent.firstname}
                                </option>
                              ))}
                            </select>
                            <StatusButton
                              className="btn btn-primary"
                              onClick={() =>
                                onAssign(
                                  complaint.customer,
                                  complaint._id,
                                  selectedAgents[complaint._id]
                                )
                              }
                            >
                              Assign
                            </StatusButton>
                          </SelectAgentContainer>
                        )}
                        {complaint.agent !== ' ' && (
                          <StatusButton
                            className="btn btn-primary"
                            disabled={true}
                          >
                            Assigned to Agent
                          </StatusButton>
                        )}
                      </div>
                    </ComplaintCard>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
    </MainContainer>
  );
}

export default Complaints;
