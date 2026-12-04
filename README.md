# AI Chatbot Application

An AI-powered chatbot application built with React, Node.js, Express.js, and MongoDB. It provides four specialized AI assistants to help users with general queries, health-related information, studies, and career guidance.

## Features

- User Registration and Login
- Secure authentication using JWT
- Four specialized AI assistants:
  - General AI
  - Health AI
  - Study AI
  - Career AI
- AI-powered responses using Groq API
- GPT-OSS-120B AI model integration
- Real-time communication using Socket.io
- Create and manage multiple conversations
- Rename and delete conversations
- Chat history stored in MongoDB
- Markdown formatting in AI responses
- Responsive user interface
- Protected API routes and conversation ownership validation

## Technologies Used

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router
- Socket.io Client
- React Markdown

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Socket.io
- JSON Web Token (JWT)
- bcryptjs

### AI Integration
- Groq API
- OpenAI GPT-OSS-120B Model

## Project Structure

```text
AI-Chatbot/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── page.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Groq API key

### 1. Clone the Repository

```bash
git clone https://github.com/deepanshi-yadav/AI-Chatbot.git
cd AI-Chatbot
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GROQ_API_KEY=your_groq_api_key
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm start
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## How to Use

1. Open the application in your browser.
2. Register a new account.
3. Log in using your credentials.
4. Select one of the four AI assistants.
5. Start a conversation and receive AI-generated responses.
6. View previous conversations from the sidebar.
7. Rename or delete conversations when required.
8. Log out securely.

## Database

MongoDB Atlas is used to store user accounts, conversations, and chat messages.

## Security

- Passwords are hashed using bcryptjs.
- JWT authentication protects private API routes.
- Conversation ownership is verified before accessing chat data.
- API keys and sensitive credentials are stored in environment variables.
- Environment files are excluded from GitHub using `.gitignore`.

## Deployment

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas
- AI Service: Groq API

## Author
**Deepanshi Yadav**
