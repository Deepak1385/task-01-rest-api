const { v4: uuidv4, validate: uuidValidate } = require('uuid');
const users = require('../data/users');

/**
 * Custom application error class to handle status codes and specific errors.
 */
class AppError extends Error {
  constructor(message, statusCode, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

/**
 * Validates the email format using regex.
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * @desc    Get all users
 * @route   GET /api/users
 * @access  Public
 */
const getUsers = (req, res, next) => {
  try {
    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user by ID
 * @route   GET /api/users/:id
 * @access  Public
 */
const getUserById = (req, res, next) => {
  try {
    const { id } = req.params;

    if (!uuidValidate(id)) {
      throw new AppError('Invalid UUID format', 400);
    }

    const user = users.find(u => u.id === id);
    if (!user) {
      throw new AppError(`User not found with ID: ${id}`, 404);
    }

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a user
 * @route   POST /api/users
 * @access  Public
 */
const createUser = (req, res, next) => {
  try {
    const { name, email, age } = req.body;
    const errors = [];

    // Name Validation
    if (name === undefined || name === null || typeof name !== 'string' || name.trim() === '') {
      errors.push('Name is required and cannot be empty');
    }

    // Email Validation
    if (email === undefined || email === null || typeof email !== 'string' || !isValidEmail(email)) {
      errors.push('A valid email address is required');
    }

    // Age Validation
    const parsedAge = Number(age);
    if (age === undefined || age === null || isNaN(parsedAge) || parsedAge <= 0) {
      errors.push('Age must be a positive number');
    }

    if (errors.length > 0) {
      throw new AppError('Validation failed', 400, errors);
    }

    const newUser = {
      id: uuidv4(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      age: parsedAge
    };

    users.push(newUser);

    res.status(201).json(newUser);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a user
 * @route   PUT /api/users/:id
 * @access  Public
 */
const updateUser = (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, age } = req.body;

    if (!uuidValidate(id)) {
      throw new AppError('Invalid UUID format', 400);
    }

    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) {
      throw new AppError(`User not found with ID: ${id}`, 404);
    }

    const errors = [];

    // Name Validation
    if (name === undefined || name === null || typeof name !== 'string' || name.trim() === '') {
      errors.push('Name is required and cannot be empty');
    }

    // Email Validation
    if (email === undefined || email === null || typeof email !== 'string' || !isValidEmail(email)) {
      errors.push('A valid email address is required');
    }

    // Age Validation
    const parsedAge = Number(age);
    if (age === undefined || age === null || isNaN(parsedAge) || parsedAge <= 0) {
      errors.push('Age must be a positive number');
    }

    if (errors.length > 0) {
      throw new AppError('Validation failed', 400, errors);
    }

    // Update user properties
    users[userIndex] = {
      id,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      age: parsedAge
    };

    res.status(200).json(users[userIndex]);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a user
 * @route   DELETE /api/users/:id
 * @access  Public
 */
const deleteUser = (req, res, next) => {
  try {
    const { id } = req.params;

    if (!uuidValidate(id)) {
      throw new AppError('Invalid UUID format', 400);
    }

    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) {
      throw new AppError(`User not found with ID: ${id}`, 404);
    }

    // Remove user from the array
    users.splice(userIndex, 1);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};
