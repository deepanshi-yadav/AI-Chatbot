# AI Chatbot Application

An AI-powered chatbot with four specialized assistants: General AI, Health AI, Study AI, and Career AI.

## Features

- User registration and login with JWT authentication
- Four specialized AI assistants
- Real-time chat using Socket.io
- Create, rename, delete, and reopen conversations
- Chat history stored in MongoDB
- Markdown-formatted AI responses
- Responsive user interface

## Technologies

**Frontend:** React, Vite, Tailwind CSS, React Router, Socket.io Client

**Backend:** Node.js, Express.js, MongoDB, Mongoose, Socket.io, JWT

**AI:** Groq API, OpenAI GPT-OSS-120B model

## Project Structure

- frontend/ — React + Vite application
- backend/ — Express API and Socket.io server

## Local Setup

### Backend

```bash
cd backend
npm install
cd frontend
npm install
npm run dev
Never upload .env files or API secrets to GitHub.
