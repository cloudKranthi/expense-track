const mongoose = require('mongoose');

const IncomeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    source: {
        type: String,
        required: true,
        enum: ['Allowance', 'Part-time Job', 'Scholarship', 'Freelance', 'Gift', 'Other']
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    date: {
        type: Date,
        default: Date.now
    },
    description: {
        type: String
    },
    isRecurring: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

module.exports = mongoose.model('Income', IncomeSchema);
