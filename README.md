# Basic User CRUD REST API

A clean, production-style, basic REST API for managing users using Node.js, Express.js, and in-memory storage.

## Features

- **CRUD Operations**: Create, Read, Update, and Delete users.
- **In-Memory Storage**: Uses a JavaScript array to store objects temporarily (resets on server restart).
- **Request Validation**:
  - Automatically generates standard UUID (v4) for new users.
  - Validates required fields (`name`, `email`, `age`).
  - Validates email format.
  - Validates that age is a positive number.
- **Error Handling**: Centrally handles client errors (`400 Bad Request`, `404 Not Found`) and server errors (`500 Internal Server Error`).
- **CORS Enabled**: Configured to allow cross-origin requests.
- **Development Tooling**: Integrated `nodemon` for automatic server reloads during development.
- **Postman Collection**: Includes a complete configuration JSON to import and test endpoints immediately.

---

## Project Structure

```text
project/
│
├── src/
│   ├── routes/
│   │   └── userRoutes.js       # Express routes for user endpoint
│   ├── controllers/
│   │   └── userController.js   # Controllers containing business logic
│   ├── middleware/
│   │   └── errorHandler.js     # Central global error handler
│   ├── data/
│   │   └── users.js            # In-memory users store
│   └── app.js                  # Main app configuration & server starter
│
├── package.json                # Project configuration & script definitions
├── README.md                   # Project documentation
└── PostmanCollection.json     # Importable Postman tests
```

---

## Installation & Setup

Ensure you have [Node.js](https://nodejs.org/) installed (version 18+ recommended).

1. Clone or copy the project files to your directory.
2. Open terminal in the project folder.
3. Run the install command:
   ```bash
   npm install
   ```

## Running the Application

### Development Mode (Auto-reloads on changes)
Runs using `nodemon`:
```bash
npm run dev
```

### Production Mode
Runs using standard Node runtime:
```bash
npm start
```

Once started, the API will be available at:
`http://localhost:3000/api/users`

---

## API Documentation & Examples

### 1. Get All Users
Retrieves all users from memory.

* **Method/Route**: `GET /api/users`
* **Response Status**: `200 OK`
* **Response Payload**:
  ```json
  []
  ```

### 2. Create User
Creates a new user. The ID is automatically generated.

* **Method/Route**: `POST /api/users`
* **Request Headers**: `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane.doe@example.com",
    "age": 28
  }
  ```
* **Response Status**: `201 Created`
* **Response Payload**:
  ```json
  {
    "id": "e0b968c9-0260-496a-bb0a-5b128c7c9751",
    "name": "Jane Doe",
    "email": "jane.doe@example.com",
    "age": 28
  }
  ```

### 3. Get User By ID
Retrieves details of a single user by their ID.

* **Method/Route**: `GET /api/users/:id`
* **Response Status**: `200 OK`
* **Response Payload**:
  ```json
  {
    "id": "e0b968c9-0260-496a-bb0a-5b128c7c9751",
    "name": "Jane Doe",
    "email": "jane.doe@example.com",
    "age": 28
  }
  ```
* **Response Status (If not found)**: `404 Not Found`
* **Response Payload (If not found)**:
  ```json
  {
    "success": false,
    "error": {
      "status": 404,
      "message": "User not found with ID: e0b968c9-0260-496a-bb0a-5b128c7c9751"
    }
  }
  ```

### 4. Update User
Updates all fields for the specified user ID.

* **Method/Route**: `PUT /api/users/:id`
* **Request Headers**: `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "name": "Jane Updated",
    "email": "jane.updated@example.com",
    "age": 29
  }
  ```
* **Response Status**: `200 OK`
* **Response Payload**:
  ```json
  {
    "id": "e0b968c9-0260-496a-bb0a-5b128c7c9751",
    "name": "Jane Updated",
    "email": "jane.updated@example.com",
    "age": 29
  }
  ```

### 5. Delete User
Removes the user with the specified ID.

* **Method/Route**: `DELETE /api/users/:id`
* **Response Status**: `200 OK`
* **Response Payload**:
  ```json
  {
    "success": true,
    "message": "User deleted successfully"
  }
  ```

---

## Validation & Error Responses

The API validates client input and returns `400 Bad Request` with details if validation fails:

### Validation Error (E.g. Negative age and invalid email)
* **Method/Route**: `POST /api/users`
* **Request Body**:
  ```json
  {
    "name": "",
    "email": "invalid-email-format",
    "age": -10
  }
  ```
* **Response Status**: `400 Bad Request`
* **Response Payload**:
  ```json
  {
    "success": false,
    "error": {
      "status": 400,
      "message": "Validation failed",
      "details": [
        "Name is required and cannot be empty",
        "A valid email address is required",
        "Age must be a positive number"
      ]
    }
  }
  ```

### Invalid UUID Format Error
* **Method/Route**: `GET /api/users/not-a-valid-uuid`
* **Response Status**: `400 Bad Request`
* **Response Payload**:
  ```json
  {
    "success": false,
    "error": {
      "status": 400,
      "message": "Invalid UUID format"
    }
  }
  ```

---

## Testing with Postman

1. Open Postman.
2. Click **Import** in the top left.
3. Choose the [PostmanCollection.json](./PostmanCollection.json) file from this project root.
4. Run the requests to test the API. Make sure your server is running (`npm run dev`) on port `3000`.
