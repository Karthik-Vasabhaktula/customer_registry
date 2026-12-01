import React, { useEffect, useState } from 'react';
import { Container, Form, Button, Card } from 'react-bootstrap';
import { Link, useNavigate, } from 'react-router-dom';
import Cookies from 'js-cookies'
import API_BASE_URL from '../../config/api';

const commonFields = [
    { controlId: 'email', label: 'Email', type: 'email' },
    { controlId: 'password', label: 'Password', type: 'password' },
];

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });

    const navigate = useNavigate();
    const token = Cookies.getItem('jwtToken');
    const adminToken = localStorage.getItem('adminJwtToken');
    const agentToken = localStorage.getItem('agentToken');

    useEffect(() => {
        if (token) {
            navigate('/'); // Redirect to home if token exists
        } else if (adminToken) {
            navigate('/admin/dashboard'); // Redirect to admin if an admin token exists
        }else if (agentToken){
            navigate('/agent/dashboard')
        }
    }, [adminToken, agentToken, navigate, token]);

    // const handleSubmit = async (e) => {
    //     e.preventDefault();
    //     try {
    //         const response = await fetch('http://localhost:5100/login', {
    //             method: 'POST',
    //             headers: {
    //                 'Content-Type': 'application/json',
    //             },
    //             body: JSON.stringify(formData),
    //         });

    //         if (response.ok) {
    //             const data = await response.json();
    //             if (data.token) {
    //                 Cookies.setItem('jwtToken', data.token, { expires: 30 });
    //                 Cookies.setItem('userId', data.user._id);
    //                 Cookies.setItem('userName', data.user.firstname);
    //                 navigate('/');
    //             } else if (data.jwtToken) {
    //                 localStorage.setItem('adminJwtToken', data.jwtToken);
    //                 Cookies.setItem('userId', data.user._id);
    //                 Cookies.setItem('userName', data.user.firstname);
    //                 navigate('/admin/dashboard');
    //             } else if (data.agentToken) {
    //                 Cookies.setItem('userName', data.user.firstname);
    //                 Cookies.setItem('userId', data.user._id);
    //                 localStorage.setItem('agentToken',data.agentToken)
    //                 navigate('/agent/dashboard');
    //             }
    //         } else {
    //             alert("Email or Password didn't match");
    //         }
    //     } catch (error) {
    //         alert('Error during login:', error);
    //     }
    // };

const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
    });

    if (response.ok) {
      const data = await response.json();

      // Save common details
      Cookies.setItem('userId', data.user._id);
      Cookies.setItem('userName', data.user.firstname);

      // Redirect based on role/type
      if (data.user.type === "admin") {
        localStorage.setItem("adminJwtToken", data.token);
        navigate("/admin/dashboard");
      } else if (data.user.type === "agent") {
        localStorage.setItem("agentToken", data.token);
        navigate("/agent/dashboard");
      } else {
        Cookies.setItem("jwtToken", data.token);
        navigate("/");
      }
    } else {
      alert("Email or Password didn't match");
    }
  } catch (error) {
    alert("Error during login: " + error.message);
  }
};


    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prevData) => ({ ...prevData, [name]: value }));
    };

    return (
        <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh', paddingTop: '10vh' }}>
            <Card className="shadow p-4" style={{ width: '400px' }}>
                <Card.Body>
                    <h2 className="mb-4">Login</h2>
                    <Form onSubmit={handleSubmit}>
                        {commonFields.map((field) => (
                            <Form.Group style={{ textAlign: 'start', marginBottom: '10px' }} controlId={field.controlId} key={field.controlId}>
                                <Form.Label>{field.label}</Form.Label>
                                <Form.Control
                                    type={field.type}
                                    placeholder={`Enter ${field.label.toLowerCase()}`}
                                    name={field.controlId}
                                    value={formData[field.controlId]}
                                    onChange={handleInputChange}
                                    required
                                />
                            </Form.Group>
                        ))}
                        <Button type="submit" className="btn-primary w-100 mt-3">Login</Button>
                    </Form>
                    <p >
                        Don't have an account? <Link to="/signup">Sign Up</Link>
                    </p>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default Login;