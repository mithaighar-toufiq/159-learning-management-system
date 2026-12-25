// 159 Learning Management System - Express backend
// Built by MITHAIGHAR TOUFIQ
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');
const LEVELS = ['beginner', 'intermediate', 'advanced'];
const PASS_PERCENT = 60;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const now = () => new Date().toISOString();
const bad = (res, msg) => res.status(400).json({ error: msg });
const notFound = (res, what) => res.status(404).json({ error: what + ' not found' });
const conflict = (res, msg) => res.status(409).json({ error: msg });
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
const isEmail = (v) => typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

function makeCourse(fields) {
  return {
    id: uid(),
    title: fields.title.trim(),
    description: typeof fields.description === 'string' ? fields.description : '',
    category: isNonEmptyString(fields.category) ? fields.category.trim() : 'General',
    level: LEVELS.includes(fields.level) ? fields.level : 'beginner',
    priceINR: typeof fields.priceINR === 'number' ? fields.priceINR : 0,
    instructor: isNonEmptyString(fields.instructor) ? fields.instructor.trim() : 'TBA',
    lessons: Array.isArray(fields.lessons)
      ? fields.lessons
          .filter((l) => l && isNonEmptyString(l.title))
          .map((l) => ({
            id: uid(), title: l.title.trim(),
            durationMins: typeof l.durationMins === 'number' && l.durationMins > 0 ? l.durationMins : 10,
          }))
      : [],
    createdAt: now(),
    updatedAt: now(),
  };
}

function seed() {
  const c1 = makeCourse({
    title: 'JavaScript Fundamentals', description: 'Variables, functions, arrays, objects and DOM basics.',
    category: 'Programming', level: 'beginner', priceINR: 1499, instructor: 'Toufiq',
    lessons: [
      { title: 'Variables and Types', durationMins: 25 },
      { title: 'Functions Deep Dive', durationMins: 40 },
      { title: 'Arrays and Objects', durationMins: 35 },
      { title: 'DOM Manipulation', durationMins: 45 },
    ],
  });
  const c2 = makeCourse({
    title: 'Node.js and Express APIs', description: 'Build REST APIs with Express, routing, middleware and JSON stores.',
    category: 'Programming', level: 'intermediate', priceINR: 2499, instructor: 'Toufiq',
    lessons: [
      { title: 'Node Runtime Basics', durationMins: 30 },
      { title: 'Express Routing', durationMins: 40 },
      { title: 'Middleware and Validation', durationMins: 35 },
    ],
  });
  const c3 = makeCourse({
    title: 'Class 10 Mathematics', description: 'Algebra, geometry, trigonometry and statistics for board exams.',
    category: 'School', level: 'beginner', priceINR: 999, instructor: 'Kruthika',
    lessons: [
      { title: 'Real Numbers', durationMins: 30 },
      { title: 'Polynomials', durationMins: 35 },
      { title: 'Triangles', durationMins: 40 },
    ],
  });
  const s1 = { id: uid(), name: 'Demo Student', email: 'demo.student@example.com', createdAt: now() };
  const s2 = { id: uid(), name: 'Ayesha Khan', email: 'ayesha@example.com', createdAt: now() };
  const enrollment = {
    id: uid(), studentId: s1.id, courseId: c1.id,
    completedLessonIds: [c1.lessons[0].id], enrolledAt: now(),
  };
  return {
    courses: [c1, c2, c3],
    students: [s1, s2],
    enrollments: [enrollment],
    quizAttempts: [],
    certificates: [],
  };
}

let db;
function save() { fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2)); }
function load() {
  try {
    db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    if (!db || !Array.isArray(db.courses) || !Array.isArray(db.students) ||
        !Array.isArray(db.enrollments) || !Array.isArray(db.quizAttempts) ||
        !Array.isArray(db.certificates)) throw new Error('bad shape');
  } catch {
    db = seed();
    save();
  }
}
load();

const findCourse = (id) => db.courses.find((c) => c.id === id);
const findStudent = (id) => db.students.find((s) => s.id === id);

function progressOf(enrollment) {
  const course = findCourse(enrollment.courseId);
  const total = course ? course.lessons.length : 0;
  const done = enrollment.completedLessonIds.length;
  return {
    lessonsTotal: total,
    lessonsCompleted: done,
    progressPercent: total ? Math.round((done / total) * 100) : 0,
  };
}
const enrollmentView = (e) => ({ ...e, ...progressOf(e) });
const courseView = (c) => ({
  ...c,
  lessonCount: c.lessons.length,
  enrolledCount: db.enrollments.filter((e) => e.courseId === c.id).length,
});

