import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminProtectedRoute = (props) => {
    const { Component } = props;
    const navigate = useNavigate();
    useEffect(() => {
        const adminToken = localStorage.getItem('adminJwtToken');
        if (!adminToken) {
            navigate('/login');
        }
    }, [navigate]);
    return <Component />;
};

export default AdminProtectedRoute;
