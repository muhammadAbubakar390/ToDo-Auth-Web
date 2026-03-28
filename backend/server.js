const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const nodemailer = require('nodemailer');
const cron = require('node-cron');
const Task = require('./models/Task');
const User = require('./models/User');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Connect to MongoDB
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/todo-auth-app';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    // Email Configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Deadline Reminder Cron Job (Runs every 10 minutes)
cron.schedule('*/10 * * * *', async () => {
  try {
    const now = new Date();
    const fiveHoursLater = new Date(now.getTime() + 5 * 60 * 60 * 1000);

    const tasks = await Task.find({
      deadline: { $lte: fiveHoursLater, $gt: now },
      completed: false,
      reminded: false
    }).populate('userId');

    for (const task of tasks) {
      if (task.userId && task.userId.email) {
        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: task.userId.email,
          subject: `🕰️ Task Reminder: ${task.title}`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
              <h2 style="color: #8b5cf6;">Task Reminder</h2>
              <p>Hello <strong>${task.userId.username}</strong>,</p>
              <p>This is a reminder that your task <strong>"${task.title}"</strong> is due in less than 5 hours!</p>
              <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p><strong>Category:</strong> ${task.category}</p>
                <p><strong>Deadline:</strong> ${task.deadline.toLocaleString()}</p>
              </div>
              <p>Go to your dashboard to complete it now!</p>
            </div>
          `
        };

        await transporter.sendMail(mailOptions);
        task.reminded = true;
        await task.save();
        console.log(`Email reminder sent to ${task.userId.email} for task: ${task.title}`);
      }
    }
  } catch (err) {
    console.error('Error in deadline cron job:', err);
  }
});

  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB', err);
  });

// Only listen if running locally
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