function maybeIssueCertificate(enrollment) {
  const { progressPercent, lessonsTotal } = progressOf(enrollment);
  if (lessonsTotal === 0 || progressPercent < 100) return null;
  const existing = db.certificates.find(
    (cert) => cert.studentId === enrollment.studentId && cert.courseId === enrollment.courseId);
  if (existing) return existing;
  const cert = {
    id: uid(),
    studentId: enrollment.studentId,
    courseId: enrollment.courseId,
    code: 'CERT-' + uid().toUpperCase(),
    issuedAt: now(),
  };
  db.certificates.push(cert);
  return cert;
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: '159-learning-management-system', courses: db.courses.length, time: now() });
});

// ---- Courses ----
app.get('/api/courses', (req, res) => {
  let courses = [...db.courses];
  const { category, level, search } = req.query;
  if (level !== undefined) {
    if (!LEVELS.includes(level)) return bad(res, 'level must be one of: ' + LEVELS.join(', '));
    courses = courses.filter((c) => c.level === level);
  }
  if (category) courses = courses.filter((c) => c.category.toLowerCase() === String(category).toLowerCase());
  if (search) {
    const q = String(search).toLowerCase();
    courses = courses.filter((c) =>
      c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));
  }
  res.json(courses.map(courseView));
});

app.post('/api/courses', (req, res) => {
  const body = req.body || {};
  if (!isNonEmptyString(body.title)) return bad(res, 'title is required and must be a non-empty string');
  if (body.level !== undefined && !LEVELS.includes(body.level)) {
    return bad(res, 'level must be one of: ' + LEVELS.join(', '));
  }
  if (body.priceINR !== undefined &&
      (typeof body.priceINR !== 'number' || !Number.isFinite(body.priceINR) || body.priceINR < 0)) {
    return bad(res, 'priceINR must be a non-negative number');
  }
  if (body.lessons !== undefined && !Array.isArray(body.lessons)) return bad(res, 'lessons must be an array');
  if (db.courses.some((c) => c.title.toLowerCase() === body.title.trim().toLowerCase())) {
    return conflict(res, 'A course with this title already exists');
  }
  const course = makeCourse(body);
  db.courses.push(course);
  save();
  res.status(201).json(courseView(course));
});

app.get('/api/courses/:id', (req, res) => {
  const course = findCourse(req.params.id);
  if (!course) return notFound(res, 'Course');
  res.json(courseView(course));
});

app.put('/api/courses/:id', (req, res) => {
  const course = findCourse(req.params.id);
  if (!course) return notFound(res, 'Course');
  const body = req.body || {};
  if (body.title !== undefined && !isNonEmptyString(body.title)) return bad(res, 'title must be a non-empty string');
  if (body.level !== undefined && !LEVELS.includes(body.level)) {
    return bad(res, 'level must be one of: ' + LEVELS.join(', '));
  }
  if (body.priceINR !== undefined &&
      (typeof body.priceINR !== 'number' || !Number.isFinite(body.priceINR) || body.priceINR < 0)) {
    return bad(res, 'priceINR must be a non-negative number');
  }
  if (body.title !== undefined) {
    if (db.courses.some((c) => c.id !== course.id && c.title.toLowerCase() === body.title.trim().toLowerCase())) {
      return conflict(res, 'A course with this title already exists');
    }
    course.title = body.title.trim();
  }
  if (body.description !== undefined) course.description = String(body.description);
  if (body.category !== undefined) course.category = isNonEmptyString(body.category) ? body.category.trim() : 'General';
  if (body.level !== undefined) course.level = body.level;
  if (body.priceINR !== undefined) course.priceINR = body.priceINR;
  if (body.instructor !== undefined) course.instructor = isNonEmptyString(body.instructor) ? body.instructor.trim() : 'TBA';
  course.updatedAt = now();
  save();
  res.json(courseView(course));
});

app.delete('/api/courses/:id', (req, res) => {
  const idx = db.courses.findIndex((c) => c.id === req.params.id);
  if (idx === -1) return notFound(res, 'Course');
  const courseId = req.params.id;
  db.courses.splice(idx, 1);
  db.enrollments = db.enrollments.filter((e) => e.courseId !== courseId);
  db.quizAttempts = db.quizAttempts.filter((a) => a.courseId !== courseId);
  db.certificates = db.certificates.filter((cert) => cert.courseId !== courseId);
  save();
  res.status(204).send();
});

