const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Task = require('../models/Task');
const Project = require('../models/Project');
const { protect } = require('../middleware/auth');

// Helper: verify project membership
const getProjectMembership = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) return { project: null, member: null };
  const member = project.members.find(m => m.user.toString() === userId.toString());
  return { project, member };
};

// GET /api/tasks/project/:projectId — all tasks for a project
router.get('/project/:projectId', protect, async (req, res) => {
  try {
    const { member } = await getProjectMembership(req.params.projectId, req.user._id);
    if (!member) return res.status(403).json({ success: false, message: 'Not a project member' });

    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort('-createdAt');

    res.json({ success: true, tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/tasks/dashboard — summary for logged-in user
router.get('/dashboard', protect, async (req, res) => {
  try {
    const allTasks = await Task.find({ assignedTo: req.user._id })
      .populate('project', 'name');

    const now = new Date();
    const summary = {
      total: allTasks.length,
      pending: allTasks.filter(t => t.status === 'pending').length,
      inProgress: allTasks.filter(t => t.status === 'in-progress').length,
      completed: allTasks.filter(t => t.status === 'completed').length,
      overdue: allTasks.filter(t =>
        t.dueDate && new Date(t.dueDate) < now && t.status !== 'completed'
      ).length,
      recentTasks: allTasks.slice(0, 5)
    };

    res.json({ success: true, summary });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/tasks — create a task
router.post('/', protect, [
  body('title').trim().notEmpty().withMessage('Task title is required'),
  body('project').notEmpty().withMessage('Project ID is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { title, description, project, assignedTo, priority, dueDate } = req.body;

    const { project: proj, member } = await getProjectMembership(project, req.user._id);
    if (!proj) return res.status(404).json({ success: false, message: 'Project not found' });
    if (!member) return res.status(403).json({ success: false, message: 'Not a project member' });
    if (member.role !== 'admin') return res.status(403).json({ success: false, message: 'Only admins can create tasks' });

    // Validate assignee is a project member
    if (assignedTo) {
      const assigneeMember = proj.members.find(m => m.user.toString() === assignedTo);
      if (!assigneeMember) {
        return res.status(400).json({ success: false, message: 'Assignee is not a project member' });
      }
    }

    const task = await Task.create({
      title,
      description,
      project,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
      priority: priority || 'medium',
      dueDate: dueDate || null
    });

    await task.populate('assignedTo', 'name email');
    await task.populate('createdBy', 'name email');

    res.status(201).json({ success: true, task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/tasks/:id — update task
router.put('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const { project: proj, member } = await getProjectMembership(task.project, req.user._id);
    if (!member) return res.status(403).json({ success: false, message: 'Not a project member' });

    const { title, description, status, priority, dueDate, assignedTo } = req.body;

    // Members can only update status of their own tasks
    if (member.role === 'member') {
      if (task.assignedTo?.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'You can only update tasks assigned to you' });
      }
      if (status) task.status = status;
    } else {
      // Admin can update everything
      if (title) task.title = title;
      if (description !== undefined) task.description = description;
      if (status) task.status = status;
      if (priority) task.priority = priority;
      if (dueDate !== undefined) task.dueDate = dueDate;
      if (assignedTo !== undefined) task.assignedTo = assignedTo || null;
    }

    await task.save();
    await task.populate('assignedTo', 'name email');
    await task.populate('createdBy', 'name email');

    res.json({ success: true, task });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/tasks/:id — admin only
router.delete('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const { member } = await getProjectMembership(task.project, req.user._id);
    if (!member || member.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    await Task.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
