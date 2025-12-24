# 💬 Chat App Microservices

A modern, scalable chat application built with **microservices architecture** using Node.js, TypeScript, MongoDB, Redis, and RabbitMQ.

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Chat App Microservices                   │
└─────────────────────────────────────────────────────────────┘

┌──────────────────┐         ┌──────────────────┐
│  User Service    │         │   Mail Service   │
│  (Port: 5000)    │         │   (Port: 5001)   │
│                  │         │                  │
│  - Auth (OTP)    │         │  - Email Sender  │
│  - User CRUD     │◄───────►│  - HTML Templates│
│  - JWT Tokens    │ RabbitMQ│  - Nodemailer    │
└──────────────────┘         └──────────────────┘
        │                            │
        │                            │
        ▼                            ▼
┌──────────────────┐         ┌──────────────────┐
│    MongoDB       │         │    RabbitMQ      │
│  (User Data)     │         │  (Message Queue) │
└──────────────────┘         └──────────────────┘
        │
        ▼
┌──────────────────┐
│      Redis       │
│  (OTP Storage)   │
└──────────────────┘
```

## 🚀 Services

### 1. **User Service** (`backend/user`)

- **OTP-based authentication** (passwordless login)
- **JWT token generation** (7-day expiry)
- **User management** (CRUD operations)
- **Rate limiting** (prevents OTP spam)
- **Redis caching** for OTP storage

**Tech Stack:**

- Express.js + TypeScript
- MongoDB (Mongoose)
- Redis
- RabbitMQ (Producer)
- JWT Authentication

### 2. **Mail Service** (`backend/mail`)

- **Email delivery** via Gmail SMTP
- **Beautiful HTML templates** with gradients & animations
- **RabbitMQ consumer** for async email processing
- **Nodemailer** for email sending

**Tech Stack:**

- Express.js + TypeScript
- RabbitMQ (Consumer)
- Nodemailer

## 📋 Prerequisites

- **Node.js** >= 18.x
- **MongoDB** (local or cloud)
- **Redis** (local or cloud)
- **RabbitMQ** (local or Docker)
- **Gmail account** (for SMTP)

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd Chat-app-microservices
```

### 2. Install dependencies for both services

**User Service:**

```bash
cd backend/user
npm install
```

**Mail Service:**

```bash
cd backend/mail
npm install
```

## ⚙️ Configuration

### User Service Environment Variables

Create `backend/user/.env`:

```env
# Server
PORT=5000

# MongoDB
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/chat-app

# Redis
REDIS_URI=redis://default:password@host:port

# RabbitMQ
RABBITMQ_URL=amqp://username:password@localhost:5672

# JWT Secret (generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
JWT_SECRET=your-super-secret-jwt-key-here
```

### Mail Service Environment Variables

Create `backend/mail/.env`:

```env
# Server
PORT=5001

# RabbitMQ
RABBITMQ_URL=amqp://username:password@localhost:5672

# Gmail SMTP
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

**Note:** For Gmail, you need to generate an [App Password](https://support.google.com/accounts/answer/185833).

## 🚀 Running the Services

### Development Mode

**Terminal 1 - User Service:**

```bash
cd backend/user
npm run dev
```

**Terminal 2 - Mail Service:**

```bash
cd backend/mail
npm run dev
```

### Production Mode

**Build:**

```bash
# User Service
cd backend/user
npm run build

# Mail Service
cd backend/mail
npm run build
```

**Start:**

```bash
# User Service
cd backend/user
npm start

# Mail Service
cd backend/mail
npm start
```

## 📚 API Documentation

See [backend/user/API_DOCS.md](backend/user/API_DOCS.md) for complete API documentation.

### Quick API Overview

#### Public Endpoints (No Auth)

- `POST /api/v1/login` - Send OTP to email
- `POST /api/v1/verify` - Verify OTP & get JWT token

#### Protected Endpoints (Requires Auth)

- `GET /api/v1/user/profile` - Get user profile
- `POST /api/v1/user/update` - Update username
- `GET /api/v1/user/all` - Get all users
- `GET /api/v1/user/:username` - Get user by username

## 🧪 Testing

### Test Login Flow

**1. Request OTP:**

```bash
curl -X POST http://localhost:5000/api/v1/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
```

**2. Check your email for the OTP (beautiful HTML email!)**

**3. Verify OTP:**

```bash
curl -X POST http://localhost:5000/api/v1/verify \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "otp": "123456"}'
```

**4. Use the returned JWT token:**

```bash
curl -X GET http://localhost:5000/api/v1/user/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🎨 Features

### ✨ User Service Features

- ✅ **Passwordless Authentication** - OTP via email
- ✅ **JWT Tokens** - Secure, stateless auth (7-day expiry)
- ✅ **Rate Limiting** - 1 OTP request per minute
- ✅ **Auto User Creation** - Creates user on first login
- ✅ **Username Uniqueness** - Prevents duplicates
- ✅ **Redis Caching** - Fast OTP storage (5-min expiry)
- ✅ **Microservices Ready** - Decoupled architecture

### 💌 Mail Service Features

- ✅ **Beautiful HTML Emails** - Gradient designs, modern UI
- ✅ **Responsive Templates** - Works on all devices
- ✅ **Async Processing** - RabbitMQ message queue
- ✅ **Gmail Integration** - SMTP with app passwords
- ✅ **Error Handling** - Robust retry logic

## 📁 Project Structure

```
Chat-app-microservices/
├── backend/
│   ├── user/                    # User microservice
│   │   ├── src/
│   │   │   ├── config/         # DB, Redis, RabbitMQ, Env
│   │   │   ├── controllers/    # Business logic
│   │   │   ├── middleware/     # Auth middleware
│   │   │   ├── model/          # Mongoose models
│   │   │   ├── routes/         # API routes
│   │   │   ├── lib/            # Utilities
│   │   │   └── index.ts        # Entry point
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── API_DOCS.md
│   │
│   └── mail/                    # Mail microservice
│       ├── src/
│       │   ├── config/         # RabbitMQ, Env
│       │   ├── lib/            # Nodemailer
│       │   └── index.ts        # Entry point
│       ├── package.json
│       └── tsconfig.json
│
├── .gitignore
└── README.md
```

## 🔐 Security Best Practices

- ✅ **Environment Variables** - All secrets in `.env` files
- ✅ **JWT Tokens** - Secure authentication
- ✅ **Rate Limiting** - Prevents abuse
- ✅ **OTP Expiry** - 5-minute timeout
- ✅ **HTTPS Ready** - Use reverse proxy in production
- ✅ **Input Validation** - All endpoints validated

## 🐳 Docker Support (Coming Soon)

```yaml
# docker-compose.yml
version: "3.8"
services:
  user-service:
    build: ./backend/user
    ports:
      - "5000:5000"

  mail-service:
    build: ./backend/mail
    ports:
      - "5001:5001"

  mongodb:
    image: mongo:latest

  redis:
    image: redis:latest

  rabbitmq:
    image: rabbitmq:3-management
```

## 🛣️ Roadmap

- [ ] **Chat Service** - Real-time messaging with Socket.io
- [ ] **Notification Service** - Push notifications
- [ ] **API Gateway** - Single entry point
- [ ] **Docker Compose** - Easy deployment
- [ ] **Kubernetes** - Orchestration
- [ ] **Monitoring** - Prometheus + Grafana
- [ ] **CI/CD** - GitHub Actions

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - feel free to use this project for learning or production!

## 👨‍💻 Author

Built with ❤️ by Athul

---

**Happy Coding! 🚀**