app.post('/api/courses/:id/lessons', (req, res) => {
  const course = findCourse(req.params.id);
  if (!course) return notFound(res, 'Course');
  const body = req.body || {};
  if (!isNonEmptyString(body.title)) return bad(res, 'title is required and must be a non-empty string');
  if (body.durationMins !== undefined &&
      (typeof body.durationMins !== 'number' || !Number.isFinite(body.durationMins) || body.durationMins <= 0)) {
    return bad(res, 'durationMins must be a positive number');
  }
  const lesson = {
    id: uid(), title: body.title.trim(),
    durationMins: typeof body.durationMins === 'number' ? body.durationMins : 10,
  };
  course.lessons.push(lesson);
  course.updatedAt = now();
  save();
  res.status(201).json(lesson);
});

app.delete('/api/courses/:id/lessons/:lessonId', (req, res) => {
  const course = findCourse(req.params.id);
  if (!course) return notFound(res, 'Course');
  const idx = course.lessons.findIndex((l) => l.id === req.params.lessonId);
  if (idx === -1) return notFound(res, 'Lesson');
  course.lessons.splice(idx, 1);
  for (const e of db.enrollments) {
    e.completedLessonIds = e.completedLessonIds.filter((id) => id !== req.params.lessonId);
  }
  course.updatedAt = now();
  save();
  res.status(204).send();
});

// ---- Students ----
app.get('/api/students', (req, res) => res.json(db.students));

app.post('/api/students', (req, res) => {
  const body = req.body || {};
  if (!isNonEmptyString(body.name)) return bad(res, 'name is required and must be a non-empty string');
  if (!isEmail(body.email)) return bad(res, 'email must be a valid email address');
  const email = body.email.trim().toLowerCase();
  if (db.students.some((s) => s.email === email)) {
    return conflict(res, 'A student with this email already exists');
  }
  const student = { id: uid(), name: body.name.trim(), email, createdAt: now() };
  db.students.push(student);
  save();
  res.status(201).json(student);
});

app.get('/api/students/:id', (req, res) => {
  const student = findStudent(req.params.id);
  if (!student) return notFound(res, 'Student');
  const enrollments = db.enrollments.filter((e) => e.studentId === student.id).map(enrollmentView);
  const certificates = db.certificates.filter((c) => c.studentId === student.id);
  res.json({ ...student, enrollments, certificates });
});

app.delete('/api/students/:id', (req, res) => {
  const idx = db.students.findIndex((s) => s.id === req.params.id);
  if (idx === -1) return notFound(res, 'Student');
  const studentId = req.params.id;
  db.students.splice(idx, 1);
  db.enrollments = db.enrollments.filter((e) => e.studentId !== studentId);
  db.quizAttempts = db.quizAttempts.filter((a) => a.studentId !== studentId);
  db.certificates = db.certificates.filter((c) => c.studentId !== studentId);
  save();
  res.status(204).send();
});

// ---- Enrollments and progress ----
app.get('/api/enrollments', (req, res) => {
  let enrollments = [...db.enrollments];
  if (req.query.studentId) enrollments = enrollments.filter((e) => e.studentId === req.query.studentId);
  if (req.query.courseId) enrollments = enrollments.filter((e) => e.courseId === req.query.courseId);
  res.json(enrollments.map(enrollmentView));
});

app.post('/api/enrollments', (req, res) => {
  const body = req.body || {};
  if (!isNonEmptyString(body.studentId)) return bad(res, 'studentId is required');
  if (!isNonEmptyString(body.courseId)) return bad(res, 'courseId is required');
  if (!findStudent(body.studentId)) return notFound(res, 'Student');
  if (!findCourse(body.courseId)) return notFound(res, 'Course');
  if (db.enrollments.some((e) => e.studentId === body.studentId && e.courseId === body.courseId)) {
    return conflict(res, 'Student is already enrolled in this course');
  }
  const enrollment = {
    id: uid(), studentId: body.studentId, courseId: body.courseId,
    completedLessonIds: [], enrolledAt: now(),
  };
  db.enrollments.push(enrollment);
  save();
  res.status(201).json(enrollmentView(enrollment));
});

