import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import { Container, Row, Col, Form, Button, Card, Alert } from 'react-bootstrap';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/auth/login`, { email, password });
            login(data);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        }
    };

    return (
        <Container fluid className="min-vh-100 d-flex align-items-center justify-content-center">
            <Row className="w-100 justify-content-center">
                <Col md={6} lg={4}>
                    <Card className="premium-card border-0 p-4">
                        <Card.Body>
                            <div className="text-center mb-4">
                                <h2 className="fw-bold mb-1" style={{ color: 'var(--primary-color)' }}>Welcome Back</h2>
                                <p className="text-muted">Login to manage your expenses</p>
                            </div>
                            {error && <Alert variant="danger" className="py-2">{error}</Alert>}
                            <Form onSubmit={handleSubmit}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="text-muted small fw-bold">EMAIL ADDRESS</Form.Label>
                                    <Form.Control
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="premium-input"
                                        placeholder="name@example.com"
                                        required
                                    />
                                </Form.Group>
                                <Form.Group className="mb-4">
                                    <Form.Label className="text-muted small fw-bold">PASSWORD</Form.Label>
                                    <Form.Control
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="premium-input"
                                        placeholder="••••••••"
                                        required
                                    />
                                </Form.Group>
                                <Button type="submit" className="premium-btn w-100 mb-3">
                                    Login
                                </Button>
                                <div className="text-center">
                                    <span className="text-muted">Don't have an account? </span>
                                    <Link to="/register" className="fw-bold text-decoration-none" style={{ color: 'var(--secondary-color)' }}>Register</Link>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default Login;
