import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AgentProtectedRoute = (props) => {
    const { Component } = props;
    const navigate = useNavigate();
    const agentToken = localStorage.getItem('agentToken');
    useEffect(() => {
        if (!agentToken) {
            navigate('/login');
        }
    }, [agentToken, navigate]);
    return <Component />;
};

export default AgentProtectedRoute;