app.put('/api/enrollments/:id/progress', (req, res) => {
  const enrollment = db.enrollments.find((e) => e.id === req.params.id);
  if (!enrollment) return notFound(res, 'Enrollment');
  const body = req.body || {};
  if (!isNonEmptyString(body.lessonId)) return bad(res, 'lessonId is required');
  const course = findCourse(enrollment.courseId);
  if (!course || !course.lessons.some((l) => l.id === body.lessonId)) {
    return notFound(res, 'Lesson in this course');
  }
  const completed = body.completed !== false;
  if (completed && !enrollment.completedLessonIds.includes(body.lessonId)) {
    enrollment.completedLessonIds.push(body.lessonId);
  }
  if (!completed) {
    enrollment.completedLessonIds = enrollment.completedLessonIds.filter((id) => id !== body.lessonId);
  }
  const certificate = completed ? maybeIssueCertificate(enrollment) : null;
  save();
  res.json({ ...enrollmentView(enrollment), certificate });
});

// ---- Quiz attempts ----
app.get('/api/quiz-attempts', (req, res) => {
  let attempts = [...db.quizAttempts];
  if (req.query.studentId) attempts = attempts.filter((a) => a.studentId === req.query.studentId);
  if (req.query.courseId) attempts = attempts.filter((a) => a.courseId === req.query.courseId);
  res.json(attempts);
});

app.post('/api/quiz-attempts', (req, res) => {
  const body = req.body || {};
  if (!isNonEmptyString(body.studentId)) return bad(res, 'studentId is required');
  if (!isNonEmptyString(body.courseId)) return bad(res, 'courseId is required');
  if (!findStudent(body.studentId)) return notFound(res, 'Student');
  if (!findCourse(body.courseId)) return notFound(res, 'Course');
  if (typeof body.score !== 'number' || typeof body.total !== 'number' ||
      !Number.isFinite(body.score) || !Number.isFinite(body.total) ||
      body.total <= 0 || body.score < 0 || body.score > body.total) {
    return bad(res, 'score and total must be numbers with 0 <= score <= total and total > 0');
  }
  const percent = Math.round((body.score / body.total) * 100);
  const attempt = {
    id: uid(), studentId: body.studentId, courseId: body.courseId,
    score: body.score, total: body.total, percent,
    passed: percent >= PASS_PERCENT, createdAt: now(),
  };
  db.quizAttempts.push(attempt);
  save();
  res.status(201).json(attempt);
});

// ---- Certificates ----
app.get('/api/certificates', (req, res) => {
  let certs = [...db.certificates];
  if (req.query.studentId) certs = certs.filter((c) => c.studentId === req.query.studentId);
  if (req.query.courseId) certs = certs.filter((c) => c.courseId === req.query.courseId);
  res.json(certs.map((cert) => {
    const student = findStudent(cert.studentId);
    const course = findCourse(cert.courseId);
    return {
      ...cert,
      studentName: student ? student.name : null,
      courseTitle: course ? course.title : null,
    };
  }));
});

// ---- Stats ----
app.get('/api/stats', (req, res) => {
  const progresses = db.enrollments.map((e) => progressOf(e).progressPercent);
  const attempts = db.quizAttempts;
  const enrollmentValueINR = db.enrollments.reduce((sum, e) => {
    const course = findCourse(e.courseId);
    return sum + (course ? course.priceINR : 0);
  }, 0);
  res.json({
    totalCourses: db.courses.length,
    totalLessons: db.courses.reduce((n, c) => n + c.lessons.length, 0),
    totalStudents: db.students.length,
    totalEnrollments: db.enrollments.length,
    averageProgressPercent: progresses.length
      ? Math.round(progresses.reduce((a, b) => a + b, 0) / progresses.length) : 0,
    quizAttempts: attempts.length,
    averageQuizPercent: attempts.length
      ? Math.round(attempts.reduce((a, b) => a + b.percent, 0) / attempts.length) : 0,
    certificatesIssued: db.certificates.length,
    enrollmentValueINR,
    categories: [...new Set(db.courses.map((c) => c.category))],
  });
});

app.use('/api', (req, res) => notFound(res, 'Route'));
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') return bad(res, 'Invalid JSON body');
  return next(err);
});

app.listen(PORT, () => {
  console.log('159-learning-management-system listening on http://localhost:' + PORT);
});
