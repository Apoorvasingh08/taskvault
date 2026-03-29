// backend/src/controllers/task.controller.js
// Handles all CRUD operations for tasks

const Task = require('../models/task.model');
const { sendSuccess, sendError } = require('../utils/response.utils');

/**
 * GET /api/v1/tasks
 * Protected — users see their own tasks; admins see all tasks
 */
const getAll = async (req, res) => {
  try {
    const where = req.user.role === 'admin' ? {} : { userId: req.user.id };

    const tasks = await Task.findAll({
      where,
      order: [['createdAt', 'DESC']], // Newest first
    });

    return sendSuccess(res, 'Tasks fetched successfully', tasks);
  } catch (err) {
    console.error('getAll error:', err);
    return sendError(res, 'Could not fetch tasks.');
  }
};

/**
 * GET /api/v1/tasks/:id
 * Protected — get a single task (must own it or be admin)
 */
const getOne = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) return sendError(res, 'Task not found.', 404);

    // Users can only view their own tasks
    if (req.user.role !== 'admin' && task.userId !== req.user.id) {
      return sendError(res, 'You do not have permission to view this task.', 403);
    }

    return sendSuccess(res, 'Task fetched', task);
  } catch (err) {
    return sendError(res, 'Could not fetch task.');
  }
};

/**
 * POST /api/v1/tasks
 * Protected — any logged-in user can create a task (assigned to themselves)
 */
const create = async (req, res) => {
  try {
    const { title, description, status } = req.body;

    const task = await Task.create({
      title,
      description,
      status: status || 'todo',
      userId: req.user.id, // Always assigned to the logged-in user
    });

    return sendSuccess(res, 'Task created successfully', task, 201);
  } catch (err) {
    console.error('create error:', err);
    return sendError(res, 'Could not create task.');
  }
};

/**
 * PUT /api/v1/tasks/:id
 * Protected — users can only update their own tasks; admins can update any
 */
const update = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) return sendError(res, 'Task not found.', 404);

    if (req.user.role !== 'admin' && task.userId !== req.user.id) {
      return sendError(res, 'You do not have permission to update this task.', 403);
    }

    const { title, description, status } = req.body;

    await task.update({
      title: title || task.title,
      description: description !== undefined ? description : task.description,
      status: status || task.status,
    });

    return sendSuccess(res, 'Task updated successfully', task);
  } catch (err) {
    return sendError(res, 'Could not update task.');
  }
};

/**
 * DELETE /api/v1/tasks/:id
 * Admin only — only admins can delete tasks
 */
const remove = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) return sendError(res, 'Task not found.', 404);

    await task.destroy();

    return sendSuccess(res, 'Task deleted successfully');
  } catch (err) {
    return sendError(res, 'Could not delete task.');
  }
};

module.exports = { getAll, getOne, create, update, remove };
