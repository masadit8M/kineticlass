import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT_DIR, 'data'));
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const PORT = Number(process.env.PORT || 3000);

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Persistent JWT secret (uses env var if set, otherwise generates & stores safely in DATA_DIR)
const secretFile = path.join(DATA_DIR, '.jwt_secret');
let JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  if (fs.existsSync(secretFile)) {
    JWT_SECRET = fs.readFileSync(secretFile, 'utf8').trim();
  } else {
    JWT_SECRET = crypto.randomBytes(48).toString('hex');
    fs.writeFileSync(secretFile, JWT_SECRET, { mode: 0o600 });
  }
}

// ============================================================
// Crypto Helpers (scrypt password hashing + HS256 JWT)
// ============================================================
function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(plain, stored) {
  const [salt, keyHex] = String(stored || '').split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(plain, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function b64url(input) {
  return Buffer.from(input).toString('base64url');
}

function signJwt(payload, expiresInDays = 30) {
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const exp = Math.floor(Date.now() / 1000) + expiresInDays * 86400;
  const body = b64url(JSON.stringify({ ...payload, exp }));
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

function verifyJwt(token) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const expected = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const data = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (data.exp && data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch {
    return null;
  }
}

// ============================================================
// SQLite Persistent Database Setup (/data/kineticlass.db)
// ============================================================
const db = new DatabaseSync(path.join(DATA_DIR, 'kineticlass.db'));
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL,
    full_name TEXT NOT NULL,
    specialty TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    student_id TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS students (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    age_text TEXT NOT NULL,
    age_group TEXT NOT NULL,
    avatar_color TEXT NOT NULL,
    parent_name TEXT NOT NULL,
    parent_phone TEXT DEFAULT '',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    day_label TEXT NOT NULL,
    start_time TEXT NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 45,
    location TEXT NOT NULL,
    age_group TEXT NOT NULL,
    coach_id TEXT NOT NULL,
    movement_ids TEXT NOT NULL DEFAULT '[]',
    completed_movements TEXT NOT NULL DEFAULT '[]',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS session_participants (
    session_id TEXT NOT NULL,
    student_id TEXT NOT NULL,
    attendance TEXT DEFAULT 'hadir',
    report_published INTEGER DEFAULT 0,
    published_at TEXT,
    completed_program_ids TEXT DEFAULT '[]',
    scores TEXT DEFAULT '{}',
    mood TEXT DEFAULT 'ceria',
    coach_note TEXT DEFAULT '',
    home_play_ids TEXT DEFAULT '[]',
    PRIMARY KEY (session_id, student_id),
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS photos (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    student_id TEXT NOT NULL,
    filename TEXT NOT NULL,
    caption TEXT DEFAULT '',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
  );
`);

// Ensure Admin account exists & sync password when ADMIN_PASSWORD env var is set in Coolify
const envAdminPass = String(process.env.ADMIN_PASSWORD || '').trim();
const adminExists = db.prepare(`SELECT id FROM users WHERE username = 'admin' LIMIT 1`).get();
if (!adminExists) {
  db.prepare(`
    INSERT INTO users (id, username, password_hash, role, full_name, specialty)
    VALUES (?, ?, ?, 'admin', ?, ?)
  `).run('u-admin', 'admin', hashPassword(envAdminPass || '123'), 'Admin KinetiClass', 'Pengelola Pusat');
  console.log('[DB] Initial Admin account created (username: admin)');
} else if (envAdminPass) {
  db.prepare(`UPDATE users SET password_hash = ? WHERE username = 'admin'`).run(hashPassword(envAdminPass));
  console.log('[DB] Admin password synced from ADMIN_PASSWORD environment variable');
}

function formatIndonesianDate(isoDate) {
  if (!isoDate) return '';
  try {
    const d = new Date(`${isoDate}T00:00:00`);
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  } catch {
    return isoDate;
  }
}

function serializeUser(row) {
  return {
    id: row.id,
    username: row.username,
    role: row.role,
    fullName: row.full_name,
    specialty: row.specialty || '',
    phone: row.phone || '',
    studentId: row.student_id || null
  };
}

function serializeStudent(row) {
  return {
    id: row.id,
    name: row.name,
    ageText: row.age_text,
    ageGroup: row.age_group,
    avatarColor: row.avatar_color,
    parentName: row.parent_name,
    parentPhone: row.parent_phone || ''
  };
}

function buildSessionsList(filterStudentId = null) {
  const sessRows = db.prepare(`SELECT * FROM sessions ORDER BY date DESC, start_time DESC, created_at DESC`).all();
  const partRows = filterStudentId
    ? db.prepare(`SELECT * FROM session_participants WHERE student_id = ?`).all(filterStudentId)
    : db.prepare(`SELECT * FROM session_participants`).all();
  const photoRows = filterStudentId
    ? db.prepare(`SELECT * FROM photos WHERE student_id = ? ORDER BY created_at ASC`).all(filterStudentId)
    : db.prepare(`SELECT * FROM photos ORDER BY created_at ASC`).all();

  const photosByKey = new Map();
  for (const ph of photoRows) {
    const k = `${ph.session_id}::${ph.student_id}`;
    if (!photosByKey.has(k)) photosByKey.set(k, []);
    photosByKey.get(k).push({
      id: ph.id,
      url: `/uploads/${ph.filename}`,
      caption: ph.caption || ''
    });
  }

  const partsBySession = new Map();
  for (const p of partRows) {
    if (!partsBySession.has(p.session_id)) partsBySession.set(p.session_id, []);
    partsBySession.get(p.session_id).push({
      studentId: p.student_id,
      attendance: p.attendance || 'hadir',
      reportPublished: Boolean(p.report_published),
      publishedAt: p.published_at || null,
      completedProgramIds: JSON.parse(p.completed_program_ids || '[]'),
      scores: JSON.parse(p.scores || '{}'),
      mood: p.mood || 'ceria',
      coachNote: p.coach_note || '',
      homePlayIds: JSON.parse(p.home_play_ids || '[]'),
      photos: photosByKey.get(`${p.session_id}::${p.student_id}`) || []
    });
  }

  const result = [];
  for (const s of sessRows) {
    const participants = partsBySession.get(s.id) || [];
    if (filterStudentId && participants.length === 0) continue;
    result.push({
      id: s.id,
      title: s.title,
      date: s.date,
      dayLabel: s.day_label,
      startTime: s.start_time,
      durationMinutes: s.duration_minutes,
      location: s.location,
      ageGroup: s.age_group,
      coachId: s.coach_id,
      movementIds: JSON.parse(s.movement_ids || '[]'),
      completedMovements: JSON.parse(s.completed_movements || '[]'),
      participants
    });
  }
  return result;
}

function getBootstrapData(authUser) {
  if (authUser.role === 'parent') {
    const students = authUser.student_id
      ? db.prepare(`SELECT * FROM students WHERE id = ?`).all(authUser.student_id).map(serializeStudent)
      : [];
    // Parent sees own user + coach names for session display only
    const users = db
      .prepare(`SELECT * FROM users WHERE id = ? OR role = 'coach'`)
      .all(authUser.id)
      .map(serializeUser);
    const sessions = authUser.student_id ? buildSessionsList(authUser.student_id) : [];
    return { currentUser: serializeUser(authUser), users, students, sessions };
  }

  if (authUser.role === 'coach') {
    const users = db
      .prepare(`SELECT * FROM users WHERE role IN ('admin', 'coach')`)
      .all()
      .map(serializeUser);
    const students = db.prepare(`SELECT * FROM students ORDER BY created_at DESC`).all().map(serializeStudent);
    const sessions = buildSessionsList(null);
    return { currentUser: serializeUser(authUser), users, students, sessions };
  }

  // Admin: full data
  const users = db.prepare(`SELECT * FROM users ORDER BY created_at ASC`).all().map(serializeUser);
  const students = db.prepare(`SELECT * FROM students ORDER BY created_at DESC`).all().map(serializeStudent);
  const sessions = buildSessionsList(null);
  return { currentUser: serializeUser(authUser), users, students, sessions };
}

// ============================================================
// HTTP Request & Static File Helpers
// ============================================================
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.gif': 'image/gif',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 15 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function getAuthUser(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const payload = verifyJwt(authHeader.slice(7).trim());
  if (!payload?.uid) return null;
  return db.prepare(`SELECT * FROM users WHERE id = ?`).get(payload.uid) || null;
}

function serveFile(res, filePath, cacheControl = 'public, max-age=3600') {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) return false;
  const ext = path.extname(filePath).toLowerCase();
  const stat = fs.statSync(filePath);
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Content-Length': stat.size,
    'Cache-Control': cacheControl
  });
  fs.createReadStream(filePath).pipe(res);
  return true;
}

function saveBase64Photo(dataUrl) {
  const match = String(dataUrl || '').match(/^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/i);
  if (!match) return null;
  const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
  const buf = Buffer.from(match[2], 'base64');
  const filename = `${Date.now()}_${crypto.randomUUID().slice(0, 8)}.${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buf);
  return filename;
}

// ============================================================
// Main HTTP Server
// ============================================================
const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  try {
    // 1. Health check for Coolify
    if (method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, db: 'sqlite', dataDir: DATA_DIR });
    }

    // 2. Uploaded session photos (/uploads/<filename>)
    if (method === 'GET' && pathname.startsWith('/uploads/')) {
      const safeName = path.basename(decodeURIComponent(pathname.slice('/uploads/'.length)));
      const filePath = path.join(UPLOADS_DIR, safeName);
      if (serveFile(res, filePath, 'public, max-age=31536000, immutable')) return;
      return sendJson(res, 404, { error: 'Foto tidak ditemukan.' });
    }

    // 3. Auth Login
    if (method === 'POST' && pathname === '/api/auth/login') {
      const body = await readJsonBody(req, 64 * 1024);
      const cleanUser = String(body.username || '').trim().toLowerCase();
      const plainPass = String(body.password || '');
      const row = db.prepare(`SELECT * FROM users WHERE username = ?`).get(cleanUser);
      if (!row || !verifyPassword(plainPass, row.password_hash)) {
        return sendJson(res, 401, { error: 'Username atau password tidak cocok. Cek kembali akun buatan Admin.' });
      }
      const token = signJwt({ uid: row.id, role: row.role });
      return sendJson(res, 200, { token, ...getBootstrapData(row) });
    }

    // 4. All other /api/* routes require authentication
    if (pathname.startsWith('/api/')) {
      const authUser = getAuthUser(req);
      if (!authUser) return sendJson(res, 401, { error: 'Sesi login berakhir. Silakan login kembali.' });

      // Bootstrap
      if (method === 'GET' && pathname === '/api/bootstrap') {
        return sendJson(res, 200, getBootstrapData(authUser));
      }

      // Admin: Create Coach
      if (method === 'POST' && pathname === '/api/admin/coaches') {
        if (authUser.role !== 'admin') return sendJson(res, 403, { error: 'Khusus Admin.' });
        const body = await readJsonBody(req, 64 * 1024);
        const username = String(body.username || '').trim().toLowerCase();
        const password = String(body.password || '').trim();
        const fullName = String(body.fullName || '').trim();
        const specialty = String(body.specialty || '').trim() || 'Pengajar KinetiClass';
        if (!username || !password || !fullName) {
          return sendJson(res, 400, { error: 'Nama, username, dan password wajib diisi.' });
        }
        const exists = db.prepare(`SELECT id FROM users WHERE username = ?`).get(username);
        if (exists) return sendJson(res, 409, { error: 'Username sudah dipakai. Gunakan username lain.' });
        const id = 'u-coach-' + crypto.randomUUID().slice(0, 8);
        db.prepare(`
          INSERT INTO users (id, username, password_hash, role, full_name, specialty)
          VALUES (?, ?, ?, 'coach', ?, ?)
        `).run(id, username, hashPassword(password), fullName, specialty);
        return sendJson(res, 201, getBootstrapData(authUser));
      }

      // Admin: Create Student + Parent Account
      if (method === 'POST' && pathname === '/api/admin/students') {
        if (authUser.role !== 'admin') return sendJson(res, 403, { error: 'Khusus Admin.' });
        const body = await readJsonBody(req, 64 * 1024);
        const username = String(body.username || '').trim().toLowerCase();
        const password = String(body.password || '').trim();
        const studentName = String(body.studentName || '').trim();
        const ageText = String(body.ageText || '').trim();
        const ageGroup = String(body.ageGroup || '2-4').trim();
        const parentName = String(body.parentName || '').trim();
        const parentPhone = String(body.parentPhone || '').trim();

        if (!username || !password || !studentName || !parentName) {
          return sendJson(res, 400, { error: 'Data anak, orang tua, username & password wajib diisi.' });
        }
        const exists = db.prepare(`SELECT id FROM users WHERE username = ?`).get(username);
        if (exists) return sendJson(res, 409, { error: 'Username orang tua sudah dipakai.' });

        const palette = ['#1D9A8E', '#F47B38', '#E85D4A', '#8B68C9', '#78BC42', '#4D7EA8'];
        const stuCount = db.prepare(`SELECT COUNT(*) AS c FROM students`).get().c;
        const studentId = 's-' + crypto.randomUUID().slice(0, 8);
        const parentUserId = 'u-p-' + crypto.randomUUID().slice(0, 8);

        db.prepare(`
          INSERT INTO students (id, name, age_text, age_group, avatar_color, parent_name, parent_phone)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(studentId, studentName, ageText || '3 Tahun', ageGroup, palette[stuCount % palette.length], parentName, parentPhone);

        db.prepare(`
          INSERT INTO users (id, username, password_hash, role, full_name, phone, student_id)
          VALUES (?, ?, ?, 'parent', ?, ?, ?)
        `).run(parentUserId, username, hashPassword(password), `${parentName} (${studentName.split(' ')[0]})`, parentPhone, studentId);

        return sendJson(res, 201, getBootstrapData(authUser));
      }

      // Admin: Update User Password (or user updates own password)
      const passMatch = pathname.match(/^\/api\/admin\/users\/([^/]+)\/password$/);
      if (method === 'PATCH' && passMatch) {
        const targetId = decodeURIComponent(passMatch[1]);
        if (authUser.role !== 'admin' && authUser.id !== targetId) {
          return sendJson(res, 403, { error: 'Tidak punya akses.' });
        }
        const body = await readJsonBody(req, 32 * 1024);
        const newPassword = String(body.password || '').trim();
        if (!newPassword) return sendJson(res, 400, { error: 'Password baru tidak boleh kosong.' });
        db.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).run(hashPassword(newPassword), targetId);
        return sendJson(res, 200, { ok: true });
      }

      // Admin: Delete Account
      const delMatch = pathname.match(/^\/api\/admin\/users\/([^/]+)$/);
      if (method === 'DELETE' && delMatch) {
        if (authUser.role !== 'admin') return sendJson(res, 403, { error: 'Khusus Admin.' });
        const targetId = decodeURIComponent(delMatch[1]);
        const target = db.prepare(`SELECT * FROM users WHERE id = ?`).get(targetId);
        if (!target || target.role === 'admin') {
          return sendJson(res, 400, { error: 'Akun Admin utama tidak dapat dihapus.' });
        }
        if (target.student_id) {
          const phs = db.prepare(`SELECT filename FROM photos WHERE student_id = ?`).all(target.student_id);
          for (const ph of phs) {
            const fp = path.join(UPLOADS_DIR, ph.filename);
            if (fs.existsSync(fp)) fs.unlinkSync(fp);
          }
          db.prepare(`DELETE FROM students WHERE id = ?`).run(target.student_id);
        }
        db.prepare(`DELETE FROM users WHERE id = ?`).run(targetId);
        return sendJson(res, 200, getBootstrapData(authUser));
      }

      // Admin: Create Session
      if (method === 'POST' && pathname === '/api/admin/sessions') {
        if (authUser.role !== 'admin') return sendJson(res, 403, { error: 'Khusus Admin.' });
        const body = await readJsonBody(req, 128 * 1024);
        const id = 'ses-' + crypto.randomUUID().slice(0, 8);
        const title = String(body.title || '').trim();
        const date = String(body.date || '');
        const startTime = String(body.startTime || '09:00');
        const durationMinutes = Number(body.durationMinutes) || 45;
        const location = String(body.location || 'Studio Utama').trim();
        const ageGroup = String(body.ageGroup || '2-4');
        const coachId = String(body.coachId || '');
        const movementIds = Array.isArray(body.movementIds) ? body.movementIds : [];
        const studentIds = Array.isArray(body.studentIds) ? body.studentIds : [];

        if (!title || !date || !coachId || movementIds.length === 0) {
          return sendJson(res, 400, { error: 'Judul, tanggal, coach, dan minimal 1 gerakan wajib diisi.' });
        }

        db.prepare(`
          INSERT INTO sessions (id, title, date, day_label, start_time, duration_minutes, location, age_group, coach_id, movement_ids, completed_movements)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '[]')
        `).run(id, title, date, formatIndonesianDate(date), startTime, durationMinutes, location, ageGroup, coachId, JSON.stringify(movementIds));

        const defaultScores = JSON.stringify(Object.fromEntries(movementIds.map(m => [m, 3])));
        const defaultHome = JSON.stringify(movementIds.slice(0, 1));
        const insPart = db.prepare(`
          INSERT OR IGNORE INTO session_participants
          (session_id, student_id, attendance, report_published, completed_program_ids, scores, mood, coach_note, home_play_ids)
          VALUES (?, ?, 'hadir', 0, ?, ?, 'ceria', '', ?)
        `);
        for (const sid of studentIds) {
          insPart.run(id, sid, JSON.stringify(movementIds), defaultScores, defaultHome);
        }
        return sendJson(res, 201, getBootstrapData(authUser));
      }

      // Admin: Add participant to existing session
      const addPartMatch = pathname.match(/^\/api\/admin\/sessions\/([^/]+)\/participants$/);
      if (method === 'POST' && addPartMatch) {
        if (authUser.role !== 'admin') return sendJson(res, 403, { error: 'Khusus Admin.' });
        const sessionId = decodeURIComponent(addPartMatch[1]);
        const body = await readJsonBody(req, 32 * 1024);
        const studentId = String(body.studentId || '');
        const ses = db.prepare(`SELECT * FROM sessions WHERE id = ?`).get(sessionId);
        if (!ses || !studentId) return sendJson(res, 404, { error: 'Sesi atau peserta tidak ditemukan.' });
        const movs = JSON.parse(ses.movement_ids || '[]');
        db.prepare(`
          INSERT OR IGNORE INTO session_participants
          (session_id, student_id, attendance, report_published, completed_program_ids, scores, mood, coach_note, home_play_ids)
          VALUES (?, ?, 'hadir', 0, ?, ?, 'ceria', '', ?)
        `).run(
          sessionId,
          studentId,
          JSON.stringify(movs),
          JSON.stringify(Object.fromEntries(movs.map(m => [m, 3]))),
          JSON.stringify(movs.slice(0, 1))
        );
        return sendJson(res, 200, getBootstrapData(authUser));
      }

      // Coach/Admin: Toggle rundown movement done
      const toggleMovMatch = pathname.match(/^\/api\/sessions\/([^/]+)\/toggle-movement$/);
      if (method === 'POST' && toggleMovMatch) {
        if (!['admin', 'coach'].includes(authUser.role)) return sendJson(res, 403, { error: 'Khusus Coach/Admin.' });
        const sessionId = decodeURIComponent(toggleMovMatch[1]);
        const body = await readJsonBody(req, 32 * 1024);
        const movementId = String(body.movementId || '');
        const ses = db.prepare(`SELECT completed_movements FROM sessions WHERE id = ?`).get(sessionId);
        if (!ses) return sendJson(res, 404, { error: 'Sesi tidak ditemukan.' });
        const list = JSON.parse(ses.completed_movements || '[]');
        const next = list.includes(movementId) ? list.filter(x => x !== movementId) : [...list, movementId];
        db.prepare(`UPDATE sessions SET completed_movements = ? WHERE id = ?`).run(JSON.stringify(next), sessionId);
        return sendJson(res, 200, getBootstrapData(authUser));
      }

      // Coach/Admin: Submit student evaluation + photos -> live on VPS & Parent Dashboard!
      const evalMatch = pathname.match(/^\/api\/sessions\/([^/]+)\/participants\/([^/]+)\/evaluate$/);
      if (method === 'POST' && evalMatch) {
        if (!['admin', 'coach'].includes(authUser.role)) return sendJson(res, 403, { error: 'Khusus Coach/Admin.' });
        const sessionId = decodeURIComponent(evalMatch[1]);
        const studentId = decodeURIComponent(evalMatch[2]);
        const body = await readJsonBody(req, 15 * 1024 * 1024);

        const now = new Date();
        const pad = n => String(n).padStart(2, '0');
        const publishedAt = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

        db.prepare(`
          UPDATE session_participants
          SET attendance = ?,
              report_published = 1,
              published_at = ?,
              completed_program_ids = ?,
              scores = ?,
              mood = ?,
              coach_note = ?,
              home_play_ids = ?
          WHERE session_id = ? AND student_id = ?
        `).run(
          String(body.attendance || 'hadir'),
          publishedAt,
          JSON.stringify(Array.isArray(body.completedProgramIds) ? body.completedProgramIds : []),
          JSON.stringify(body.scores || {}),
          String(body.mood || 'ceria'),
          String(body.coachNote || ''),
          JSON.stringify(Array.isArray(body.homePlayIds) ? body.homePlayIds : []),
          sessionId,
          studentId
        );

        // Sync photos on disk (/data/uploads)
        const incomingPhotos = Array.isArray(body.photos) ? body.photos : [];
        const existingRows = db
          .prepare(`SELECT id, filename FROM photos WHERE session_id = ? AND student_id = ?`)
          .all(sessionId, studentId);
        const keepIds = new Set(incomingPhotos.filter(p => p.url && p.url.startsWith('/uploads/')).map(p => p.id));

        for (const row of existingRows) {
          if (!keepIds.has(row.id)) {
            const fp = path.join(UPLOADS_DIR, row.filename);
            if (fs.existsSync(fp)) fs.unlinkSync(fp);
            db.prepare(`DELETE FROM photos WHERE id = ?`).run(row.id);
          }
        }

        const insPhoto = db.prepare(`
          INSERT INTO photos (id, session_id, student_id, filename, caption)
          VALUES (?, ?, ?, ?, ?)
        `);
        for (const ph of incomingPhotos) {
          if (ph.url && ph.url.startsWith('data:image/')) {
            const savedFilename = saveBase64Photo(ph.url);
            if (savedFilename) {
              insPhoto.run('ph-' + crypto.randomUUID().slice(0, 8), sessionId, studentId, savedFilename, String(ph.caption || ''));
            }
          }
        }

        return sendJson(res, 200, getBootstrapData(authUser));
      }

      return sendJson(res, 404, { error: 'Endpoint API tidak ditemukan.' });
    }

    // 5. Static Built Frontend (dist/) + SPA Fallback
    if (method === 'GET') {
      const cleanRel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
      const target = path.resolve(DIST_DIR, cleanRel);
      if (target.startsWith(DIST_DIR) && fs.existsSync(target) && fs.statSync(target).isFile()) {
        const isAsset = pathname.startsWith('/assets/') || pathname.startsWith('/gifs/');
        serveFile(res, target, isAsset ? 'public, max-age=604800' : 'no-cache');
        return;
      }
      // SPA fallback
      const indexHtml = path.join(DIST_DIR, 'index.html');
      if (serveFile(res, indexHtml, 'no-cache')) return;
    }

    sendJson(res, 404, { error: 'Halaman tidak ditemukan.' });
  } catch (err) {
    console.error('[SERVER ERROR]', err);
    if (err.message === 'PAYLOAD_TOO_LARGE') {
      return sendJson(res, 413, { error: 'Ukuran foto terlalu besar (maksimal 15 MB per submit).' });
    }
    sendJson(res, 500, { error: 'Terjadi kesalahan pada server KinetiClass.' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`KinetiClass Full-Stack Server listening on http://0.0.0.0:${PORT}`);
  console.log(`Persistent Data Directory: ${DATA_DIR}`);
});
