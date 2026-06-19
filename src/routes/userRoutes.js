const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
} = require('../controllers/userController');

// Routes mapping for '/api/users'
router.route('/')
  .get(getUsers)
  .post(createUser);

// Routes mapping for '/api/users/:id'
router.route('/:id')
  .get(getUserById)
  .put(updateUser)
  .delete(deleteUser);

module.exports = router;
