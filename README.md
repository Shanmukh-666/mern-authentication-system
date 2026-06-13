# MERN Authentication System

A secure, full-stack web application implementing industry-standard authentication. This project demonstrates user registration, login, JWT session management, and protected routing.

## 🛠 Tech Stack
- **Frontend:** React, React Router, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Security:** JSON Web Tokens (JWT), Bcrypt

---

## ⚙️ Installation & Setup

Follow these steps to set up the project on your local machine.

### 1. Clone the repository
```bash
git clone https://github.com/your-username/mern-authentication-system.git
cd mern-authentication-system
```
### 2. Configure Backend
```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file and add the following keys:
# PORT=5000
# MONGO_URI=your_mongodb_connection_string
# JWT_SECRET=your_super_secret_key
```

### 3. Configure Frontend
```bash
# Navigate to frontend
cd ../frontend

# Install dependencies
npm install
```
## 🚀 How to Run the App
You will need two terminal windows to run both the backend and frontend simultaneously.

### Terminal 1 (Backend)
```bash
cd backend
npm run dev
```

### Terminal 2 (Frontend)
```bash
cd frontend
npm run dev
```

The application will be available at http://localhost:5173 (or the port specified by your Vite/React config).

### 🛡 Security Policy
Ignore Files: Ensure your .gitignore includes node_modules/ and .env.

Environment Variables: Never share your .env file publicly.
