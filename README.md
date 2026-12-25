# 159 Learning Management System - Backend

Built by MITHAIGHAR TOUFIQ

Real Node.js + Express backend for the Learning Management System. Serves the
static frontend from `public/` and exposes a REST API for courses, lessons,
students, enrollments, lesson progress, quiz attempts and certificates.
Reaching 100% lesson progress issues a certificate automatically. Data is
stored in `data.json`, auto-created with seed courses and students on first
run. Seed data is demo content; certificates are not accredited credentials.

## How to run

```bash
npm install
npm start
```

Then open http://localhost:3000 in your browser.
Set a different port with the `PORT` environment variable, for example
`PORT=4000 npm start`.

Note: the bundled frontend in `public/` is the original browser app and keeps
its own state in `localStorage`. The REST API below is the server-side store
for integrations, testing, or wiring the UI to the backend.

## API endpoints

| Method | Path | Description |
| --- | --- | --- |
| GET | `/health` | Health check |
| GET | `/api/courses` | List courses; filters `?category=`, `?level=beginner\|intermediate\|advanced`, `?search=` |
| POST | `/api/courses` | Create course `{ title, description?, category?, level?, priceINR?, instructor?, lessons?[] }` |
| GET | `/api/courses/:id` | Get course with lesson and enrollment counts |
| PUT | `/api/courses/:id` | Update course fields |
| DELETE | `/api/courses/:id` | Delete course (cascades enrollments, attempts, certificates) |
| POST | `/api/courses/:id/lessons` | Add lesson `{ "title": "...", "durationMins": 30 }` |
| DELETE | `/api/courses/:id/lessons/:lessonId` | Delete lesson |
| GET | `/api/students` | List students |
| POST | `/api/students` | Create student `{ "name": "...", "email": "..." }` |
| GET | `/api/students/:id` | Student with enrollments (with progress) and certificates |
| DELETE | `/api/students/:id` | Delete student (cascades enrollments, attempts, certificates) |
| GET | `/api/enrollments` | List enrollments; filters `?studentId=`, `?courseId=` |
| POST | `/api/enrollments` | Enroll `{ "studentId": "...", "courseId": "..." }` |
| PUT | `/api/enrollments/:id/progress` | Mark lesson `{ "lessonId": "...", "completed": true }`; certificate issued at 100% |
| GET | `/api/quiz-attempts` | List attempts; filters `?studentId=`, `?courseId=` |
| POST | `/api/quiz-attempts` | Record attempt `{ studentId, courseId, score, total }`; pass mark 60% |
| GET | `/api/certificates` | List certificates; filters `?studentId=`, `?courseId=` |
| GET | `/api/stats` | Course/lesson/student/enrollment counts, average progress and quiz score, enrollment value in INR |

## Errors

- `400` - validation failed (empty title, bad level, negative price, bad email, score out of range)
- `404` - course, lesson, student or enrollment not found
- `409` - duplicate course title, duplicate student email, or already enrolled

## Files

- `server.js` - Express server and REST API
- `public/` - static frontend (index.html, style.css, script.js)
- `data.json` - JSON data store, auto-created on first run (gitignored)

Built by MITHAIGHAR TOUFIQ
