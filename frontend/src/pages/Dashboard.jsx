import { useContext, useEffect, useState } from 'react';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import AddExpenseForm from '../components/AddExpenseForm';
import BudgetManager from '../components/BudgetManager';
import IncomeTracker from '../components/IncomeTracker';
import AlertNotifications from '../components/AlertNotifications';
import { Navbar, Container, Nav, Button, Card, Row, Col, ButtonGroup, ListGroup, Badge, Tabs, Tab } from 'react-bootstrap';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion } from 'framer-motion';
import { FaWallet, FaSignOutAlt, FaChartPie, FaList, FaRupeeSign, FaMoneyBillWave } from 'react-icons/fa';

const Dashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [expenses, setExpenses] = useState([]);
    const [budgets, setBudgets] = useState([]);
    const [incomeSummary, setIncomeSummary] = useState({ total: 0 });
    const [view, setView] = useState('daily'); // 'daily' or 'monthly'
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        if (!user) {
            navigate('/login');
        } else {
            fetchExpenses();
            fetchBudgets();
            fetchIncomeSummary();
        }
    }, [user, navigate]);

    const fetchExpenses = async () => {
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };
            const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/expenses`, config);
            setExpenses(data);
        } catch (error) {
            console.error('Error fetching expenses:', error);
        }
    };

    const fetchBudgets = async () => {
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

    const fetchIncomeSummary = async () => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` }
            };
            const { data } = await axios.get(`${import.meta.env.VITE_API_URL}/income/summary?view=monthly`, config);
            setIncomeSummary(data);
        } catch (error) {
            console.error('Error fetching income summary:', error);
        }
    };

    const filteredExpenses = expenses.filter(expense => {
        const expenseDate = new Date(expense.date);
        const today = new Date();

        if (view === 'daily') {
            return expenseDate.toDateString() === today.toDateString();
        } else {
            return expenseDate.getMonth() === today.getMonth() && expenseDate.getFullYear() === today.getFullYear();
        }
    });

    const totalAmount = filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);

    // Prepare data for Pie Chart
    const categoryData = filteredExpenses.reduce((acc, curr) => {
        const existing = acc.find(item => item.name === curr.category);
        if (existing) {
            existing.value += curr.amount;
        } else {
            acc.push({ name: curr.category, value: curr.amount });
        }
        return acc;
    }, []);

    const COLORS = ['#bb86fc', '#03dac6', '#cf6679', '#ffb74d', '#4fc3f7'];

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    return (
        <div className="min-vh-100">
            <Navbar expand="lg" className="navbar-premium mb-4 sticky-top" variant="dark">
                <Container>
                    <Navbar.Brand href="#" className="fw-bold d-flex align-items-center" style={{ color: 'var(--primary-color)' }}>
                        <FaWallet className="me-2" /> Expense Tracker
                    </Navbar.Brand>
                    <Navbar.Toggle aria-controls="basic-navbar-nav" />
                    <Navbar.Collapse id="basic-navbar-nav" className="justify-content-end">
                        <Nav className="align-items-center mt-3 mt-lg-0">
                            <div className="me-3">
                                <AlertNotifications budgets={budgets} onRefresh={fetchBudgets} />
                            </div>
                            <span className="me-3 text-muted fw-medium">Welcome, {user?.username}</span>
                            <Button variant="outline-danger" size="sm" onClick={logout} className="d-flex align-items-center rounded-pill px-3">
                                <FaSignOutAlt className="me-2" /> Logout
                            </Button>
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>

            <Container>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    {/* Summary Cards */}
                    <Row className="mb-4">
                        <Col md={4} className="mb-3">
                            <Card className="stat-card border-0 shadow h-100">
                                <Card.Body className="text-center">
                                    <FaMoneyBillWave className="mb-2" size={30} style={{ color: '#03dac6' }} />
                                    <h6 className="text-muted mb-2">Monthly Income</h6>
                                    <h4 className="fw-bold mb-0" style={{ color: '#03dac6' }}>{formatCurrency(incomeSummary.total)}</h4>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col md={4} className="mb-3">
                            <Card className="stat-card border-0 shadow h-100">
                                <Card.Body className="text-center">
                                    <FaRupeeSign className="mb-2" size={30} style={{ color: '#cf6679' }} />
                                    <h6 className="text-muted mb-2">Monthly Expenses</h6>
                                    <h4 className="fw-bold mb-0" style={{ color: '#cf6679' }}>{formatCurrency(totalAmount)}</h4>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col md={4} className="mb-3">
                            <Card className="stat-card border-0 shadow h-100">
                                <Card.Body className="text-center">
                                    <FaWallet className="mb-2" size={30} style={{ color: incomeSummary.total - totalAmount >= 0 ? '#03dac6' : '#cf6679' }} />
                                    <h6 className="text-muted mb-2">Net Balance</h6>
                                    <h4 className="fw-bold mb-0" style={{ color: incomeSummary.total - totalAmount >= 0 ? '#03dac6' : '#cf6679' }}>
                                        {formatCurrency(incomeSummary.total - totalAmount)}
                                    </h4>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>

                    {/* Tabs for different sections */}
                    <Tabs
                        activeKey={activeTab}
                        onSelect={(k) => setActiveTab(k)}
                        className="mb-4 custom-tabs"
                    >
                        <Tab eventKey="overview" title="Overview">
                            <Row className="mb-4">
                                <Col lg={4} className="mb-4 mb-lg-0">
                                    <AddExpenseForm onExpenseAdded={() => { fetchExpenses(); fetchBudgets(); }} />
                                </Col>

                                <Col lg={8}>
                                    <Row className="mb-4 align-items-center">
                                        <Col md={6} className="text-center text-md-start mb-3 mb-md-0">
                                            <ButtonGroup className="shadow-sm rounded-pill bg-dark p-1 border border-secondary">
                                                <Button
                                                    variant={view === 'daily' ? 'primary' : 'dark'}
                                                    onClick={() => setView('daily')}
                                                    className={`rounded-pill border-0 px-4 fw-medium ${view === 'daily' ? 'premium-btn' : 'text-muted'}`}
                                                >
                                                    Daily
                                                </Button>
                                                <Button
                                                    variant={view === 'monthly' ? 'primary' : 'dark'}
                                                    onClick={() => setView('monthly')}
                                                    className={`rounded-pill border-0 px-4 fw-medium ${view === 'monthly' ? 'premium-btn' : 'text-muted'}`}
                                                >
                                                    Monthly
                                                </Button>
                                            </ButtonGroup>
                                        </Col>
                                        <Col md={6} className="text-center text-md-end">
                                            <Card className="stat-card d-inline-block px-4 py-3 rounded-4 border-0 shadow w-100 w-md-auto">
                                                <h6 className="m-0 opacity-75">Total Expenses</h6>
                                                <h3 className="m-0 fw-bold">{formatCurrency(totalAmount)}</h3>
                                            </Card>
                                        </Col>
                                    </Row>

                                    <Row>
                                        <Col md={12} className="mb-4">
                                            <Card className="premium-card border-0 h-100">
                                                <Card.Body>
                                                    <h5 className="mb-4 fw-bold text-muted d-flex align-items-center">
                                                        <FaChartPie className="me-2" /> Expense Breakdown
                                                    </h5>
                                                    <div style={{ height: '300px', width: '100%' }}>
                                                        {categoryData.length > 0 ? (
                                                            <ResponsiveContainer>
                                                                <PieChart>
                                                                    <Pie
                                                                        data={categoryData}
                                                                        cx="50%"
                                                                        cy="50%"
                                                                        innerRadius={60}
                                                                        outerRadius={80}
                                                                        fill="#8884d8"
                                                                        paddingAngle={5}
                                                                        dataKey="value"
                                                                        stroke="none"
                                                                    >
                                                                        {categoryData.map((entry, index) => (
                                                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                                        ))}
                                                                    </Pie>
                                                                    <Tooltip
                                                                        formatter={(value) => formatCurrency(value)}
                                                                        contentStyle={{ backgroundColor: '#1e1e1e', border: '1px solid #333', borderRadius: '8px', color: '#fff' }}
                                                                        itemStyle={{ color: '#fff' }}
                                                                    />
                                                                    <Legend />
                                                                </PieChart>
                                                            </ResponsiveContainer>
                                                        ) : (
                                                            <div className="d-flex align-items-center justify-content-center h-100 text-muted">
                                                                No data to display
                                                            </div>
                                                        )}
                                                    </div>
                                                </Card.Body>
                                            </Card>
                                        </Col>
                                    </Row>

                                    <Card className="premium-card border-0">
                                        <Card.Body>
                                            <h5 className="mb-4 fw-bold text-muted d-flex align-items-center">
                                                <FaList className="me-2" /> Recent Transactions
                                            </h5>
                                            <ListGroup variant="flush">
                                                {filteredExpenses.map((expense, index) => (
                                                    <motion.div
                                                        key={expense._id}
                                                        initial={{ opacity: 0, x: -20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: index * 0.1 }}
                                                    >
                                                        <ListGroup.Item className="d-flex justify-content-between align-items-center border-0 border-bottom py-3 px-0" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                                                            <div className="d-flex align-items-center">
                                                                <div className="rounded-circle bg-dark p-3 me-3 text-primary border border-secondary">
                                                                    <FaRupeeSign />
                                                                </div>
                                                                <div>
                                                                    <h6 className="mb-1 fw-bold text-light">{expense.title}</h6>
                                                                    <small className="text-muted">
                                                                        {new Date(expense.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} • <Badge bg="dark" text="light" className="border border-secondary">{expense.category}</Badge>
                                                                    </small>
                                                                </div>
                                                            </div>
                                                            <span className="fw-bold fs-5 text-danger">
                                                                - {formatCurrency(expense.amount)}
                                                            </span>
                                                        </ListGroup.Item>
                                                    </motion.div>
                                                ))}
                                                {filteredExpenses.length === 0 && <p className="text-muted text-center py-3">No expenses found for this period.</p>}
                                            </ListGroup>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            </Row>
                        </Tab>

                        <Tab eventKey="budget" title="Budget">
                            <Row>
                                <Col lg={12}>
                                    <BudgetManager onBudgetChange={fetchBudgets} />
                                </Col>
                            </Row>
                        </Tab>

                        <Tab eventKey="income" title="Income">
                            <Row>
                                <Col lg={12}>
                                    <IncomeTracker onIncomeChange={fetchIncomeSummary} />
                                </Col>
                            </Row>
                        </Tab>
                    </Tabs>
                </motion.div>
            </Container>
        </div>
    );
};

export default Dashboard;
