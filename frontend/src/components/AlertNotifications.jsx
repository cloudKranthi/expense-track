import { useState, useEffect } from 'react';
import { Toast, ToastContainer, Badge } from 'react-bootstrap';
import { FaExclamationTriangle, FaBell } from 'react-icons/fa';

const AlertNotifications = ({ budgets, onRefresh }) => {
    const [alerts, setAlerts] = useState([]);
    const [showToast, setShowToast] = useState(false);

    useEffect(() => {
        if (budgets && budgets.length > 0) {
            const activeAlerts = budgets.filter(b => b.status === 'warning' || b.status === 'exceeded');
            setAlerts(activeAlerts);

            // Show toast if there are new alerts
            if (activeAlerts.length > 0) {
                setShowToast(true);
            }
        }
    }, [budgets]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount);
    };

    const getAlertMessage = (budget) => {
        if (budget.status === 'exceeded') {
            return `${budget.category} budget exceeded by ${formatCurrency(budget.spent - budget.monthlyLimit)}!`;
        } else if (budget.status === 'warning') {
            return `${budget.category} budget at ${budget.percentage.toFixed(0)}%. Only ${formatCurrency(budget.remaining)} left!`;
        }
        return '';
    };

    if (alerts.length === 0) return null;

    return (
        <>
            {/* Alert Badge Indicator */}
            <div className="position-relative d-inline-block">
                <FaBell className="text-warning" size={20} />
                {alerts.length > 0 && (
                    <Badge
                        bg="danger"
                        pill
                        className="position-absolute top-0 start-100 translate-middle"
                        style={{ fontSize: '0.65rem' }}
                    >
                        {alerts.length}
                    </Badge>
                )}
            </div>

            {/* Toast Notifications */}
            <ToastContainer position="top-end" className="p-3" style={{ zIndex: 9999 }}>
                {alerts.map((budget, index) => (
                    <Toast
                        key={budget._id}
                        show={showToast}
                        onClose={() => setShowToast(false)}
                        delay={5000}
                        autohide
                        bg={budget.status === 'exceeded' ? 'danger' : 'warning'}
                        className="mb-2"
                    >
                        <Toast.Header closeButton={index === alerts.length - 1}>
                            <FaExclamationTriangle className="me-2" />
                            <strong className="me-auto">Budget Alert</strong>
                            <small>just now</small>
                        </Toast.Header>
                        <Toast.Body className={budget.status === 'exceeded' ? 'text-white' : 'text-dark'}>
                            {getAlertMessage(budget)}
                        </Toast.Body>
                    </Toast>
                ))}
            </ToastContainer>
        </>
    );
};

export default AlertNotifications;
