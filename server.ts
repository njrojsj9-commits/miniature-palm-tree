import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import multer from 'multer';
import session from 'express-session';
import dotenv from 'dotenv';
import fetch from 'node-fetch';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set('trust proxy', 1);

const isProdHttps =
  process.env.NODE_ENV === 'production' ||
  (process.env.APP_URL ? process.env.APP_URL.startsWith('https://') : false);

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'respect-master-secret-key-2026',
    resave: false,
    saveUninitialized: false,
    proxy: true,
    cookie: {
      httpOnly: true,
      secure: isProdHttps ? 'auto' : false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  })
);

// Ensure uploads and data directories exist
const uploadDir = path.join(__dirname, 'uploads');
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

app.use('/uploads', express.static(uploadDir));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, uniqueSuffix + '-' + safeName);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 },
});

// JSON Database file path
const dbFile = path.join(dataDir, 'db.json');

interface UserData {
  id: string;
  username: string;
  global_name?: string;
  avatar?: string;
  roles: string[];
  primaryRole: string;
  joinedAt: string;
}

interface DBStructure {
  users: Record<string, UserData>;
  attendance: Array<{
    id: string;
    userId: string;
    username: string;
    role: string;
    startTime: string;
    endTime?: string;
    durationMinutes?: number;
    status: 'active' | 'completed';
  }>;
  services: Array<{
    id: string;
    userId: string;
    username: string;
    role: string;
    memberName: string;
    memberDiscordId: string;
    description: string;
    mediaUrl?: string;
    createdAt: string;
  }>;
  requests: Array<{
    id: string;
    userId: string;
    username: string;
    role: string;
    type: 'complaint' | 'promotion' | 'leave' | 'resignation';
    title: string;
    details: string;
    status: 'pending' | 'approved' | 'rejected';
    createdAt: string;
  }>;
  reports: Array<{
    id: string;
    userId: string;
    username: string;
    role: string;
    title: string;
    content: string;
    date: string;
    createdAt: string;
  }>;
  points: Array<{
    id: string;
    targetUserId: string;
    targetUsername: string;
    issuerId: string;
    issuerUsername: string;
    points: number;
    reason: string;
    category: 'interaction' | 'commitment' | 'achievement' | 'violation';
    createdAt: string;
  }>;
  oversightReports: Array<{
    id: string;
    userId: string;
    username: string;
    role: string;
    handledCitizen: string;
    shiftSummary: string;
    issuedWarning: string;
    warningReason: string;
    targetPersonName: string;
    targetPersonDiscordId: string;
    actionExplanation: string;
    photoUrls: string[];
    createdAt: string;
  }>;
  disciplinaryActions: Array<{
    id: string;
    targetUserId: string;
    targetUsername: string;
    issuerId: string;
    issuerUsername: string;
    type: 'assignment' | 'warning' | 'dismissal' | 'promotion';
    reason: string;
    createdAt: string;
  }>;
  txRequests: Array<{
    id: string;
    requesterId: string;
    requesterUsername: string;
    requesterRole: string;
    reason: string;
    personName: string;
    targetId: string;
    status: 'pending' | 'approved';
    confirmationText?: string;
    proofUrl?: string;
    approvedById?: string;
    approvedByUsername?: string;
    approvedByRole?: string;
    approvedAt?: string;
    createdAt: string;
  }>;
  interviews: Array<{
    id: string;
    userId: string;
    username: string;
    candidateName: string;
    candidateDiscordId: string;
    result: 'accepted' | 'rejected' | 'pending';
    details: string;
    mediaUrl?: string;
    createdAt: string;
  }>;
  bans: Array<{
    id: string;
    userId: string;
    username: string;
    personName: string;
    personDiscordId: string;
    reason: string;
    details: string;
    proofUrl?: string;
    createdAt: string;
  }>;
  transfers: Array<{
    id: string;
    userId: string;
    username: string;
    personName: string;
    personDiscordId: string;
    reason: string;
    details: string;
    mediaUrl?: string;
    videoUrl?: string;
    createdAt: string;
  }>;
  compensations: Array<{
    id: string;
    userId: string;
    username: string;
    personName: string;
    personDiscordId: string;
    amount: string;
    reason: string;
    proofUrl?: string;
    createdAt: string;
  }>;
  creators: Array<{
    id: string;
    userId: string;
    username: string;
    creatorName: string;
    age: string;
    discordUsername: string;
    discordId: string;
    accountName: string;
    platform: 'TikTok' | 'YouTube' | 'Kick' | 'Twitch';
    followers: string;
    accountLink: string;
    status: 'pending' | 'accepted' | 'rejected';
    createdAt: string;
  }>;
  logs: Array<{
    id: string;
    userId: string;
    username: string;
    role: string;
    action: string;
    details: string;
    createdAt: string;
  }>;
}

const defaultDB: DBStructure = {
  users: {},
  attendance: [],
  services: [],
  requests: [],
  reports: [],
  points: [],
  oversightReports: [],
  disciplinaryActions: [],
  txRequests: [],
  interviews: [],
  bans: [],
  transfers: [],
  compensations: [],
  creators: [],
  logs: [],
};

function getDB(): DBStructure {
  if (!fs.existsSync(dbFile)) {
    fs.writeFileSync(dbFile, JSON.stringify(defaultDB, null, 2));
    return structuredClone(defaultDB);
  }
  try {
    const data = fs.readFileSync(dbFile, 'utf8');
    const parsed = JSON.parse(data);
    return { ...structuredClone(defaultDB), ...parsed };
  } catch {
    return structuredClone(defaultDB);
  }
}

function saveDB(db: DBStructure) {
  fs.writeFileSync(dbFile, JSON.stringify(db, null, 2));
}

