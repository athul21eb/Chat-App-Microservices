# User Microservice API Documentation

## Base URL

`http://localhost:5000/api/v1`

---

## 🔓 Public Endpoints (No Authentication Required)

### 1. Login - Send OTP

**POST** `/login`

Sends a 6-digit OTP to the user's email for authentication.

**Request Body:**

```json
{
  "email": "user@example.com"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "message": "OTP sent to your email: user@example.com"
}
```

**Error Responses:**

- `400` - Email is required
- `429` - Too many requests (rate limited for 1 minute)

**Notes:**

- OTP expires in 5 minutes
- Rate limited to 1 request per minute per email
- OTP is sent via RabbitMQ to the Mail service

---

### 2. Verify OTP & Login

**POST** `/verify`

Verifies the OTP and returns a JWT token. Creates a new user if they don't exist.

**Request Body:**

```json
{
  "email": "user@example.com",
  "otp": "123456",
  "userName": "johndoe" // Required only for new users
}
```

**Success Response (200):**

```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "userName": "johndoe",
    "createdAt": "2025-12-24T10:30:00.000Z"
  }
}
```

**Error Responses:**

- `400` - Email and OTP are required
- `400` - OTP expired or invalid
- `400` - Invalid OTP
- `400` - Username is required for new users

**Notes:**

- JWT token expires in 7 days
- OTP is deleted after successful verification
- Automatically creates user if they don't exist

---

## 🔒 Protected Endpoints (Authentication Required)

**All protected endpoints require the `Authorization` header:**

```
Authorization: Bearer <your-jwt-token>
```

---

### 3. Get User Profile

**GET** `/user/profile`

Returns the authenticated user's profile information.

**Headers:**

```
Authorization: Bearer <token>
```

**Success Response (200):**

```json
{
  "success": true,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "userName": "johndoe",
    "createdAt": "2025-12-24T10:30:00.000Z",
    "updatedAt": "2025-12-24T10:30:00.000Z"
  }
}
```

**Error Responses:**

- `401` - Unauthorized (no token or invalid token)
- `404` - User not found

---

### 4. Update User Profile

**POST** `/user/update`

Updates the authenticated user's username.

**Headers:**

```
Authorization: Bearer <token>
```

**Request Body:**

```json
{
  "userName": "newusername"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "message": "Profile updated successfully",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "userName": "newusername",
    "updatedAt": "2025-12-24T11:00:00.000Z"
  }
}
```

**Error Responses:**

- `400` - Username is required
- `400` - Username already taken
- `401` - Unauthorized
- `404` - User not found

---

### 5. Get All Users

**GET** `/user/all`

Returns a list of all users in the system.

**Headers:**

```
Authorization: Bearer <token>
```

**Success Response (200):**

```json
{
  "success": true,
  "count": 10,
  "users": [
    {
      "id": "507f1f77bcf86cd799439011",
      "email": "user1@example.com",
      "userName": "user1",
      "createdAt": "2025-12-24T10:30:00.000Z"
    },
    {
      "id": "507f1f77bcf86cd799439012",
      "email": "user2@example.com",
      "userName": "user2",
      "createdAt": "2025-12-24T09:15:00.000Z"
    }
  ]
}
```

**Error Responses:**

- `401` - Unauthorized

**Notes:**

- Users are sorted by creation date (newest first)

---

### 6. Get User By ID

**GET** `/user/:id`

Returns a specific user's information by their ID.

**Headers:**

```
Authorization: Bearer <token>
```

**URL Parameters:**

- `id` - User's MongoDB ObjectId

**Example:**

```
GET /user/507f1f77bcf86cd799439011
```

**Success Response (200):**

```json
{
  "success": true,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "userName": "johndoe",
    "createdAt": "2025-12-24T10:30:00.000Z"
  }
}
```

**Error Responses:**

- `400` - User ID is required
- `401` - Unauthorized
- `404` - User not found

---

## 🔐 Authentication Flow

1. **Request OTP**: User provides email → OTP sent to email
2. **Verify OTP**: User provides email + OTP (+ username if new) → Receives JWT token
3. **Use Token**: Include token in `Authorization: Bearer <token>` header for protected routes

---

## ⚙️ Environment Variables Required

```env
PORT=5000
MONGO_URI=mongodb://...
REDIS_URI=redis://...
RABBITMQ_URL=amqp://...
JWT_SECRET=your-super-secret-key-here
```

---

## 🎨 Features

- ✅ **OTP-based Authentication** - Passwordless login
- ✅ **JWT Tokens** - Secure, stateless authentication (7-day expiry)
- ✅ **Rate Limiting** - Prevents OTP spam (1 request/minute)
- ✅ **Email Verification** - Beautiful HTML emails via Mail service
- ✅ **Auto User Creation** - Creates user on first login
- ✅ **Username Uniqueness** - Prevents duplicate usernames
- ✅ **Redis Caching** - Fast OTP storage and retrieval
- ✅ **Microservices Architecture** - Decoupled mail service via RabbitMQ

---

## 🚀 Testing with cURL

### Login (Send OTP)

```bash
curl -X POST http://localhost:5000/api/v1/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
```

### Verify OTP

```bash
curl -X POST http://localhost:5000/api/v1/verify \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "otp": "123456", "userName": "testuser"}'
```

### Get Profile (with token)

```bash
curl -X GET http://localhost:5000/api/v1/user/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

### Update Profile

```bash
curl -X POST http://localhost:5000/api/v1/user/update \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"userName": "newusername"}'
```

### Get All Users

```bash
curl -X GET http://localhost:5000/api/v1/user/all \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

### Get User By ID

```bash
curl -X GET http://localhost:5000/api/v1/user/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```
