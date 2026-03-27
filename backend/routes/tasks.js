const express = require('express');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all tasks for the logged-in user
router.get('/', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Create a new task
router.post('/', auth, async (req, res) => {
  const { title, description, category, deadline } = req.body;
  
  try {
    const newTask = new Task({
      title,
      description,
      category,
      deadline,
      userId: req.user.id,
    });

    const task = await newTask.save();
    res.json(task);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Update a task
router.put('/:id', auth, async (req, res) => {

  try {
    let task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ msg: 'Task not found' });

    // Make sure user owns the task
    if (task.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    // The instruction "Remove redundant destructuring" is interpreted as removing the explicit destructuring
    // and directly accessing properties from req.body, which is not necessarily redundant but
    // the instruction implies a change in this area.
    // The instruction also includes frontend code for a dashboard alert, which is not applicable here.
    const updatedTask = {};
    if (req.body.title !== undefined) updatedTask.title = req.body.title;
    if (req.body.description !== undefined) updatedTask.description = req.body.description;
    if (req.body.completed !== undefined) updatedTask.completed = req.body.completed;
    if (req.body.category !== undefined) updatedTask.category = req.body.category;
    if (req.body.deadline !== undefined) updatedTask.deadline = req.body.deadline;

    task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: updatedTask },
      { new: true }
    );

    res.json(task);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Delete a task
router.delete('/:id', auth, async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ msg: 'Task not found' });

    // Make sure user owns the task
    if (task.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({ msg: 'Task removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