function addLog(userId: string, username: string, role: string, action: string, details: string) {
  const db = getDB();
  db.logs.unshift({
    id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
    userId,
    username,
    role,
    action,
    details,
    createdAt: new Date().toISOString(),
  });
  saveDB(db);
}

const UPPER_ROLES = ['Owner', 'R | Co Owner', 'Founder', 'R | Co Founder'];
const ADMIN_MANAGEMENT_ROLES = [
  'مسؤول الادارة | RM',
  'نائب مسؤول الادارة | RM',
  'مشرف الادارة | RM',
  ...UPPER_ROLES,
];
const OVERSIGHT_MEMBER_ROLES = ['قسم الرقابة | RM', 'مؤهل لدخول الرقابة | RM'];
const OVERSIGHT_LEAD_ROLES = [
  'مسؤول قسم الرقابة | RM',
  'نائب مسؤول قسم الرقابة | RM',
  'مشرف قسم الرقابة | RM',
  ...UPPER_ROLES,
];
const OVERSIGHT_ALL_ROLES = [...OVERSIGHT_MEMBER_ROLES, ...OVERSIGHT_LEAD_ROLES];
const INTERVIEW_ROLES = ['مسؤول المقابلات الادارية', 'قسم المقابلة الادارية', ...UPPER_ROLES];
const BAN_ROLES = ['Ban Manager', 'Ban Team', ...UPPER_ROLES];
const TRANSFER_ROLES = ['مسوؤل النقل | RM', 'قسم النقل | RM', ...UPPER_ROLES];
const COMPENSATION_ROLES = ['مسؤول التعويض | RM', 'التعويض | RM', ...UPPER_ROLES];
const CREATORS_MANAGER_ROLES = ['مسؤول صانع المحتوى | RM', 'نائب مسؤول صانع المحتوى', ...UPPER_ROLES];

const ROLE_MAPPING: Record<string, string> = {
  '1532855006393405592': 'Owner',
  '1556264729817915422': 'R | Co Owner',
  '1532855015889305734': 'Founder',
  '1532855017646592131': 'R | Co Founder',
  '1532855031131406556': 'مسؤول الادارة | RM',
  '1532855033446535348': 'نائب مسؤول الادارة | RM',
  '1532855036386738417': 'مشرف الادارة | RM',
  '1532855055399780393': 'R | Admin Management',
  '1532855056678785134': 'R | Director',
  '1532855058054516848': 'R | Executive',
  '1532855060210385007': 'R | Consel',
  '1532855061678653470': 'R | Commander',
  '1532855063008120998': 'R | Head Admin',
  '1532855065927483432': 'R | Super Admin',
  '1532855067164545226': 'R | Admin',
  '1532855068548927680': 'R | Supervisor',
  '1532855070570578180': 'R | Operator',
  '1532855071937663256': 'R | Moderator',
  '1532855073917632592': 'R | Trusted',
  '1532855075511210015': 'R | Mod',
  '1532855078430445740': 'R | Trial',
  '1532855076975018137': 'R | Support',
  '1532855079986663424': 'R | Staff',
  '1532855021690159276': 'R | TEAM 1',
  '1532855022994591975': 'R | TEAM 2',
  '1532855024755937410': 'R | TEAM 3',
  '1532855108801531996': 'مسؤول قسم الرقابة | RM',
  '1532855111204868156': 'نائب مسؤول قسم الرقابة | RM',
  '1532855112786247972': 'مشرف قسم الرقابة | RM',
  '1532855114216509622': 'قسم الرقابة | RM',
  'role_oversight_qualified': 'مؤهل لدخول الرقابة | RM',
  '1532855264238108882': 'مسؤول المقابلات الادارية',
  '1568317018090774679': 'قسم المقابلة الادارية',
  'role_ban_manager': 'Ban Manager',
  '1532855154489950269': 'Ban Team',
  '1532855147087265902': 'مسوؤل النقل | RM',
  '1532855149184286841': 'قسم النقل | RM',
  '1532855124936884274': 'مسؤول التعويض | RM',
  '1532855126241312768': 'التعويض | RM',
  '1532855166288793670': 'مسؤول صانع المحتوى | RM',
  '1578056369909530844': 'نائب مسؤول صانع المحتوى',
};

const ROLE_HIERARCHY = [
  '1532855006393405592',
  '1556264729817915422',
  '1532855015889305734',
  '1532855017646592131',
  '1532855031131406556',
  '1532855033446535348',
  '1532855036386738417',
  '1532855055399780393',
  '1532855056678785134',
  '1532855058054516848',
  '1532855060210385007',
  '1532855061678653470',
  '1532855063008120998',
  '1532855065927483432',
  '1532855067164545226',
  '1532855068548927680',
  '1532855070570578180',
  '1532855071937663256',
  '1532855073917632592',
  '1532855075511210015',
  '1532855078430445740',
  '1532855076975018137',
  '1532855079986663424',
  '1532855021690159276',
  '1532855022994591975',
  '1532855024755937410',
  '1532855108801531996',
  '1532855111204868156',
  '1532855112786247972',
  '1532855114216509622',
  'role_oversight_qualified',
  '1532855264238108882',
  '1568317018090774679',
  'role_ban_manager',
  '1532855154489950269',
  '1532855147087265902',
  '1532855149184286841',
  '1532855124936884274',
  '1532855126241312768',
  '1532855166288793670',
  '1578056369909530844',
];

function determinePrimaryRole(roleIds: string[]): string {
  for (const id of ROLE_HIERARCHY) {
    if (roleIds.includes(id)) {
      return ROLE_MAPPING[id];
    }
  }
  return roleIds.length > 0 ? ROLE_MAPPING[roleIds[0]] || 'عضو إداري' : 'عضو إداري';
}

