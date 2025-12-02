import { useState, useEffect, useContext } from 'react';
import { Card, Form, Button, ProgressBar, ListGroup, Badge, Row, Col, Alert } from 'react-bootstrap';
import { FaChartLine, FaPlus, FaTrash } from 'react-icons/fa';
import axios from 'axios';
import AuthContext from '../context/AuthContext';

const BudgetManager = ({ onBudgetChange }) => {
    const { user } = useContext(AuthContext);
    const [budgets, setBudgets] = useState([]);
    const [category, setCategory] = useState('Food');
    const [monthlyLimit, setMonthlyLimit] = useState('');
    const [loading, setLoading] = useState(false);

    const categories = ['Food', 'Transport', 'Books', 'Entertainment', 'Other'];

    useEffect(() => {
        if (user) {
            fetchBudgets();
        }
    }, [user]);

    const fetchBudgets = async () => {
        if (!user) return;
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` }
            };
            const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/budgets/current`, config);
            setBudgets(data);
        } catch (error) {
            console.error('Error fetching budgets:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user || !monthlyLimit || monthlyLimit <= 0) return;

        setLoading(true);
        try {
            const now = new Date();
            const config = {
                headers: { Authorization: `Bearer ${user.token}` }
            };
            await axios.post(`${import.meta.env.VITE_API_URL}/budgets`, {
                category,
                monthlyLimit: parseFloat(monthlyLimit),
                month: now.getMonth() + 1,
                year: now.getFullYear()
            }, config);

            setMonthlyLimit('');
            fetchBudgets();
            if (onBudgetChange) onBudgetChange();
        } catch (error) {
            console.error('Error creating budget:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!user) return;
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` }
            };
            await axios.delete(`${import.meta.env.VITE_API_URL}/budgets/${id}`, config);
            fetchBudgets();
            if (onBudgetChange) onBudgetChange();
        } catch (error) {
            console.error('Error deleting budget:', error);
        }
    };

    const getProgressVariant = (status) => {
        if (status === 'exceeded') return 'danger';
        if (status === 'warning') return 'warning';
        return 'success';
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    return (
        <Card className="premium-card border-0 h-100">
            <Card.Body>
                <h5 className="mb-4 fw-bold text-muted d-flex align-items-center">
                    <FaChartLine className="me-2" /> Budget Manager
                </h5>

                <Form onSubmit={handleSubmit} className="mb-4">
                    <Row>
                        <Col md={5} className="mb-3 mb-md-0">
                            <Form.Select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="premium-input"
                            >
                                {categories.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </Form.Select>
                        </Col>
                        <Col md={5} className="mb-3 mb-md-0">
                            <Form.Control
                                type="number"
                                placeholder="Monthly limit (₹)"
                                value={monthlyLimit}
                                onChange={(e) => setMonthlyLimit(e.target.value)}
                                className="premium-input"
                                min="0"
                                step="100"
                            />
                        </Col>
                        <Col md={2}>
                            <Button
                                type="submit"
                                className="premium-btn w-100"
                                disabled={loading}
                            >
                                <FaPlus />
                            </Button>
                        </Col>
                    </Row>
                </Form>

                {budgets.length > 0 ? (
                    <ListGroup variant="flush">
                        {budgets.map((budget) => (
                            <ListGroup.Item
                                key={budget._id}
                                className="border-0 border-bottom px-0 py-3"
                                style={{ borderColor: 'rgba(255,255,255,0.05)' }}
                            >
                                <div className="d-flex justify-content-between align-items-center mb-2">
                                    <div>
                                        <h6 className="mb-1 fw-bold text-light">{budget.category}</h6>
                                        <small className="text-muted">
                                            {formatCurrency(budget.spent)} / {formatCurrency(budget.monthlyLimit)}
                                        </small>
                                    </div>
                                    <div className="d-flex align-items-center gap-3">
                                        <Badge
                                            bg={budget.status === 'exceeded' ? 'danger' : budget.status === 'warning' ? 'warning' : 'success'}
                                            className="px-3 py-2"
                                        >
                                            {budget.percentage.toFixed(0)}%
                                        </Badge>
                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={() => handleDelete(budget._id)}
                                        >
                                            <FaTrash />
                                        </Button>
                                    </div>
                                </div>
                                <ProgressBar
                                    now={budget.percentage}
                                    variant={getProgressVariant(budget.status)}
                                    className="budget-progress"
                                    style={{ height: '8px' }}
                                />
                                {budget.status === 'exceeded' && (
                                    <Alert variant="danger" className="mt-2 mb-0 py-2 px-3 small">
                                        ⚠️ Budget exceeded by {formatCurrency(budget.spent - budget.monthlyLimit)}
                                    </Alert>
                                )}
                                {budget.status === 'warning' && (
                                    <Alert variant="warning" className="mt-2 mb-0 py-2 px-3 small">
                                        ⚠️ Approaching budget limit! {formatCurrency(budget.remaining)} remaining
                                    </Alert>
                                )}
                            </ListGroup.Item>
                        ))}
                    </ListGroup>
                ) : (
                    <p className="text-muted text-center py-3">No budgets set for this month.</p>
                )}
            </Card.Body>
        </Card>
    );
};

export default BudgetManager;
