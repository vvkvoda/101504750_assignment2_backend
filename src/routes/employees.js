const express = require('express');
const Employee = require('../models/Employee');
const auth = require('../middleware/auth');
const router = express.Router();

// Get all employees
router.get('/', auth, async (req, res) => {
    try {
        const employees = await Employee.find().sort({ createdAt: -1 });
        res.json(employees);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Get employee by ID
router.get('/:id', auth, async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);
        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }
        res.json(employee);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Create new employee
router.post('/', auth, async (req, res) => {
    try {
        const employeeData = {
            ...req.body,
            salary: parseFloat(req.body.salary)
        };

        const employee = await Employee.create(employeeData);
        res.status(201).json(employee);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Employee with this email already exists' });
        }
        res.status(400).json({ message: 'Error creating employee', error: error.message });
    }
});

// Update employee
router.put('/:id', auth, async (req, res) => {
    try {
        const employeeData = { ...req.body };

        if (req.body.salary) {
            employeeData.salary = parseFloat(req.body.salary);
        }

        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            employeeData,
            { new: true, runValidators: true }
        );

        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        res.json(employee);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Employee with this email already exists' });
        }
        res.status(400).json({ message: 'Error updating employee', error: error.message });
    }
});

// Delete employee
router.delete('/:id', auth, async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(req.params.id);
        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }
        res.json({ message: 'Employee deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// Search employees
router.get('/search/:query', auth, async (req, res) => {
    try {
        const { query } = req.params;
        const employees = await Employee.find({
            $or: [
                { department: { $regex: query, $options: 'i' } },
                { position: { $regex: query, $options: 'i' } },
                { first_name: { $regex: query, $options: 'i' } },
                { last_name: { $regex: query, $options: 'i' } }
            ]
        });
        res.json(employees);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

module.exports = router;