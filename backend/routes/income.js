const express = require('express');
const router = express.Router();
const Income = require('../models/Income');
const { protect } = require('../middleware/authMiddleware');

// @route   POST /api/income
// @desc    Add new income
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { source, amount, date, description, isRecurring } = req.body;

        const income = await Income.create({
            user: req.user._id,
            source,
            amount,
            date: date || Date.now(),
            description,
            isRecurring
        });

        res.status(201).json(income);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @route   GET /api/income
// @desc    Get all income entries
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const income = await Income.find({ user: req.user._id }).sort({ date: -1 });
        res.json(income);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/income/summary
// @desc    Get income summary (daily/monthly)
// @access  Private
router.get('/summary', protect, async (req, res) => {
    try {
        const { view = 'monthly' } = req.query;
        const now = new Date();
        let startDate;

        if (view === 'daily') {
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        } else {
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        }

        const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

        const incomeEntries = await Income.find({
            user: req.user._id,
            date: { $gte: startDate, $lte: endDate }
        });

        const total = incomeEntries.reduce((acc, curr) => acc + curr.amount, 0);

        // Group by source
        const bySource = incomeEntries.reduce((acc, curr) => {
            const existing = acc.find(item => item.source === curr.source);
            if (existing) {
                existing.amount += curr.amount;
            } else {
                acc.push({ source: curr.source, amount: curr.amount });
            }
            return acc;
        }, []);

        res.json({
            total,
            bySource,
            entries: incomeEntries
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   DELETE /api/income/:id
// @desc    Delete income entry
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const income = await Income.findById(req.params.id);

        if (!income) {
            return res.status(404).json({ message: 'Income entry not found' });
        }

        // Check if income belongs to user
        if (income.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await income.deleteOne();
        res.json({ message: 'Income entry removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
