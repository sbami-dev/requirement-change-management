import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { db } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Multer Storage Engine for File Attachments
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, db.UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'attachment-' + uniqueSuffix + ext);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 25 * 1024 * 1024 } // 25MB max file limit
});

// Helper for client IP & Device
const getClientMeta = (req) => {
  return {
    ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1',
    device: req.headers['user-agent'] || 'Web Client'
  };
};

// --- REST API ENDPOINTS ---

// 1. Health Check & Auth
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', system: 'MedInfo HIS Change Manager', timestamp: new Date().toISOString() });
});

app.post('/api/auth/login', (req, res) => {
  const { identifier, password } = req.body;
  if (!identifier || !password) {
    return res.status(400).json({ error: 'Please enter Employee ID / Email and Password' });
  }

  const result = db.verifyCredentials(identifier, password);
  if (!result.success) {
    return res.status(401).json({ error: result.error });
  }

  const { ipAddress, device } = getClientMeta(req);
  db.saveAuditLog({
    id: 'log-' + Date.now(),
    requestId: 'SYSTEM',
    timestamp: new Date().toISOString(),
    user: result.user.name,
    role: result.user.role,
    action: 'User Logged In',
    newValue: `Authenticated user ${result.user.employeeId}`,
    ipAddress,
    device
  });

  res.json({ success: true, user: result.user });
});

// 2. Users Management APIs
app.get('/api/users', (req, res) => {
  const users = db.getUsers().map(({ password, ...u }) => u);
  res.json(users);
});

app.post('/api/users', (req, res) => {
  const { name, role, department, employeeId, email, mobile, password, status } = req.body;
  if (!name || !role || !department || !employeeId) {
    return res.status(400).json({ error: 'Missing mandatory user fields' });
  }

  const newId = 'usr-' + Date.now() + Math.random().toString(36).substring(2, 5);
  const newUser = {
    id: newId,
    name,
    role,
    department,
    employeeId,
    email: email || `${employeeId.toLowerCase()}@hospital.org`,
    mobile: mobile || '+91 98765 00000',
    password: password || 'password123',
    status: status || 'Active',
    createdAt: new Date().toISOString()
  };

  db.saveUser(newUser);

  // Add audit entry
  const { ipAddress, device } = getClientMeta(req);
  db.saveAuditLog({
    id: 'log-' + Date.now(),
    requestId: 'SYSTEM',
    timestamp: new Date().toISOString(),
    user: 'IT Admin',
    role: 'Administrator',
    action: 'User Account Created',
    newValue: `Created ${newUser.name} (${newUser.role}) - ${newUser.employeeId}`,
    ipAddress,
    device
  });

  res.status(201).json(newUser);
});

app.patch('/api/users/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!['Active', 'Inactive'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }
  db.updateUserStatus(id, status);
  res.json({ success: true, id, status });
});

app.delete('/api/users/:id', (req, res) => {
  const { id } = req.params;
  db.deleteUser(id);

  const { ipAddress, device } = getClientMeta(req);
  db.saveAuditLog({
    id: 'log-' + Date.now(),
    requestId: 'SYSTEM',
    timestamp: new Date().toISOString(),
    user: 'IT Admin',
    role: 'Administrator',
    action: 'User Account Deleted',
    newValue: `Deleted user account ID ${id}`,
    ipAddress,
    device
  });

  res.json({ success: true, id });
});

// 3. Change Requests APIs
app.get('/api/requests', (req, res) => {
  const requests = db.getRequests();
  res.json(requests);
});

app.post('/api/requests', (req, res) => {
  const { type, title, description, department, benefitToOrganisation, referenceLink, attachments, userId, name } = req.body;

  if (!title || !description || !benefitToOrganisation) {
    return res.status(400).json({ error: 'Missing required request fields' });
  }

  const requests = db.getRequests();
  const nextNum = String(requests.length + 101).padStart(6, '0');
  const newId = `CR-2026-${nextNum}`;

  const newReq = {
    id: newId,
    type: type || 'New Requirement',
    status: 'IT Evaluation',
    userId: userId || 'EMP-USER-001',
    name: name || 'Hospital User',
    department: department || 'General',
    title,
    description,
    benefitToOrganisation,
    referenceLink: type === 'Change Requirement' ? referenceLink : undefined,
    attachments: attachments || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.saveRequest(newReq);

  // Audit entry
  const { ipAddress, device } = getClientMeta(req);
  db.saveAuditLog({
    id: 'log-' + Date.now(),
    requestId: newId,
    timestamp: new Date().toISOString(),
    user: name || 'Hospital User',
    role: 'Employee',
    action: 'Created',
    newValue: `Submitted ticket: ${title}`,
    ipAddress,
    device
  });

  res.status(201).json(newReq);
});

// 4. IT Evaluation Endpoint
app.post('/api/requests/:id/it-evaluation', (req, res) => {
  const { id } = req.params;
  const { status, tentativeHours, tentativeDate, benefitRemarks, evaluatedBy } = req.body;

  const nextStatus = status === 'Doable' ? 'Management Approval' : 'Rejected';

  const updated = db.updateRequest(id, (reqObj) => ({
    ...reqObj,
    status: nextStatus,
    itEvaluation: {
      status,
      tentativeHours: status === 'Not Doable' ? 0 : tentativeHours,
      tentativeDate: status === 'Not Doable' ? 'N/A' : (tentativeDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]),
      benefitRemarks,
      evaluatedBy: evaluatedBy || 'IT Team',
      evaluatedAt: new Date().toISOString()
    },
    updatedAt: new Date().toISOString()
  }));

  const { ipAddress, device } = getClientMeta(req);
  db.saveAuditLog({
    id: 'log-' + Date.now(),
    requestId: id,
    timestamp: new Date().toISOString(),
    user: evaluatedBy || 'IT Team',
    role: 'IT Team',
    action: 'IT Evaluation Submitted',
    previousValue: 'IT Evaluation',
    newValue: nextStatus,
    ipAddress,
    device
  });

  res.json(updated);
});

