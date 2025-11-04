# Express.js Authentication & Blog API

A RESTful API built with Express.js, Prisma ORM, PostgreSQL, and JWT authentication. This API provides user authentication and a blog post management system with CRUD operations.

## Features

- User registration and authentication with JWT
- Password hashing with bcrypt
- Protected routes with JWT middleware
- Blog posts with user relationships (One-to-Many)
- Full CRUD operations for users and posts
- PostgreSQL database with Prisma ORM
- Author-based authorization for post updates/deletes

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Prisma** - ORM for database management
- **PostgreSQL** - Database
- **JWT** - Authentication tokens
- **bcrypt.js** - Password hashing
- **CORS** - Cross-origin resource sharing

## Prerequisites

Before you begin, ensure you have the following installed:

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation & Setup

### 1. Clone or Download the Project

```bash
cd express-prisma-auth
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="postgresql://myuser:mypassword@localhost:5432/my_auth_db"
PORT=3000
JWT_SECRET="your_secret_key_here_change_this_in_production"
```

**Important:** Change the database credentials and JWT secret to match your setup!

### 4. Set Up PostgreSQL Database

Create a PostgreSQL database:

```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE my_auth_db;

# Create user (if needed)
CREATE USER myuser WITH PASSWORD 'mypassword';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE my_auth_db TO myuser;

# Exit
\q
```

### 5. Run Prisma Migrations

```bash
# Generate Prisma Client and run migrations
npm run prisma:dev

# Or manually:
npx prisma migrate dev
```

This will:
- Create the database tables (User, Post)
- Generate the Prisma Client

### 6. Start the Server

