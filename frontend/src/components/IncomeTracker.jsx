import { useState, useEffect, useContext } from 'react';
import { Card, Form, Button, ListGroup, Badge, Row, Col } from 'react-bootstrap';
import { FaMoneyBillWave, FaPlus, FaTrash } from 'react-icons/fa';
import axios from 'axios';
import AuthContext from '../context/AuthContext';

const IncomeTracker = ({ onIncomeChange }) => {
    const { user } = useContext(AuthContext);
    const [incomes, setIncomes] = useState([]);
    const [summary, setSummary] = useState({ total: 0, bySource: [] });
    const [source, setSource] = useState('Allowance');
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [isRecurring, setIsRecurring] = useState(false);
    const [loading, setLoading] = useState(false);

    const sources = ['Allowance', 'Part-time Job', 'Scholarship', 'Freelance', 'Gift', 'Other'];

    useEffect(() => {
        if (user) {
            fetchIncomes();
            fetchSummary();
        }
    }, [user]);

    const fetchIncomes = async () => {
        if (!user) return;
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` }
            };
            const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/income`, config);
            setIncomes(data.slice(0, 5)); // Show only recent 5
        } catch (error) {
            console.error('Error fetching incomes:', error);
        }
    };

    const fetchSummary = async () => {
        if (!user) return;
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` }
            };
            const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/income/summary?view=monthly`, config);
            setSummary(data);
        } catch (error) {
            console.error('Error fetching summary:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user || !amount || amount <= 0) return;

        setLoading(true);
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` }
            };
            await axios.post(`${import.meta.env.VITE_API_URL}/income`, {
                source,
                amount: parseFloat(amount),
                description,
                isRecurring
            }, config);

            setAmount('');
            setDescription('');
            setIsRecurring(false);
            fetchIncomes();
            fetchSummary();
            if (onIncomeChange) onIncomeChange();
        } catch (error) {
            console.error('Error adding income:', error);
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
            await axios.delete(`${import.meta.env.VITE_API_URL}/income/${id}`, config);
            fetchIncomes();
            fetchSummary();
            if (onIncomeChange) onIncomeChange();
        } catch (error) {
            console.error('Error deleting income:', error);
        }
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
                <h5 className="mb-3 fw-bold text-muted d-flex align-items-center">
                    <FaMoneyBillWave className="me-2" /> Income Tracker
                </h5>

                <div className="mb-4 p-3 rounded-3" style={{ backgroundColor: 'rgba(3, 218, 198, 0.1)', border: '1px solid rgba(3, 218, 198, 0.3)' }}>
                    <small className="text-muted d-block mb-1">Monthly Income</small>
                    <h4 className="mb-0 fw-bold" style={{ color: '#03dac6' }}>
                        {formatCurrency(summary.total)}
                    </h4>
                </div>

                <Form onSubmit={handleSubmit} className="mb-4">
                    <Row className="mb-2">
                        <Col md={6} className="mb-2">
                            <Form.Select
                                value={source}
                                onChange={(e) => setSource(e.target.value)}
                                className="premium-input"
                            >
                                {sources.map(src => (
                                    <option key={src} value={src}>{src}</option>
                                ))}
                            </Form.Select>
                        </Col>
                        <Col md={6} className="mb-2">
                            <Form.Control
                                type="number"
                                placeholder="Amount (₹)"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="premium-input"
                                min="0"
                                step="100"
                            />
                        </Col>
                    </Row>
                    <Row className="mb-2">
                        <Col md={12} className="mb-2">
                            <Form.Control
                                type="text"
                                placeholder="Description (optional)"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="premium-input"
                            />
                        </Col>
                    </Row>
                    <Row>
                        <Col md={8} className="mb-2">
                            <Form.Check
                                type="checkbox"
                                label="Recurring income"
                                checked={isRecurring}
                                onChange={(e) => setIsRecurring(e.target.checked)}
                                className="text-muted"
                            />
                        </Col>
                        <Col md={4}>
                            <Button
                                type="submit"
                                className="premium-btn w-100"
                                disabled={loading}
                            >
                                <FaPlus className="me-2" /> Add
                            </Button>
                        </Col>
                    </Row>
                </Form>

                <h6 className="mb-3 text-muted">Recent Income</h6>
                {incomes.length > 0 ? (
                    <ListGroup variant="flush">
                        {incomes.map((income) => (
                            <ListGroup.Item
                                key={income._id}
                                className="d-flex justify-content-between align-items-center border-0 border-bottom px-0 py-3"
                                style={{ borderColor: 'rgba(255,255,255,0.05)' }}
                            >
                                <div>
                                    <h6 className="mb-1 fw-bold text-light">{income.source}</h6>
                                    <small className="text-muted">
                                        {new Date(income.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                        {income.isRecurring && <Badge bg="info" className="ms-2">Recurring</Badge>}
                                    </small>
                                </div>
                                <div className="d-flex align-items-center gap-3">
                                    <span className="fw-bold fs-6" style={{ color: '#03dac6' }}>
                                        + {formatCurrency(income.amount)}
                                    </span>
                                    <Button
                                        variant="outline-danger"
                                        size="sm"
                                        onClick={() => handleDelete(income._id)}
                                    >
                                        <FaTrash />
                                    </Button>
                                </div>
                            </ListGroup.Item>
                        ))}
                    </ListGroup>
                ) : (
                    <p className="text-muted text-center py-3">No income entries yet.</p>
                )}
            </Card.Body>
        </Card>
    );
};

export default IncomeTracker;