function getAuthenticatedUser(req: express.Request): UserData | null {
  const sessionUser = (req.session as any)?.user as UserData | undefined;
  if (!sessionUser || !sessionUser.id) return null;
  const db = getDB();
  const latestUser = db.users[sessionUser.id] || sessionUser;
  (req.session as any).user = latestUser;
  return latestUser;
}

const CLIENT_ID = process.env.DISCORD_CLIENT_ID || '1577543612458213467';
const CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET || '';
const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN || '';
const GUILD_ID = process.env.DISCORD_GUILD_ID_MAIN || process.env.DISCORD_GUILD_ID || '1504831535763951777';
const GUILD_ID_SECOND = process.env.DISCORD_GUILD_ID_SECOND || '';

const getRedirectUri = (req: express.Request) => {
  if (process.env.DISCORD_REDIRECT_URI) {
    return process.env.DISCORD_REDIRECT_URI;
  }
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return `${process.env.APP_URL.replace(/\/$/, '')}/api/auth/discord/callback`;
  }
  const host = req.headers['x-forwarded-host'] || req.get('host');
  const protoHeader = req.headers['x-forwarded-proto'];
  const proto = protoHeader
    ? Array.isArray(protoHeader)
      ? protoHeader[0]
      : protoHeader
    : req.secure
      ? 'https'
      : 'http';
  const cleanProto = String(proto).includes('https') ? 'https' : 'http';
  return `${cleanProto}://${host}/api/auth/discord/callback`;
};

app.get('/api/auth/discord', (req, res) => {
  const redirectUri = getRedirectUri(req);
  (req.session as any).oauthRedirectUri = redirectUri;
  const discordAuthUrl = `https://discord.com/api/oauth2/authorize?client_id=${CLIENT_ID}&redirect_uri=${encodeURIComponent(
    redirectUri
  )}&response_type=code&scope=identify%20guilds.members.read`;
  res.redirect(discordAuthUrl);
});

