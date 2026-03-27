import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, LogOut, CheckCircle2, Circle, Trash2, 
  Calendar, Briefcase, ShoppingCart, Activity, Tag, 
  Search, Filter, ChevronRight, Edit3, User, Camera, Save, X, Menu
} from 'lucide-react';
import '../styles/Dashboard.css';

const CATEGORIES = [
  { name: 'Work', icon: <Briefcase size={16} />, color: '#8b5cf6' },
  { name: 'Personal', icon: <Calendar size={16} />, color: '#ec4899' },
  { name: 'Shopping', icon: <ShoppingCart size={16} />, color: '#10b981' },
  { name: 'Health', icon: <Activity size={16} />, color: '#ef4444' },
  { name: 'Other', icon: <Tag size={16} />, color: '#3b82f6' }
];

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({ title: '', description: '', category: 'Other', deadline: '' });
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [showProfile, setShowProfile] = useState(false);
  const [profileData, setProfileData] = useState({ username: '', email: '', password: '', confirmPassword: '', avatar: '' });
  const [showPasswords, setShowPasswords] = useState(false);
  const [updateStatus, setUpdateStatus] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetchTasks();
    if (user) fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/auth/profile');
      setProfileData({ ...res.data, password: '' });
    } catch (err) {
      console.error('Failed to fetch profile', err);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdateStatus('Updating...');
    try {
      if (profileData.password) {
        if (profileData.password !== profileData.confirmPassword) {
          setUpdateStatus('Passwords do not match');
          return;
        }
        
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
        if (!passwordRegex.test(profileData.password)) {
          setUpdateStatus('Password must be at least 8 chars and contain uppercase, lowercase, and a number');
          return;
        }
      }

      const res = await api.put('/auth/profile', profileData);
      setProfileData({ ...res.data, password: '', confirmPassword: '' });
      setUpdateStatus('Profile updated successfully!');
      setTimeout(() => setUpdateStatus(''), 3000);
    } catch (err) {
      setUpdateStatus(err.response?.data?.msg || 'Update failed');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileData({ ...profileData, avatar: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await api.get('/tasks');
      setTasks(res.data);
      checkNotifications(res.data);
    } catch (err) {
      console.error('Failed to fetch tasks', err);
    } finally {
      setLoading(false);
    }
  };

  const checkNotifications = (taskList) => {
    if (!("Notification" in window)) return;
    
    taskList.forEach(task => {
      if (task.deadline && !task.completed) {
        const deadlineDate = new Date(task.deadline).getTime();
        const now = new Date().getTime();
        const diff = deadlineDate - now;

        // Notify if deadline is within 24 hours
        if (diff > 0 && diff < 1000 * 60 * 60 * 24) {
          if (Notification.permission === "granted") {
            new Notification(`Task Deadline Approaching!`, {
              body: `Your task "${task.title}" is due soon.`,
              icon: '/vite.svg'
            });
          } else if (Notification.permission !== "denied") {
            Notification.requestPermission();
          }
        }
      }
    });
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) {
      alert("Please enter a task title!");
      return;
    }

    try {
      const res = await api.post('/tasks', newTask);
      setTasks([res.data, ...tasks]);
      setNewTask({ title: '', description: '', category: 'Other', deadline: '' });
    } catch (err) {
      console.error('Failed to add task', err);
    }
  };

  const toggleTask = async (task) => {
    try {
      const res = await api.put(`/tasks/${task._id}`, { completed: !task.completed });
      setTasks(tasks.map((t) => (t._id === task._id ? res.data : t)));
    } catch (err) {
      console.error('Failed to toggle task', err);
    }
  };

  const deleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(tasks.filter((t) => t._id !== id));
    } catch (err) {
      console.error('Failed to delete task', err);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'All' || t.category === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="dashboard-container">
      <div 
        className={`mobile-overlay ${isMobileMenuOpen ? 'active' : ''}`}
        onClick={() => setIsMobileMenuOpen(false)}
      ></div>

      <aside className={`sidebar glass ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="logo-section">
          <div className="logo-icon flex-center">
            <CheckCircle2 color="white" />
          </div>
          <h2 className="logo-text">TaskMaster</h2>
        </div>

        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${filter === 'All' ? 'active' : ''}`}
            onClick={() => {
              setFilter('All');
              setNewTask(prev => ({ ...prev, category: 'Other' }));
              setIsMobileMenuOpen(false);
            }}
          >
            <Tag size={18} />
            <span>All Tasks</span>
          </button>
          
          <div className="category-list">
            <p className="section-title">Categories</p>
            {CATEGORIES.map((cat) => (
              <button 
                key={cat.name}
                className={`nav-item ${filter === cat.name ? 'active' : ''}`}
                onClick={() => {
                  setFilter(cat.name);
                  setNewTask(prev => ({ ...prev, category: cat.name }));
                  setIsMobileMenuOpen(false);
                }}
              >
                {cat.icon}
                <span>{cat.name}</span>
                <span className="count">
                  {tasks.filter(t => t.category === cat.name && !t.completed).length}
                </span>
              </button>
            ))}
          </div>
        </nav>

        <div className="user-section">
          <div className="user-info">
            <div className="user-avatar flex-center">
              {profileData.avatar ? (
                <img src={profileData.avatar} alt="Avatar" className="avatar-img" />
              ) : (
                user?.username?.[0]?.toUpperCase() || 'U'
              )}
            </div>
            <div>
              <p className="username">{profileData.username || user?.username}</p>
              <button 
                className="profile-link"
                onClick={() => setShowProfile(true)}
              >
                My Profile
              </button>
            </div>
          </div>
          <button className="logout-btn flex-center" onClick={logout} title="Sign Out">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="main-header">
          <button 
            className="hamburger-btn"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu size={24} />
          </button>
          <div className="search-bar">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search tasks..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="header-actions">
             <div className="date-display">
               {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
             </div>
          </div>
        </header>

        <div className="content-scrollable">
          <div className="welcome-banner glass">
             <h1>Hey {user?.username}! 👋</h1>
             <p>You have {tasks.filter(t => !t.completed).length} pending tasks for today.</p>
          </div>

          <section className="task-input-section">
            <form onSubmit={handleAddTask} className="add-task-form glass">
              <input 
                type="text" 
                placeholder="What needs to be done?" 
                value={newTask.title}
                onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                className="task-input"
              />
              <div className="form-controls">
                <select 
                  value={newTask.category}
                  onChange={(e) => {
                    const selectedCat = e.target.value;
                    setNewTask({...newTask, category: selectedCat});
                    setFilter(selectedCat);
                  }}
                  className="category-select"
                >
                  {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
                <input 
                  type="datetime-local" 
                  value={newTask.deadline}
                  onChange={(e) => setNewTask({...newTask, deadline: e.target.value})}
                  className="date-select"
                />
                <button type="submit" className="add-btn">
                  <Plus size={18} />
                  <span>Add Task</span>
                </button>
              </div>
            </form>
          </section>

          <section className="task-list-section">
            <div className="list-header">
              <h3>{filter} Tasks</h3>
              <div className="view-options">
                <span>{filteredTasks.length} tasks</span>
              </div>
            </div>

            {loading ? (
              <div className="loading-state flex-center">
                 <div className="spinner"></div>
                 <p>Loading your tasks...</p>
              </div>
            ) : (
              <div className="tasks-grid">
                <AnimatePresence>
                  {filteredTasks.map((task) => (
                    <motion.div 
                      key={task._id}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className={`task-card glass ${task.completed ? 'completed' : ''}`}
                    >
                      <button className="check-btn" onClick={() => toggleTask(task)}>
                        {task.completed ? <CheckCircle2 size={22} className="check-icon" /> : <Circle size={22} />}
                      </button>
                      <div className="task-info">
                        <h4 className="task-title">{task.title}</h4>
                        <div className="task-meta">
                           <span className="task-tag" style={{ background: CATEGORIES.find(c => c.name === task.category)?.color + '20', color: CATEGORIES.find(c => c.name === task.category)?.color }}>
                            {task.category}
                           </span>
                           {task.deadline && (
                             <span className={`task-deadline ${new Date(task.deadline) < new Date() ? 'overdue' : ''}`}>
                               Deadline: {new Date(task.deadline).toLocaleDateString()}
                             </span>
                           )}
                           <span className="task-time">Created: {new Date(task.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="task-actions">
                         <button className="action-btn delete" onClick={() => deleteTask(task._id)}>
                            <Trash2 size={16} />
                         </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {filteredTasks.length === 0 && (
                  <div className="empty-state">
                    <p>No tasks found. Time to relax! 🌴</p>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Profile Modal */}
      <AnimatePresence>
        {showProfile && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay flex-center"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="profile-modal glass"
            >
              <div className="modal-header">
                <h3>Edit Profile</h3>
                <button className="close-btn" onClick={() => setShowProfile(false)}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleUpdateProfile} className="profile-form">
                <div className="avatar-edit">
                  <div className="current-avatar flex-center">
                    {profileData.avatar ? (
                      <img src={profileData.avatar} alt="Avatar" />
                    ) : (
                      <User size={40} />
                    )}
                  </div>
                  <div className="avatar-input-wrapper">
                    <label>Profile Picture</label>
                    <div className="file-input-container">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleFileChange}
                        id="avatar-upload"
                        hidden
                      />
                      <label htmlFor="avatar-upload" className="upload-btn">
                        <Camera size={18} />
                        <span>Upload from Computer</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="form-grid">
                  <div className="input-group">
                    <label>Username</label>
                    <input 
                      type="text" 
                      value={profileData.username}
                      onChange={(e) => setProfileData({...profileData, username: e.target.value})}
                    />
                  </div>
                  <div className="input-group">
                    <label>Gmail Address</label>
                    <input 
                      type="email" 
                      value={profileData.email}
                      onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                    />
                  </div>
                  <div className="input-group">
                    <label>New Password (at least 8 chars, leave blank to keep old)</label>
                    <div className="password-input-wrapper">
                      <input 
                        type={showPasswords ? "text" : "password"} 
                        placeholder="Enter new password"
                        value={profileData.password}
                        onChange={(e) => setProfileData({...profileData, password: e.target.value})}
                      />
                      <button 
                        type="button" 
                        className="eye-btn" 
                        onClick={() => setShowPasswords(!showPasswords)}
                      >
                        {showPasswords ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>
                  <div className="input-group">
                    <label>Confirm New Password</label>
                    <input 
                      type={showPasswords ? "text" : "password"} 
                      placeholder="Confirm new password"
                      value={profileData.confirmPassword}
                      onChange={(e) => setProfileData({...profileData, confirmPassword: e.target.value})}
                    />
                  </div>
                </div>

                {updateStatus && (
                  <p className={`status-msg ${updateStatus.includes('success') ? 'success' : 'error'}`}>
                    {updateStatus}
                  </p>
                )}

                <button type="submit" className="save-profile-btn">
                  <Save size={18} />
                  <span>Save Changes</span>
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;
