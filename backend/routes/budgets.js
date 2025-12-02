const express = require('express');
const router = express.Router();
const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
const { protect } = require('../middleware/authMiddleware');

// @route   POST /api/budgets
// @desc    Create or update budget
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { category, monthlyLimit, month, year } = req.body;

        // Check if budget already exists for this category, month, and year
        let budget = await Budget.findOne({
            user: req.user._id,
            category,
            month,
            year
        });

        if (budget) {
            // Update existing budget
            budget.monthlyLimit = monthlyLimit;
            await budget.save();
        } else {
            // Create new budget
            budget = await Budget.create({
                user: req.user._id,
                category,
                monthlyLimit,
                month,
                year
            });
        }

        res.status(201).json(budget);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @route   GET /api/budgets
// @desc    Get all budgets for user
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const budgets = await Budget.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(budgets);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/budgets/current
// @desc    Get current month's budgets with spending status
// @access  Private
router.get('/current', protect, async (req, res) => {
    try {
        const now = new Date();
        const currentMonth = now.getMonth() + 1;
        const currentYear = now.getFullYear();

        // Get budgets for current month
        const budgets = await Budget.find({
            user: req.user._id,
            month: currentMonth,
            year: currentYear
        });

        // Get expenses for current month
        const startOfMonth = new Date(currentYear, currentMonth - 1, 1);
        const endOfMonth = new Date(currentYear, currentMonth, 0, 23, 59, 59);

        const expenses = await Expense.find({
            user: req.user._id,
            date: { $gte: startOfMonth, $lte: endOfMonth }
        });

        // Calculate spending per category
        const categorySpending = expenses.reduce((acc, expense) => {
            acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
            return acc;
        }, {});

        // Combine budget data with spending
        const budgetStatus = budgets.map(budget => {
            const spent = categorySpending[budget.category] || 0;
            const percentage = (spent / budget.monthlyLimit) * 100;

            let status = 'safe';
            if (percentage >= 100) status = 'exceeded';
            else if (percentage >= 80) status = 'warning';

            return {
                ...budget.toObject(),
                spent,
                remaining: Math.max(0, budget.monthlyLimit - spent),
                percentage: Math.min(100, percentage),
                status
            };
        });

        res.json(budgetStatus);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   DELETE /api/budgets/:id
// @desc    Delete budget
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const budget = await Budget.findById(req.params.id);

        if (!budget) {
            return res.status(404).json({ message: 'Budget not found' });
        }

        // Check if budget belongs to user
        if (budget.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await budget.deleteOne();
        res.json({ message: 'Budget removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
