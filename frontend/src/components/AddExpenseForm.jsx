import { useState, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { Form, Button, Card, Row, Col } from 'react-bootstrap';
import { motion } from 'framer-motion';
import { FaPlusCircle } from 'react-icons/fa';

const AddExpenseForm = ({ onExpenseAdded }) => {
    const { user } = useContext(AuthContext);
    const [formData, setFormData] = useState({
        title: '',
        amount: '',
        category: 'Food',
        date: new Date().toISOString().split('T')[0],
        description: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };
            await axios.post(`${import.meta.env.VITE_API_URL}/expenses`, formData, config);
            onExpenseAdded(); // Refresh list
            setFormData({
                title: '',
                amount: '',
                category: 'Food',
                date: new Date().toISOString().split('T')[0],
                description: ''
            });
        } catch (error) {
            console.error('Error adding expense:', error);
        }
    };

    return (
        <motion.div
            whileHover={{ scale: 1.01 }}
            transition={{ type: "spring", stiffness: 300 }}
        >
            <Card className="premium-card mb-4 border-0 shadow-sm">
                <Card.Body className="p-4">
                    <h4 className="mb-4 fw-bold d-flex align-items-center" style={{ color: 'var(--primary-color)' }}>
                        <FaPlusCircle className="me-2" /> Add New Expense
                    </h4>
                    <Form onSubmit={handleSubmit}>
                        <Row>
                            <Col md={12}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="text-muted small fw-bold">TITLE</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleChange}
                                        className="premium-input"
                                        placeholder="e.g. Grocery Shopping"
                                        required
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="text-muted small fw-bold">AMOUNT (₹)</Form.Label>
                                    <Form.Control
                                        type="number"
                                        name="amount"
                                        value={formData.amount}
                                        onChange={handleChange}
                                        className="premium-input"
                                        placeholder="0.00"
                                        required
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="text-muted small fw-bold">CATEGORY</Form.Label>
                                    <Form.Select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        className="premium-input"
                                    >
                                        <option value="Food">Food</option>
                                        <option value="Transport">Transport</option>
                                        <option value="Books">Books</option>
                                        <option value="Entertainment">Entertainment</option>
                                        <option value="Other">Other</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>
                        <Form.Group className="mb-3">
                            <Form.Label className="text-muted small fw-bold">DATE</Form.Label>
                            <Form.Control
                                type="date"
                                name="date"
                                value={formData.date}
                                onChange={handleChange}
                                className="premium-input"
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-4">
                            <Form.Label className="text-muted small fw-bold">DESCRIPTION</Form.Label>
                            <Form.Control
                                as="textarea"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                className="premium-input"
                                rows={2}
                                placeholder="Optional details..."
                            />
                        </Form.Group>
                        <Button type="submit" className="premium-btn w-100">
                            Add Expense
                        </Button>
                    </Form>
                </Card.Body>
            </Card>
        </motion.div>
    );
};

export default AddExpenseForm;
