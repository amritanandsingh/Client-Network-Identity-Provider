# Network Identity Provider Client

A React-based client application for interacting with a Network Identity Provider system. This application provides a user-friendly interface to manage and explore identity policies, user data, transactions, and streaming application access.

## Demo Video

<video width="100%" controls>
  <source src="N_IDPs.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>

## What This App Does

The Network Identity Provider Client is a comprehensive web application that enables users to:

### 1. **View Policy and User Data** (Data Explorer)

- Browse and retrieve user information by User ID
- View and explore policy data by Policy ID
- Display formatted JSON responses with syntax highlighting
- Copy or download JSON data for further analysis
- Configure custom API endpoints for different environments

### 2. **Banking Application** (Transaction)

- Submit financial transactions with app name, user ID, and transaction amount
- Validate and process banking transactions through the identity provider
- View transaction responses and status codes
- Monitor transaction performance metrics

### 3. **Streaming Application** (Streaming App)

- Validate user access to streaming services (e.g., Netflix, Hulu, Disney+)
- Check authorization for streaming applications based on user policies
- Visual feedback with sports images on successful access validation
- View detailed access control responses

The application connects to a backend API (default: `http://localhost:3001`) and provides a unified interface for managing identity-based access control across different application types.

## Getting Started

### Prerequisites

- Node.js and npm installed

### Installation

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000)

### Available Scripts

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
