# AI Chatbot Application

An AI-powered chatbot application that provides intelligent responses through four specialized AI assistants: General AI, Health AI, Study AI, and Career AI.

## Features

- User Registration and Login
- Secure authentication using JWT
- Four specialized AI assistants:
  - General AI
  - Health AI
  - Study AI
  - Career AI
- Real-time chat using Socket.io
- Create and manage multiple conversations
- Rename and delete conversations
- Chat history saved in MongoDB
- Markdown formatting in AI responses
- Responsive user interface
- Error handling and input validation

## Technologies Used

### Frontend
- Next.js
- React.js
- Tailwind CSS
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
- OpenAI GPT-OSS-120B model

## Project Structure

```text
AI-Chatbot/
│
├── frontend/
│   ├── src/
│   │   └── app/
│   └── package.json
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
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd AI-Chatbot
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and add:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GROQ_API_KEY=your_groq_api_key
```

Add your own credentials. Never upload the `.env` file to GitHub.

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
npm run dev
```

Frontend runs at:

`http://localhost:3000`

## How to Use

1. Open the application in your browser.
2. Register a new account or log in.
3. Select one of the four AI assistants.
4. Start chatting with the selected assistant.
5. View previous conversations from the sidebar.
6. Rename or delete conversations when needed.
7. Log out securely when finished.

## Database

MongoDB is used to store user accounts, conversations, and chat messages.

## Security

- Passwords are hashed before storage.
- JWT authentication protects private API routes.
- Conversation ownership is checked before accessing chat data.
- Input validation is applied to user data and messages.

## Author

Developed as an AI Chatbot project using Next.js, Node.js, Express.js, MongoDB, and Groq API.