app.get('/api/auth/discord/callback', async (req, res) => {
  const code = req.query.code as string;
  if (!code) {
    return res.redirect('/?error=no_code');
  }

  const redirectUri = (req.session as any).oauthRedirectUri || getRedirectUri(req);

  try {
    const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
      }),
    });

    const tokenData = (await tokenRes.json()) as any;
    if (!tokenData.access_token) {
      return res.redirect('/?error=token_failed');
    }

    const userRes = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const discordUser = (await userRes.json()) as any;
    if (!discordUser?.id) {
      return res.redirect('/?error=auth_exception');
    }

    const guildIds = [GUILD_ID, GUILD_ID_SECOND].filter(Boolean);
    const roleSet = new Set<string>();

    for (const gId of guildIds) {
      try {
        const memberRes = await fetch(`https://discord.com/api/v10/guilds/${gId}/members/${discordUser.id}`, {
          headers: { Authorization: `Bot ${BOT_TOKEN}` },
        });
        if (memberRes.ok) {
          const memberData = (await memberRes.json()) as any;
          if (Array.isArray(memberData.roles)) {
            memberData.roles.forEach((r: string) => roleSet.add(r));
          }
        }
      } catch (e) {
        console.error('Failed to fetch guild roles:', e);
      }
    }

    const userRoles = Array.from(roleSet);
    const primaryRole = determinePrimaryRole(userRoles);

    const db = getDB();
    const userData: UserData = {
      id: String(discordUser.id),
      username: discordUser.username,
      global_name: discordUser.global_name || discordUser.username,
      avatar: discordUser.avatar
        ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png`
        : 'https://cdn.discordapp.com/embed/avatars/0.png',
      roles: userRoles,
      primaryRole,
      joinedAt: db.users[discordUser.id]?.joinedAt || new Date().toISOString(),
    };

    db.users[userData.id] = userData;
    saveDB(db);

    (req.session as any).user = userData;
    addLog(userData.id, userData.username, userData.primaryRole, 'تسجيل الدخول', 'تم تسجيل الدخول بنجاح عبر ديسكورد');

    res.redirect('/');
  } catch (err) {
    console.error('Discord auth error:', err);
    res.redirect('/?error=auth_exception');
  }
});

app.post('/api/auth/demo-login', (req, res) => {
  const { roleKey, username, discordId } = req.body;
  const roleName = ROLE_MAPPING[roleKey] || roleKey || 'Owner';
  const userId = String(discordId || 'demo_' + Math.floor(Math.random() * 1000000));
  const name = username || 'مشرف تجريبي';

  const db = getDB();
  const userData: UserData = {
    id: userId,
    username: name,
    global_name: name,
    avatar: 'https://cdn.discordapp.com/embed/avatars/1.png',
    roles: roleKey ? [roleKey] : [],
    primaryRole: roleName,
    joinedAt: db.users[userId]?.joinedAt || new Date().toISOString(),
  };

  db.users[userId] = userData;
  saveDB(db);

  (req.session as any).user = userData;
  addLog(userId, name, roleName, 'تسجيل الدخول التجريبي', `تم تسجيل الدخول بحساب تجريبي برتبة ${roleName}`);

  res.json({ success: true, user: userData });
});

app.get('/api/auth/me', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Not authenticated' });
  res.json({ user });
});

app.post('/api/auth/logout', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (user) {
    addLog(user.id, user.username, user.primaryRole, 'تسجيل الخروج', 'تم تسجيل الخروج من المنصة');
  }
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ success: true });
  });
});

// --- Attendance ---
app.post('/api/attendance/start', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const db = getDB();
  const active = db.attendance.find((a) => a.userId === user.id && a.status === 'active');
  if (active) return res.status(400).json({ error: 'الدوام مفعل مسبقاً' });

  const newAttendance = {
    id: 'att_' + Date.now(),
    userId: user.id,
    username: user.username,
    role: user.primaryRole,
    startTime: new Date().toISOString(),
    status: 'active' as const,
  };

  db.attendance.unshift(newAttendance);
  saveDB(db);
  addLog(user.id, user.username, user.primaryRole, 'بدء الدوام', 'بدء جلسة العمل اليومية');

  res.json({ success: true, attendance: newAttendance });
});

app.post('/api/attendance/end', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const db = getDB();
  const active = db.attendance.find((a) => a.userId === user.id && a.status === 'active');
  if (!active) return res.status(400).json({ error: 'لا يوجد دوام نشط حالياً' });

  const endTime = new Date().toISOString();
  const start = new Date(active.startTime).getTime();
  const end = new Date(endTime).getTime();
  const durationMinutes = Math.max(0, Math.round((end - start) / (1000 * 60)));

  active.endTime = endTime;
  active.durationMinutes = durationMinutes;
  active.status = 'completed';

  saveDB(db);
  addLog(user.id, user.username, user.primaryRole, 'إنهاء الدوام', `انتهت جلسة العمل بمدة ${durationMinutes} دقيقة`);

  res.json({ success: true, attendance: active });
});

app.get('/api/attendance/active', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const db = getDB();
  const active = db.attendance.find((a) => a.userId === user.id && a.status === 'active');
  res.json({ active: active || null });
});

// --- Member Services ---
app.post('/api/services', upload.single('media'), (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const { memberName, memberDiscordId, description } = req.body;
  if (!memberName || !memberDiscordId || !description || !req.file) {
    return res.status(400).json({ error: 'جميع الحقول والمرفق إجبارية' });
  }

  const mediaUrl = `/uploads/${req.file.filename}`;
  const db = getDB();
  const service = {
    id: 'srv_' + Date.now(),
    userId: user.id,
    username: user.username,
    role: user.primaryRole,
    memberName,
    memberDiscordId,
    description,
    mediaUrl,
    createdAt: new Date().toISOString(),
  };

  db.services.unshift(service);
  saveDB(db);
  addLog(user.id, user.username, user.primaryRole, 'خدمة عضو', `تم تسجيل خدمة عضو لـ ${memberName} (${memberDiscordId})`);

  res.json({ success: true, service });
});

app.get('/api/services', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const db = getDB();
  const services = ADMIN_MANAGEMENT_ROLES.includes(user.primaryRole)
    ? db.services
    : db.services.filter((s) => s.userId === user.id);

  res.json({ services });
});

// --- Admin Requests ---
app.post('/api/requests', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const { type, title, details } = req.body;
  if (!type || !title || !details) {
    return res.status(400).json({ error: 'جميع الحقول مطلوبة' });
  }

  const db = getDB();
  const request = {
    id: 'req_' + Date.now(),
    userId: user.id,
    username: user.username,
    role: user.primaryRole,
    type,
    title,
    details,
    status: 'pending' as const,
    createdAt: new Date().toISOString(),
  };

  db.requests.unshift(request);
  saveDB(db);
  addLog(user.id, user.username, user.primaryRole, 'طلب إداري', `تم تقديم طلب (${type}): ${title}`);

  res.json({ success: true, request });
});

app.get('/api/requests', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const db = getDB();
  const requests = ADMIN_MANAGEMENT_ROLES.includes(user.primaryRole)
    ? db.requests
    : db.requests.filter((r) => r.userId === user.id);

  res.json({ requests });
});

app.put('/api/requests/:id', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  if (!ADMIN_MANAGEMENT_ROLES.includes(user.primaryRole)) {
    return res.status(403).json({ error: 'غير مسموح لك بتعديل الطلبات' });
  }

  const { status } = req.body;
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'حالة الطلب غير صالحة' });
  }

  const db = getDB();
  const reqItem = db.requests.find((r) => r.id === req.params.id);
  if (!reqItem) return res.status(404).json({ error: 'الطلب غير موجود' });

  reqItem.status = status;
  saveDB(db);
  addLog(user.id, user.username, user.primaryRole, 'قرار إداري على طلب', `تم تحديث حالة الطلب ${reqItem.title} إلى ${status}`);

  res.json({ success: true, request: reqItem });
});

// --- Admin Management Reports ---
app.post('/api/reports', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  if (!ADMIN_MANAGEMENT_ROLES.includes(user.primaryRole)) {
    return res.status(403).json({ error: 'هذا القسم مخصص لإدارة الإدارة فقط' });
  }

  const { title, content, date } = req.body;
  if (!title || !content || !date) {
    return res.status(400).json({ error: 'جميع الحقول مطلوبة' });
  }

  const db = getDB();
  const report = {
    id: 'rep_' + Date.now(),
    userId: user.id,
    username: user.username,
    role: user.primaryRole,
    title,
    content,
    date,
    createdAt: new Date().toISOString(),
  };

  db.reports.unshift(report);
  saveDB(db);
  addLog(user.id, user.username, user.primaryRole, 'تقرير إدارة', `تم إرسال تقرير شامل: ${title}`);

  res.json({ success: true, report });
});

app.get('/api/reports', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const db = getDB();
  const reports = ADMIN_MANAGEMENT_ROLES.includes(user.primaryRole)
    ? db.reports
    : db.reports.filter((r) => r.userId === user.id);

  res.json({ reports });
});

// --- Points System ---
app.post('/api/points', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  if (!ADMIN_MANAGEMENT_ROLES.includes(user.primaryRole)) {
    return res.status(403).json({ error: 'صلاحيات رصد النقاط محصورة للإدارة العليا وإدارة الإدارة' });
  }

  const { targetUserId, points, reason, category } = req.body;
  const numericPoints = Number(points);
  if (!targetUserId || Number.isNaN(numericPoints) || numericPoints === 0 || !reason || !category) {
    return res.status(400).json({ error: 'جميع الحقول مطلوبة ويجب أن تكون النقاط رقماً غير صفر' });
  }

  const db = getDB();
  const targetUser = db.users[targetUserId];
  const targetUsername = targetUser ? targetUser.username : targetUserId;

  const pointRecord = {
    id: 'pts_' + Date.now(),
    targetUserId,
    targetUsername,
    issuerId: user.id,
    issuerUsername: user.username,
    points: numericPoints,
    reason,
    category,
    createdAt: new Date().toISOString(),
  };

  db.points.unshift(pointRecord);
  saveDB(db);
  addLog(
    user.id,
    user.username,
    user.primaryRole,
    'رصد نقاط',
    `تم ${numericPoints >= 0 ? 'إضافة' : 'خصم'} ${Math.abs(numericPoints)} نقطة لـ ${targetUsername} بسبب: ${reason}`
  );

  res.json({ success: true, pointRecord });
});

app.get('/api/points', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const db = getDB();
  const points = ADMIN_MANAGEMENT_ROLES.includes(user.primaryRole)
    ? db.points
    : db.points.filter((p) => p.targetUserId === user.id);

  res.json({ points });
});

// --- Oversight Department & TX System ---
app.post('/api/oversight/reports', upload.array('photos', 10), (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  if (!OVERSIGHT_ALL_ROLES.includes(user.primaryRole)) {
    return res.status(403).json({ error: 'هذا القسم مخصص لقسم الرقابة والإدارة العليا فقط' });
  }

  const {
    handledCitizen,
    shiftSummary,
    issuedWarning,
    warningReason,
    targetPersonName,
    targetPersonDiscordId,
    actionExplanation,
  } = req.body;

  const files = (req.files as Express.Multer.File[]) || [];
  if (
    !handledCitizen ||
    !shiftSummary ||
    !issuedWarning ||
    !warningReason ||
    !targetPersonName ||
    !targetPersonDiscordId ||
    !actionExplanation ||
    files.length === 0
  ) {
    return res.status(400).json({ error: 'جميع الحقول ورفع صورة واحدة على الأقل إجبارية' });
  }

  const photoUrls = files.map((f) => `/uploads/${f.filename}`);
  const db = getDB();
  const report = {
    id: 'ov_rep_' + Date.now(),
    userId: user.id,
    username: user.username,
    role: user.primaryRole,
    handledCitizen,
    shiftSummary,
    issuedWarning,
    warningReason,
    targetPersonName,
    targetPersonDiscordId,
    actionExplanation,
    photoUrls,
    createdAt: new Date().toISOString(),
  };

  db.oversightReports.unshift(report);
  saveDB(db);
  addLog(
    user.id,
    user.username,
    user.primaryRole,
    'تقرير رقابي',
    `تم إرسال تقرير رقابي بخصوص ${targetPersonName} (${targetPersonDiscordId})`
  );

  res.json({ success: true, report });
});

app.get('/api/oversight/reports', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  if (!OVERSIGHT_ALL_ROLES.includes(user.primaryRole)) {
    return res.status(403).json({ error: 'غير مسموح بالاطلاع على التقارير الرقابية' });
  }

  const db = getDB();
  const reports = OVERSIGHT_LEAD_ROLES.includes(user.primaryRole)
    ? db.oversightReports
    : db.oversightReports.filter((r) => r.userId === user.id);

  res.json({ reports });
});

app.post('/api/oversight/assign', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  if (!OVERSIGHT_LEAD_ROLES.includes(user.primaryRole)) {
    return res.status(403).json({ error: 'صلاحية تعيين رقابي مخصصة لقيادة الرقابة فقط' });
  }

  const { targetDiscordId, targetUsername, note } = req.body;
  if (!targetDiscordId || !targetUsername || !note) {
    return res.status(400).json({ error: 'جميع الحقول مطلوبة' });
  }

  const db = getDB();
  const resolvedId = String(targetDiscordId);
  const existingUser = db.users[resolvedId];
  const resolvedName = existingUser?.username || targetUsername;

  if (existingUser) {
    if (!existingUser.roles.includes('1532855114216509622')) {
      existingUser.roles.push('1532855114216509622');
    }
    if (!OVERSIGHT_ALL_ROLES.includes(existingUser.primaryRole)) {
      existingUser.primaryRole = 'قسم الرقابة | RM';
    }
    db.users[resolvedId] = existingUser;
  }

  const record = {
    id: 'ov_act_' + Date.now(),
    targetUserId: resolvedId,
    targetUsername: resolvedName,
    issuerId: user.id,
    issuerUsername: user.username,
    type: 'assignment' as const,
    reason: note,
    createdAt: new Date().toISOString(),
  };

  db.disciplinaryActions.unshift(record);
  saveDB(db);
  addLog(
    user.id,
    user.username,
    user.primaryRole,
    'تعيين رقابي',
    `تم تعيين ${resolvedName} (${resolvedId}) في قسم الرقابة - إشعار: ${note}`
  );

  res.json({ success: true, record });
});

app.post('/api/oversight/disciplinary', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  if (!OVERSIGHT_LEAD_ROLES.includes(user.primaryRole)) {
    return res.status(403).json({ error: 'صلاحية تسجيل الإنذار أو الفصل مخصصة لقيادة الرقابة فقط' });
  }

  const { targetDiscordId, targetUsername, actionType, reason } = req.body;
  if (!targetDiscordId || !targetUsername || !['warning', 'dismissal', 'promotion'].includes(actionType) || !reason) {
    return res.status(400).json({ error: 'جميع الحقول مطلوبة' });
  }

  const db = getDB();
  const resolvedId = String(targetDiscordId);
  const resolvedName = db.users[resolvedId]?.username || targetUsername;

  const record = {
    id: 'disc_' + Date.now(),
    targetUserId: resolvedId,
    targetUsername: resolvedName,
    issuerId: user.id,
    issuerUsername: user.username,
    type: actionType as 'warning' | 'dismissal' | 'promotion',
    reason,
    createdAt: new Date().toISOString(),
  };

  db.disciplinaryActions.unshift(record);
  saveDB(db);

  const label = actionType === 'warning' ? 'تسجيل إنذار' : actionType === 'dismissal' ? 'قرار فصل' : 'ترقية إدارية';
  addLog(user.id, user.username, user.primaryRole, label, `${label} على ${resolvedName} (${resolvedId}) - السبب: ${reason}`);

  res.json({ success: true, record });
});

app.post('/api/tx-requests', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  if (!OVERSIGHT_ALL_ROLES.includes(user.primaryRole)) {
    return res.status(403).json({ error: 'رفع طلبات TX مخصص للمخولين في الرقابة والإدارة العليا' });
  }

  const { reason, personName, targetId } = req.body;
  if (!reason || !personName || !targetId) {
    return res.status(400).json({ error: 'السبب والاسم والـ ID حقول إجبارية' });
  }

  const db = getDB();
  const txReq = {
    id: 'tx_' + Date.now(),
    requesterId: user.id,
    requesterUsername: user.username,
    requesterRole: user.primaryRole,
    reason,
    personName,
    targetId,
    status: 'pending' as const,
    createdAt: new Date().toISOString(),
  };

  db.txRequests.unshift(txReq);
  saveDB(db);
  addLog(user.id, user.username, user.primaryRole, 'طلب TX', `تم رفع طلب TX للاسم ${personName} (ID: ${targetId}) - السبب: ${reason}`);

  res.json({ success: true, txRequest: txReq });
});

app.get('/api/tx-requests', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const db = getDB();
  const txRequests = OVERSIGHT_LEAD_ROLES.includes(user.primaryRole)
    ? db.txRequests
    : db.txRequests.filter((t) => t.requesterId === user.id);

  res.json({ txRequests });
});

app.post('/api/tx-requests/:id/approve', upload.single('proof'), (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  if (!OVERSIGHT_LEAD_ROLES.includes(user.primaryRole)) {
    return res.status(403).json({ error: 'اعتماد طلبات TX مخصص لقيادة الرقابة والإدارة العليا فقط' });
  }

  const confirmationText = String(req.body?.confirmationText || '').trim();
  if (confirmationText !== 'تم') {
    return res.status(400).json({ error: 'يجب كتابة كلمة "تم" بدقة لتأكيد تسليم الـ TX' });
  }

  if (!req.file) {
    return res.status(400).json({ error: 'رفع صورة إثبات تسليم الـ TX إجباري' });
  }

  const db = getDB();
  const txItem = db.txRequests.find((t) => t.id === req.params.id);
  if (!txItem) return res.status(404).json({ error: 'طلب الـ TX غير موجود' });
  if (txItem.status === 'approved') return res.status(400).json({ error: 'تم اعتماد هذا الطلب مسبقاً' });

  txItem.status = 'approved';
  txItem.confirmationText = confirmationText;
  txItem.proofUrl = `/uploads/${req.file.filename}`;
  txItem.approvedById = user.id;
  txItem.approvedByUsername = user.username;
  txItem.approvedByRole = user.primaryRole;
  txItem.approvedAt = new Date().toISOString();

  saveDB(db);
  addLog(
    user.id,
    user.username,
    user.primaryRole,
    'اعتماد طلب TX',
    `تم تأكيد ("تم") واعتماد طلب TX للاسم ${txItem.personName} (ID: ${txItem.targetId}) وإرفاق صورة الإثبات`
  );

  res.json({ success: true, txRequest: txItem });
});

// --- Specialized Departments ---
app.post('/api/interviews', upload.single('media'), (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const { candidateName, candidateDiscordId, result, details } = req.body;
  if (!candidateName || !candidateDiscordId || !result || !details || !req.file) {
    return res.status(400).json({ error: 'جميع الحقول وإرفاق صورة أو فيديو إجبارية' });
  }

  const mediaUrl = `/uploads/${req.file.filename}`;
  const db = getDB();
  const interview = {
    id: 'int_' + Date.now(),
    userId: user.id,
    username: user.username,
    candidateName,
    candidateDiscordId,
    result,
    details,
    mediaUrl,
    createdAt: new Date().toISOString(),
  };

  db.interviews.unshift(interview);
  saveDB(db);
  addLog(user.id, user.username, user.primaryRole, 'مقابلة إدارية', `تم تسجيل مقابلة للمرشح ${candidateName} بنتيجة ${result}`);

  res.json({ success: true, interview });
});

app.get('/api/interviews', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDB();
  const interviews = INTERVIEW_ROLES.includes(user.primaryRole)
    ? db.interviews
    : db.interviews.filter((i) => i.userId === user.id);
  res.json({ interviews });
});

app.post('/api/bans', upload.single('proof'), (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const { personName, personDiscordId, reason, details } = req.body;
  if (!personName || !personDiscordId || !reason || !details || !req.file) {
    return res.status(400).json({ error: 'جميع الحقول وصورة الإثبات إجبارية' });
  }

  const proofUrl = `/uploads/${req.file.filename}`;
  const db = getDB();
  const ban = {
    id: 'ban_' + Date.now(),
    userId: user.id,
    username: user.username,
    personName,
    personDiscordId,
    reason,
    details,
    proofUrl,
    createdAt: new Date().toISOString(),
  };

  db.bans.unshift(ban);
  saveDB(db);
  addLog(user.id, user.username, user.primaryRole, 'تسجيل باند', `تم تسجيل باند للشخص ${personName} (${personDiscordId})`);

  res.json({ success: true, ban });
});

app.get('/api/bans', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDB();
  const bans = BAN_ROLES.includes(user.primaryRole)
    ? db.bans
    : db.bans.filter((b) => b.userId === user.id);
  res.json({ bans });
});

app.post(
  '/api/transfers',
  upload.fields([
    { name: 'media', maxCount: 1 },
    { name: 'video', maxCount: 1 },
  ]),
  (req, res) => {
    const user = getAuthenticatedUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const { personName, personDiscordId, reason, details } = req.body;
    if (!personName || !personDiscordId || !reason || !details || !files?.media?.[0] || !files?.video?.[0]) {
      return res.status(400).json({ error: 'جميع الحقول والصور وفيديو المقابلة إجبارية' });
    }

    const mediaUrl = `/uploads/${files.media[0].filename}`;
    const videoUrl = `/uploads/${files.video[0].filename}`;

    const db = getDB();
    const transfer = {
      id: 'trf_' + Date.now(),
      userId: user.id,
      username: user.username,
      personName,
      personDiscordId,
      reason,
      details,
      mediaUrl,
      videoUrl,
      createdAt: new Date().toISOString(),
    };

    db.transfers.unshift(transfer);
    saveDB(db);
    addLog(user.id, user.username, user.primaryRole, 'قسم النقل', `تم تسجيل نقل لـ ${personName}`);

    res.json({ success: true, transfer });
  }
);

app.get('/api/transfers', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDB();
  const transfers = TRANSFER_ROLES.includes(user.primaryRole)
    ? db.transfers
    : db.transfers.filter((t) => t.userId === user.id);
  res.json({ transfers });
});

app.post('/api/compensations', upload.single('proof'), (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const { personName, personDiscordId, amount, reason } = req.body;
  if (!personName || !personDiscordId || !amount || !reason || !req.file) {
    return res.status(400).json({ error: 'جميع الحقول وصور إثبات التعويض إجبارية' });
  }

  const proofUrl = `/uploads/${req.file.filename}`;
  const db = getDB();
  const comp = {
    id: 'cmp_' + Date.now(),
    userId: user.id,
    username: user.username,
    personName,
    personDiscordId,
    amount,
    reason,
    proofUrl,
    createdAt: new Date().toISOString(),
  };

  db.compensations.unshift(comp);
  saveDB(db);
  addLog(user.id, user.username, user.primaryRole, 'قسم التعويض', `تم تسجيل تعويض بقيمة ${amount} لـ ${personName}`);

  res.json({ success: true, comp });
});

app.get('/api/compensations', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDB();
  const compensations = COMPENSATION_ROLES.includes(user.primaryRole)
    ? db.compensations
    : db.compensations.filter((c) => c.userId === user.id);
  res.json({ compensations });
});

app.post('/api/creators', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const { creatorName, age, discordUsername, discordId, accountName, platform, followers, accountLink } = req.body;
  if (!creatorName || !age || !discordUsername || !discordId || !accountName || !platform || !followers || !accountLink) {
    return res.status(400).json({ error: 'جميع الحقول مطلوبة' });
  }

  const db = getDB();
  const creator = {
    id: 'crt_' + Date.now(),
    userId: user.id,
    username: user.username,
    creatorName,
    age,
    discordUsername,
    discordId,
    accountName,
    platform,
    followers,
    accountLink,
    status: 'pending' as const,
    createdAt: new Date().toISOString(),
  };

  db.creators.unshift(creator);
  saveDB(db);
  addLog(user.id, user.username, user.primaryRole, 'صناع المحتوى', `تقديم صانع محتوى جديد: ${creatorName} (${platform})`);

  res.json({ success: true, creator });
});

app.get('/api/creators', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDB();
  const creators = CREATORS_MANAGER_ROLES.includes(user.primaryRole)
    ? db.creators
    : db.creators.filter((c) => c.userId === user.id);
  res.json({ creators });
});

app.put('/api/creators/:id/status', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  if (!CREATORS_MANAGER_ROLES.includes(user.primaryRole)) {
    return res.status(403).json({ error: 'غير مسموح لك بتعديل حالة صناع المحتوى' });
  }

  const { status } = req.body;
  if (!['pending', 'accepted', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'حالة غير صالحة' });
  }

  const db = getDB();
  const creator = db.creators.find((c) => c.id === req.params.id);
  if (!creator) return res.status(404).json({ error: 'المتقدم غير موجود' });

  creator.status = status;
  saveDB(db);
  addLog(user.id, user.username, user.primaryRole, 'تحديث صانع محتوى', `تم تحديث حالة صانع المحتوى ${creator.creatorName} إلى ${status}`);

  res.json({ success: true, creator });
});

// --- Logs ---
app.get('/api/logs', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  if (!UPPER_ROLES.includes(user.primaryRole)) {
    return res.status(403).json({ error: 'سجل اللوقات الشامل مخصص للإدارة العليا فقط' });
  }

  const db = getDB();
  res.json({ logs: db.logs });
});

// --- Leaderboard ---
app.get('/api/leaderboard', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const db = getDB();
  const statsMap: Record<
    string,
    {
      userId: string;
      username: string;
      role: string;
      avatar?: string;
      points: number;
      totalHours: number;
      reportsCount: number;
      servicesCount: number;
    }
  > = {};

  for (const uid in db.users) {
    const u = db.users[uid];
    statsMap[uid] = {
      userId: uid,
      username: u.username,
      role: u.primaryRole,
      avatar: u.avatar,
      points: 0,
      totalHours: 0,
      reportsCount: 0,
      servicesCount: 0,
    };
  }

  for (const p of db.points) {
    if (!statsMap[p.targetUserId]) {
      statsMap[p.targetUserId] = {
        userId: p.targetUserId,
        username: p.targetUsername,
        role: 'عضو إداري',
        points: 0,
        totalHours: 0,
        reportsCount: 0,
        servicesCount: 0,
      };
    }
    statsMap[p.targetUserId].points += p.points;
  }

  for (const a of db.attendance) {
    if (a.status === 'completed' && a.durationMinutes) {
      if (!statsMap[a.userId]) {
        statsMap[a.userId] = {
          userId: a.userId,
          username: a.username,
          role: a.role,
          points: 0,
          totalHours: 0,
          reportsCount: 0,
          servicesCount: 0,
        };
      }
      statsMap[a.userId].totalHours += Math.round((a.durationMinutes / 60) * 10) / 10;
    }
  }

  for (const s of db.services) {
    if (!statsMap[s.userId]) {
      statsMap[s.userId] = {
        userId: s.userId,
        username: s.username,
        role: s.role,
        points: 0,
        totalHours: 0,
        reportsCount: 0,
        servicesCount: 0,
      };
    }
    statsMap[s.userId].servicesCount += 1;
  }

  for (const r of db.reports) {
    if (!statsMap[r.userId]) {
      statsMap[r.userId] = {
        userId: r.userId,
        username: r.username,
        role: r.role,
        points: 0,
        totalHours: 0,
        reportsCount: 0,
        servicesCount: 0,
      };
    }
    statsMap[r.userId].reportsCount += 1;
  }

  for (const ov of db.oversightReports) {
    if (!statsMap[ov.userId]) {
      statsMap[ov.userId] = {
        userId: ov.userId,
        username: ov.username,
        role: ov.role,
        points: 0,
        totalHours: 0,
        reportsCount: 0,
        servicesCount: 0,
      };
    }
    statsMap[ov.userId].reportsCount += 1;
  }

  const leaderboard = Object.values(statsMap).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.totalHours !== a.totalHours) return b.totalHours - a.totalHours;
    if (b.reportsCount !== a.reportsCount) return b.reportsCount - a.reportsCount;
    return b.servicesCount - a.servicesCount;
  });

  res.json({ leaderboard });
});

// --- Personal Profile ---
app.get('/api/users/:id/profile', (req, res) => {
  const currentUser = getAuthenticatedUser(req);
  if (!currentUser) return res.status(401).json({ error: 'Unauthorized' });

  const targetId = req.params.id;
  if (targetId !== currentUser.id && !UPPER_ROLES.includes(currentUser.primaryRole)) {
    return res.status(403).json({ error: 'غير مسموح لك بالاطلاع على ملف مستخدم آخر' });
  }

  const db = getDB();
  const targetUser = db.users[targetId] || (targetId === currentUser.id ? currentUser : null);
  if (!targetUser) return res.status(404).json({ error: 'المستخدم غير موجود' });

  const userAttendance = db.attendance.filter((a) => a.userId === targetId);
  const totalMinutes = userAttendance.reduce((acc, curr) => acc + (curr.durationMinutes || 0), 0);
  const totalHours = Math.round((totalMinutes / 60) * 10) / 10;

  const userServices = db.services.filter((s) => s.userId === targetId);
  const userRequests = db.requests.filter((r) => r.userId === targetId);
  const userReports = db.reports.filter((r) => r.userId === targetId);
  const userOversightReports = db.oversightReports.filter((r) => r.userId === targetId);

  const userPointsRecords = db.points.filter((p) => p.targetUserId === targetId);
  const totalPoints = userPointsRecords.reduce((acc, curr) => acc + curr.points, 0);

  const disciplinaryRecords = db.disciplinaryActions.filter((d) => d.targetUserId === targetId);
  const achievements = userPointsRecords.filter((p) => p.category === 'achievement' && p.points > 0);

  res.json({
    profile: targetUser,
    stats: {
      totalHours,
      servicesCount: userServices.length,
      reportsCount: userReports.length + userOversightReports.length,
      requestsCount: userRequests.length,
      totalPoints,
    },
    attendance: userAttendance,
    services: userServices,
    requests: userRequests,
    reports: userReports,
    pointsRecords: userPointsRecords,
    disciplinaryRecords,
    achievements,
  });
});

app.get('/api/users', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const db = getDB();
  if (ADMIN_MANAGEMENT_ROLES.includes(user.primaryRole) || OVERSIGHT_LEAD_ROLES.includes(user.primaryRole)) {
    return res.json({ users: Object.values(db.users) });
  }
  const selfUser = db.users[user.id] || user;
  res.json({ users: [selfUser] });
});

async function startServer() {
  const distDir = path.join(__dirname, 'dist');
  const indexHtml = path.join(distDir, 'index.html');

  if (process.env.NODE_ENV === 'production' && fs.existsSync(indexHtml)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(indexHtml);
    });
  } else {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        allowedHosts: ['asda-2gh9.onrender.com', '.onrender.com'],
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Respect Master server running on http://localhost:${PORT}`);
  });
}

startServer();