**Development mode (with auto-restart):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:3000`

## Project Structure

```
express-prisma-auth/
├── prisma/
│   ├── migrations/          # Database migrations
│   └── schema.prisma        # Prisma schema
├── routes/
│   ├── auth.js             # Authentication routes
│   ├── users.js            # User management routes
│   └── posts.js            # Blog post routes
├── middleware/
│   └── auth.js             # JWT authentication middleware
├── generated/
│   └── prisma/             # Generated Prisma Client
├── .env                    # Environment variables
├── index.js                # Main application file
└── package.json
```

## Database Schema

### User Model
```prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  password  String
  name      String?
  createdAt DateTime @default(now())
  posts     Post[]   // One-to-many relationship
}
```

### Post Model
```prisma
model Post {
  id        Int      @id @default(autoincrement())
  title     String
  content   String   @db.Text
  published Boolean  @default(false)
  authorId  Int
  author    User     @relation(fields: [authorId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

## API Endpoints

### Base URL
```
http://localhost:3000
```

---

## Authentication Endpoints

### 1. Register a New User

**Endpoint:** `POST /api/auth/register`

**Access:** Public

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}
```

**Success Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Response (400):**
```json
{
  "msg": "User already exists"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePassword123",
    "name": "John Doe"
  }'
```

---

### 2. Login User

**Endpoint:** `POST /api/auth/login`

**Access:** Public

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Success Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Response (400):**
```json
{
  "msg": "Invalid credentials"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePassword123"
  }'
```

---

## User Management Endpoints

### 3. Get All Users

**Endpoint:** `GET /api/users`

**Access:** Private (requires JWT token)

**Request Headers:**
```
x-auth-token: YOUR_JWT_TOKEN_HERE
```

**Success Response (200):**
```json
[
  {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "createdAt": "2025-11-04T05:48:31.523Z"
  },
  {
    "id": 2,
    "email": "jane@example.com",
    "name": "Jane Smith",
    "createdAt": "2025-11-04T06:19:15.564Z"
  }
]
```

**Error Response (401):**
```json
{
  "msg": "No token, authorization denied"
}
```

**cURL Example:**
```bash
curl http://localhost:3000/api/users \
  -H "x-auth-token: YOUR_JWT_TOKEN_HERE"
```

---

### 4. Update a User

**Endpoint:** `PUT /api/users/:id`

**Access:** Private (requires JWT token)

**Request Headers:**
```
Content-Type: application/json
x-auth-token: YOUR_JWT_TOKEN_HERE
```

**Request Body:**
```json
{
  "email": "newemail@example.com",
  "name": "Updated Name"
}
```

**Success Response (200):**
```json
{
  "id": 1,
  "email": "newemail@example.com",
  "name": "Updated Name"
}
```

**Error Response (404):**
```json
{
  "msg": "User not found"
}
```

**cURL Example:**
```bash
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -H "x-auth-token: YOUR_JWT_TOKEN_HERE" \
  -d '{
    "email": "newemail@example.com",
    "name": "Updated Name"
  }'
```

---

### 5. Delete a User

**Endpoint:** `DELETE /api/users/:id`

**Access:** Private (requires JWT token)

**Request Headers:**
```
x-auth-token: YOUR_JWT_TOKEN_HERE
```

**Success Response (200):**
```json
{
  "msg": "User deleted successfully"
}
```

**Error Response (404):**
```json
{
  "msg": "User not found"
}
```

**cURL Example:**
```bash
curl -X DELETE http://localhost:3000/api/users/1 \
  -H "x-auth-token: YOUR_JWT_TOKEN_HERE"
```

---

## Blog Post Endpoints

### 6. Get All Posts

**Endpoint:** `GET /api/posts`

**Access:** Public

**Success Response (200):**
```json
[
  {
    "id": 1,
    "title": "My First Blog Post",
    "content": "This is the content of my first blog post!",
    "published": true,
    "authorId": 1,
    "createdAt": "2025-11-04T06:33:07.681Z",
    "updatedAt": "2025-11-04T06:33:07.681Z",
    "author": {
      "id": 1,
      "name": "John Doe",
      "email": "user@example.com"
    }
  }
]
```

**cURL Example:**
```bash
curl http://localhost:3000/api/posts
```

---

### 7. Get Single Post

**Endpoint:** `GET /api/posts/:id`

**Access:** Public

**Success Response (200):**
```json
{
  "id": 1,
  "title": "My First Blog Post",
  "content": "This is the content of my first blog post!",
  "published": true,
  "authorId": 1,
  "createdAt": "2025-11-04T06:33:07.681Z",
  "updatedAt": "2025-11-04T06:33:07.681Z",
  "author": {
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com"
  }
}
```

**Error Response (404):**
```json
{
  "msg": "Post not found"
}
```

**cURL Example:**
```bash
curl http://localhost:3000/api/posts/1
```

---

### 8. Create a New Post

**Endpoint:** `POST /api/posts`

**Access:** Private (requires JWT token)

**Request Headers:**
```
Content-Type: application/json
x-auth-token: YOUR_JWT_TOKEN_HERE
```

**Request Body:**
```json
{
  "title": "My New Blog Post",
  "content": "This is the content of my blog post. It can be very long!",
  "published": true
}
```

**Success Response (200):**
```json
{
  "id": 2,
  "title": "My New Blog Post",
  "content": "This is the content of my blog post. It can be very long!",
  "published": true,
  "authorId": 1,
  "createdAt": "2025-11-04T07:00:00.000Z",
  "updatedAt": "2025-11-04T07:00:00.000Z",
  "author": {
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com"
  }
}
```

**Error Response (400):**
```json
{
  "msg": "Title and content are required"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -H "x-auth-token: YOUR_JWT_TOKEN_HERE" \
  -d '{
    "title": "My New Blog Post",
    "content": "This is the content of my blog post!",
    "published": true
  }'
```

---

### 9. Update a Post

**Endpoint:** `PUT /api/posts/:id`

**Access:** Private (only the author can update)

**Request Headers:**
```
Content-Type: application/json
x-auth-token: YOUR_JWT_TOKEN_HERE
```

**Request Body:**
```json
{
  "title": "Updated Title",
  "content": "Updated content here",
  "published": false
}
```

**Success Response (200):**
```json
{
  "id": 1,
  "title": "Updated Title",
  "content": "Updated content here",
  "published": false,
  "authorId": 1,
  "createdAt": "2025-11-04T06:33:07.681Z",
  "updatedAt": "2025-11-04T07:15:00.000Z",
  "author": {
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com"
  }
}
```

**Error Response (403):**
```json
{
  "msg": "Not authorized to update this post"
}
```

**Error Response (404):**
```json
{
  "msg": "Post not found"
}
```

**cURL Example:**
```bash
curl -X PUT http://localhost:3000/api/posts/1 \
  -H "Content-Type: application/json" \
  -H "x-auth-token: YOUR_JWT_TOKEN_HERE" \
  -d '{
    "title": "Updated Title",
    "content": "Updated content here",
    "published": false
  }'