// 5. Management Approval Endpoint
app.post('/api/requests/:id/management-approval', (req, res) => {
  const { id } = req.params;
  const { decision, remarks, approvedBy } = req.body;

  let nextStatus = 'Approved';
  if (decision === 'Rejected') nextStatus = 'Rejected';
  if (decision === 'Need Discussion') nextStatus = 'Need Discussion';

  const updated = db.updateRequest(id, (reqObj) => ({
    ...reqObj,
    status: nextStatus,
    managementApproval: {
      decision,
      remarks,
      approvedBy: approvedBy || 'Hospital Management',
      approvedAt: new Date().toISOString()
    },
    updatedAt: new Date().toISOString()
  }));

  const { ipAddress, device } = getClientMeta(req);
  db.saveAuditLog({
    id: 'log-' + Date.now(),
    requestId: id,
    timestamp: new Date().toISOString(),
    user: approvedBy || 'Hospital Management',
    role: 'Management',
    action: 'Management Approval Submitted',
    previousValue: 'Management Approval',
    newValue: nextStatus,
    ipAddress,
    device
  });

  res.json(updated);
});

// 6. File Attachments Multipart Upload Endpoint
app.post('/api/requests/:id/attachments', upload.array('files', 10), (req, res) => {
  const { id } = req.params;
  const files = req.files;

  if (!files || files.length === 0) {
    return res.status(400).json({ error: 'No files provided' });
  }

  const newAttachments = files.map(file => ({
    id: 'att-' + Date.now() + Math.random().toString(36).substring(2, 5),
    name: file.originalname,
    size: file.size,
    type: file.mimetype,
    filePath: '/api/uploads/' + file.filename,
    uploadedAt: new Date().toISOString()
  }));

  const updated = db.updateRequest(id, (reqObj) => ({
    ...reqObj,
    attachments: [...(reqObj.attachments || []), ...newAttachments],
    updatedAt: new Date().toISOString()
  }));

  res.json({ success: true, attachments: newAttachments, request: updated });
});

// Serve Uploaded Files
app.use('/api/uploads', express.static(db.UPLOADS_DIR));

// 7. Comments APIs
app.get('/api/comments/:requestId', (req, res) => {
  const comments = db.getComments(req.params.requestId);
  res.json(comments);
});

app.post('/api/comments', (req, res) => {
  const { requestId, user, role, content, parentId } = req.body;
  if (!requestId || !content) {
    return res.status(400).json({ error: 'Missing content or requestId' });
  }

  const newComment = {
    id: 'comment-' + Date.now(),
    requestId,
    parentId,
    user: user || 'Anonymous User',
    role: role || 'Employee',
    timestamp: new Date().toISOString(),
    content
  };

  db.saveComment(newComment);
  res.status(201).json(newComment);
});

// 8. Audit Logs API
app.get('/api/audit', (req, res) => {
  const logs = db.getAuditLogs();
  res.json(logs);
});

// 9. RBAC & SLA APIs
app.get('/api/permissions', (req, res) => {
  res.json(db.getPermissions());
});

app.put('/api/permissions', (req, res) => {
  db.savePermissions(req.body);
  res.json({ success: true, permissions: req.body });
});

app.get('/api/sla', (req, res) => {
  res.json(db.getSLA());
});

app.put('/api/sla', (req, res) => {
  db.saveSLA(req.body);
  res.json({ success: true, sla: req.body });
});

// --- PRODUCTION SERVING ---
const distPath = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.use((req, res, next) => {
    if (req.path.startsWith('/api/')) {
      return next();
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`[MedInfo Backend] Express REST server running on port ${PORT}`);
});
