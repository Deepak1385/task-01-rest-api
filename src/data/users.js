/**
 * In-memory storage for users.
 * In production, this would be a database connection.
 * Each user object structure:
 * {
 *   id: string (UUID),
 *   name: string,
 *   email: string,
 *   age: number
 * }
 */
const users = [];

module.exports = users;