```

---

### 10. Delete a Post

**Endpoint:** `DELETE /api/posts/:id`

**Access:** Private (only the author can delete)

**Request Headers:**
```
x-auth-token: YOUR_JWT_TOKEN_HERE
```

**Success Response (200):**
```json
{
  "msg": "Post deleted successfully"
}
```

**Error Response (403):**
```json
{
  "msg": "Not authorized to delete this post"
}
```

**Error Response (404):**
```json
{
  "msg": "Post not found"
}
```

**cURL Example:**
```bash
curl -X DELETE http://localhost:3000/api/posts/1 \
  -H "x-auth-token: YOUR_JWT_TOKEN_HERE"
```

---

### 11. Get Posts by User

**Endpoint:** `GET /api/posts/user/:userId`

**Access:** Public

**Success Response (200):**
```json
[
  {
    "id": 1,
    "title": "My First Blog Post",
    "content": "Content here",
    "published": true,
    "authorId": 1,
    "createdAt": "2025-11-04T06:33:07.681Z",
    "updatedAt": "2025-11-04T06:33:07.681Z",
    "author": {
      "id": 1,
      "name": "John Doe",
      "email": "user@example.com"
    }
  }
]
```

**cURL Example:**
```bash
curl http://localhost:3000/api/posts/user/1
```

---

## Testing with Postman

### Step-by-Step Guide

1. **Register or Login**
   - Send POST request to `/api/auth/login` or `/api/auth/register`
   - Copy the `token` from the response

2. **Save Token**
   - In Postman, go to the "Tests" tab
   - Add this script to automatically save the token:
   ```javascript
   pm.environment.set("authToken", pm.response.json().token);
   ```

3. **Use Token in Protected Routes**
   - Add header: `x-auth-token: {{authToken}}`
   - Or manually paste the token value

4. **Test All Endpoints**
   - Create collections for Auth, Users, and Posts
   - Test each endpoint with proper headers and body

## Authentication Flow

```
1. User registers → Receives JWT token
2. User stores token (localStorage, cookies, etc.)
3. User sends token in header for protected routes
4. Server validates token via middleware
5. If valid, user can access protected resources
```

## Security Features

- Passwords are hashed with bcrypt before storage
- JWT tokens expire after 10 hours
- Protected routes require valid JWT token
- Author-based authorization (users can only update/delete their own posts)
- User passwords never returned in API responses
- Cascade delete (when user is deleted, their posts are deleted)

## Error Handling

The API returns appropriate HTTP status codes:

- `200` - Success
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (no token or invalid token)
- `403` - Forbidden (not authorized to perform action)
- `404` - Not Found (resource doesn't exist)
- `500` - Server Error

## Common Issues & Troubleshooting

### Database Connection Errors
```
Error: P1001: Can't reach database server
```
**Solution:** Check PostgreSQL is running and DATABASE_URL is correct

### Token Errors
```
{"msg": "Token is not valid"}
```
**Solution:** Token may be expired (10 hours). Login again to get new token

### Port Already in Use
```
Error: EADDRINUSE: address already in use :::3000
```
**Solution:** Kill the process using port 3000 or change PORT in .env

### Prisma Client Not Generated
```
Error: Cannot find module '@prisma/client'
```
**Solution:** Run `npx prisma generate`

## Scripts

```json
{
  "start": "node index.js",
  "dev": "nodemon index.js",
  "prisma:dev": "npx prisma migrate dev"
}
```

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:password@localhost:5432/dbname` |
| `PORT` | Server port | `3000` |
| `JWT_SECRET` | Secret key for JWT signing | `your_secret_key` |

## Future Enhancements

- Add pagination for posts and users
- Implement post comments
- Add user roles (admin, moderator, user)
- File upload for user avatars and post images
- Email verification
- Password reset functionality
- Rate limiting
- API documentation with Swagger

## License

ISC

## Author

Your Name

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

---

**Happy Coding!** 🚀
