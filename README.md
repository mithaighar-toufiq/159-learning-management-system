# #159 Learning Management System (Advanced)

Part of the TOUSI 280 project plan (Advanced 48, #153-200).

Built by MITHAIGHAR TOUFIQ

## How to run
Open `index.html` in any browser. Works offline from `file://` - no server, no CDN, no external assets, fonts or images. Data is saved in the browser's localStorage.

## Features
- Dashboard stats: courses, lessons, students, enrollments, average progress, quiz attempts, average score, certificates, enrollment value in INR, category mix, top courses.
- Course catalogue with search, category and level filters, and sorting (title, price, lessons, enrollment).
- Enrollment with duplicate check; per-student "My Learning" view.
- Lesson progress tracking with checkboxes and progress bars; reaching 100% issues a certificate automatically.
- Quizzes with radio-button questions, all-answers validation, scoring, pass mark 60%, correct-answer review, and attempt history.
- Certificates list with search by student, course or code.
- Student / Instructor view switch. Instructor Studio: add, edit and delete courses, add lessons, view all students with average progress.
- Form validation with inline errors, XSS-escaped user text, reset to demo data.

## Honest limits
- Demo / sample data only. Prices, students and certificates are fictional; certificates are not accredited credentials.
- Single-browser demo: no accounts, passwords, payments, video hosting or server sync. Anyone with the browser can edit data.
- Quiz questions are fixed seed data (no quiz editor in this version).

## Files
- `index.html` - structure
- `style.css` - styling (teal and amber, serif, sidebar layout)
- `script.js` - all logic and seed data

Built by MITHAIGHAR TOUFIQ
