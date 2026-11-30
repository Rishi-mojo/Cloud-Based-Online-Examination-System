# CLOUD-BASED ONLINE EXAMINATION SYSTEM
## Major Project Report

**Submitted by:** [Student Name]  
**Roll/Admission No.:** [ID]  
**Course:** B.Tech Computer Science and Engineering  
**Institution:** [University/College]  
**Academic Session:** [Year]  
**Project Guide:** [Guide Name]

## Certificate
This is to certify that the project titled “Cloud-Based Online Examination System” is a bona fide work carried out by [Student Name] under my supervision in partial fulfilment of the requirements for the award of the B.Tech degree in Computer Science and Engineering.

**Guide Signature:** __________  **HOD:** __________

## Declaration
I declare that this project report is my original academic work and that all sources used have been acknowledged.

## Acknowledgement
I express my sincere gratitude to my project guide, faculty members, department and peers for their guidance and support during the development of this project.

## Abstract
The Cloud-Based Online Examination System is a web application that digitizes the examination process. It provides authenticated access for students and administrators, supports exam creation, timed attempts, answer submission and automatic evaluation of multiple-choice questions. The application uses React for the user interface, Node.js and Express for REST APIs, and MongoDB for persistent storage. The cloud-ready design separates the client, application server and database so that each layer can be deployed and scaled independently. The system aims to reduce paperwork, accelerate evaluation, improve accessibility and simplify examination administration.

## 1. Introduction
Traditional examinations require physical infrastructure, printed question papers, manual invigilation and manual evaluation. These processes can be time-consuming and costly. A web-based examination platform can make assessment more accessible and streamline result processing. Cloud deployment further enables remote access and flexible scaling.

## 2. Problem Statement
Manual examination workflows involve administrative overhead, delayed results, paper consumption and difficulty managing large groups of candidates. The proposed system centralizes exam management and automates objective-question evaluation.

## 3. Objectives
- Provide secure student authentication.
- Allow administrators to create and publish examinations.
- Allow students to take timed online examinations.
- Save selected answers to the server.
- Automatically evaluate objective questions.
- Store and display examination results.
- Provide a cloud-deployable architecture.

## 4. Scope
The current implementation supports student registration/login, administrator role protection, MCQ exam creation, timed attempts, answer saving, submission and result calculation. Future versions can add descriptive-answer evaluation, scheduling, question banks, analytics, accessibility features and privacy-preserving proctoring.

## 5. Existing and Proposed System
**Existing system:** Paper-based tests, manual checking, physical attendance and slower result publication.  
**Proposed system:** Browser-based exams, centralized records, automatic MCQ marking and cloud-hostable services.

## 6. Technology Stack
- Frontend: React, HTML, CSS and JavaScript.
- Backend: Node.js and Express.
- Database: MongoDB with Mongoose.
- Authentication: JSON Web Tokens and bcrypt password hashing.
- Development tools: VS Code, npm, Git and MongoDB.
- Deployment options: Static frontend hosting, Node hosting/container, MongoDB Atlas.

## 7. System Architecture
The student/admin browser sends HTTPS requests to the React frontend. The frontend calls Express REST APIs. The API authenticates users, applies role-based authorization, performs exam/attempt operations and reads/writes MongoDB documents. Passwords are stored as salted hashes; exam answers and results are persisted in the database.

## 8. Modules
1. Authentication: registration, login and identity verification.
2. Admin: create examinations and inspect submitted results.
3. Exam: retrieve published exam content without exposing correct answers.
4. Attempt: start an attempt, save selected options and submit.
5. Evaluation: compare submitted choices with answer keys and calculate marks.
6. Results: show a student's completed exam scores.

## 9. Database Design
**Users:** name, email, passwordHash, role, timestamps.  
**Exams:** title, description, durationMinutes, start/end times, questions, creator, published flag.  
**Questions (embedded):** text, options, correctOption, marks. Correct answers are excluded from student exam API responses.  
**Attempts:** exam reference, student reference, answers, status, startedAt, submittedAt, score and totalMarks. A unique index prevents multiple attempts per student per exam in this baseline.

## 10. Functional Requirements
- User can register and log in.
- Admin can create an exam containing MCQs.
- Student can view published exams.
- Student can start an exam and select answers.
- Answers can be saved through the API.
- Student can submit an attempt.
- System calculates and stores the score.
- Student can view previous results.

## 11. Non-Functional Requirements
- Security: hashed passwords, JWT authentication and role checks.
- Reliability: persistent database storage.
- Usability: responsive web interface.
- Maintainability: separated frontend, backend and data models.
- Scalability: independently deployable application tiers.
- Performance: indexed user and attempt lookups.

## 12. API Summary
- POST `/api/auth/register` — create student account.
- POST `/api/auth/login` — authenticate.
- GET `/api/auth/me` — current user.
- GET `/api/exams` — list published exams.
- POST `/api/exams` — admin creates exam.
- POST `/api/exams/:id/start` — start/resume attempt.
- PUT `/api/attempts/:id/answer` — save selected option.
- POST `/api/attempts/:id/submit` — evaluate and submit.
- GET `/api/results/me` — student's results.
- GET `/api/admin/results` — admin results list.

## 13. Testing Plan
| Test | Input/Action | Expected Result |
|---|---|---|
| Registration | Valid name/email/password | Account created |
| Duplicate registration | Existing email | Conflict response |
| Login | Correct credentials | JWT returned |
| Invalid login | Wrong password | 401 response |
| Student creates exam | Student token | 403 forbidden |
| Admin creates exam | Valid MCQ payload | Exam stored |
| Start exam | Published exam | Attempt returned without answer key |
| Save answer | Valid question and option | Answer persisted |
| Submit | Saved answers | Score calculated and stored |
| Results | Authenticated student | Own results displayed |

## 14. Installation and Execution
1. Install Node.js 20+ and MongoDB or create a MongoDB Atlas cluster.
2. Configure `server/.env` using `.env.example`.
3. Run `cd server && npm install && npm run dev`.
4. Run `cd client && npm install && npm run dev`.
5. Register a user. Promote the intended administrator account directly in MongoDB by setting `role: "admin"`.
6. Open `http://localhost:5173`.

## 15. Limitations and Future Enhancements
The academic baseline uses a browser countdown and does not include full proctoring, question randomization, detailed audit trails or robust multi-device session controls. For production, enforce deadlines and attempt duration on the server, add rate limiting, HTTPS, secure cookie/token strategy, audit logs, backups, monitoring, access reviews and penetration testing. Proctoring should be opt-in, transparent, proportionate and compliant with applicable privacy rules.

## 16. Conclusion
The project demonstrates a full-stack cloud-ready online examination workflow using React, Node.js, Express and MongoDB. It digitizes exam creation, candidate attempts, answer storage and objective evaluation. With additional security, operational controls and testing, it can be extended into a more comprehensive assessment platform.

## References
1. React documentation — https://react.dev/
2. Node.js documentation — https://nodejs.org/docs/
3. Express documentation — https://expressjs.com/
4. MongoDB documentation — https://www.mongodb.com/docs/
5. Mongoose documentation — https://mongoosejs.com/docs/
6. JSON Web Token introduction — https://jwt.io/introduction
