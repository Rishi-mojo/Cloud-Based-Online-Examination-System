# Cloud-Based Online Examination System
Major project starter implementation using React, Node.js, Express and MongoDB.

## Features
- JWT authentication with student/admin roles
- Admin exam creation with MCQ questions
- Student exam listing and timed attempts
- Autosave answers and submit attempt
- Automatic MCQ evaluation and result history
- REST API with validation and role protection

## Requirements
Node.js 20+, npm, MongoDB (local or MongoDB Atlas).

## Run locally
1. Copy `server/.env.example` to `server/.env` and set `MONGO_URI`, `JWT_SECRET`.
2. In one terminal:
   ```bash
   cd server && npm install && npm run dev
   ```
3. In another terminal:
   ```bash
   cd client && npm install && npm run dev
   ```
4. Open http://localhost:5173

Create the first admin by registering a user, then promote that account in MongoDB:
`db.users.updateOne({email:"admin@example.com"}, {$set:{role:"admin"}})`
Do not expose public admin registration in a production deployment.

## Important production work
This is a functional academic project baseline, not a certified high-stakes exam platform. Before real deployment add HTTPS, rate limiting, audit logs, backups, stronger proctoring/privacy controls, server-side exam scheduling, question randomization, and security review. Client-side timer is a usability feature; server timestamps remain authoritative.
