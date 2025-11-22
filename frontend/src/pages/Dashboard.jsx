import { useContext, useEffect, useState } from 'react';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import AddExpenseForm from '../components/AddExpenseForm';

const Dashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [expenses, setExpenses] = useState([]);
    const [view, setView] = useState('daily'); // 'daily' or 'monthly'

    useEffect(() => {
        if (!user) {
            navigate('/login');
        } else {
            fetchExpenses();
        }
    }, [user, navigate]);

    const fetchExpenses = async () => {
        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                },
            };
            const { data } = await axios.get('http://localhost:5000/api/expenses', config);
            setExpenses(data);
        } catch (error) {
            console.error('Error fetching expenses:', error);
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

    return (
        <div className="min-h-screen bg-gray-100">
            <nav className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <h1 className="text-xl font-bold text-gray-800">Expense Tracker</h1>
                        </div>
                        <div className="flex items-center">
                            <span className="mr-4 text-gray-600">Welcome, {user?.username}</span>
                            <button
                                onClick={logout}
                                className="px-4 py-2 text-sm text-red-600 border border-red-600 rounded hover:bg-red-50"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    <AddExpenseForm onExpenseAdded={fetchExpenses} />

                    <div className="flex justify-between items-center mb-6">
                        <div className="space-x-4">
                            <button
                                onClick={() => setView('daily')}
                                className={`px-4 py-2 rounded ${view === 'daily' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700'}`}
                            >
                                Daily
                            </button>
                            <button
                                onClick={() => setView('monthly')}
                                className={`px-4 py-2 rounded ${view === 'monthly' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700'}`}
                            >
                                Monthly
                            </button>
                        </div>
                        <div className="text-xl font-bold">
                            Total: ${totalAmount.toFixed(2)}
                        </div>
                    </div>

                    <div className="bg-white overflow-hidden shadow rounded-lg">
                        <div className="px-4 py-5 sm:p-6">
                            <h2 className="text-lg font-medium text-gray-900 mb-4">
                                {view === 'daily' ? "Today's Expenses" : "Monthly Summary"}
                            </h2>
                            <ul className="divide-y divide-gray-200">
                                {filteredExpenses.map((expense) => (
                                    <li key={expense._id} className="py-4 flex justify-between items-center">
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">{expense.title}</p>
                                            <p className="text-xs text-gray-500">{new Date(expense.date).toLocaleDateString()} - {expense.category}</p>
                                        </div>
                                        <div className="text-sm font-bold text-gray-900">
                                            ${expense.amount}
                                        </div>
                                    </li>
                                ))}
                                {filteredExpenses.length === 0 && <p className="text-gray-500">No expenses found for this period.</p>}
                            </ul>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
