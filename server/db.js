import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Initial Data Seed Definitions
const DEFAULT_USERS = [
  { id: '1', name: 'Cardiology Department', role: 'Employee', department: 'Cardiology', employeeId: 'EMP-CARD-442', email: 'cardiology@hospital.org', mobile: '+91 98765 43210', password: 'password123', status: 'Active', createdAt: '2026-01-15T08:00:00Z' },
  { id: '2', name: 'IT Department', role: 'IT Team', department: 'IT Operations', employeeId: 'EMP-IT-098', email: 'it.team@hospital.org', mobile: '+91 98765 11111', password: 'password123', status: 'Active', createdAt: '2026-01-15T08:00:00Z' },
  { id: '3', name: 'IT Manager', role: 'IT Manager', department: 'IT Management', employeeId: 'EMP-IT-002', email: 'it.manager@hospital.org', mobile: '+91 98765 22222', password: 'password123', status: 'Active', createdAt: '2026-01-15T08:00:00Z' },
  { id: '4', name: 'Hospital Management', role: 'Management', department: 'Administration', employeeId: 'EMP-ADM-001', email: 'management@hospital.org', mobile: '+91 98765 33333', password: 'password123', status: 'Active', createdAt: '2026-01-15T08:00:00Z' },
  { id: '5', name: 'IT Developer', role: 'Developer', department: 'IT Software', employeeId: 'EMP-DEV-007', email: 'developer@hospital.org', mobile: '+91 98765 44444', password: 'password123', status: 'Active', createdAt: '2026-01-15T08:00:00Z' },
  { id: '6', name: 'IT Tester', role: 'Tester', department: 'IT QA', employeeId: 'EMP-QA-012', email: 'tester@hospital.org', mobile: '+91 98765 55555', password: 'password123', status: 'Active', createdAt: '2026-01-15T08:00:00Z' },
  { id: '7', name: 'IT Admin', role: 'Administrator', department: 'IT Systems', employeeId: 'EMP-ADMIN-001', email: 'admin@hospital.org', mobile: '+91 98765 66666', password: 'admin123', status: 'Active', createdAt: '2026-01-15T08:00:00Z' }
];

const DEFAULT_SLA = {
  itReviewDays: 3,
  managementApprovalDays: 3
};

const DEFAULT_PERMISSIONS = {
  'Employee':      { create: true,  edit: true,  delete: false, approve: false, reject: false, assign: false, download: true,  print: true,  viewCost: false, viewAttachments: true, uploadAttachments: true,  manageUsers: false, export: false, configureWorkflow: false },
  'IT Team':       { create: true,  edit: true,  delete: false, approve: true,  reject: true,  assign: true,  download: true,  print: true,  viewCost: true,  viewAttachments: true, uploadAttachments: true,  manageUsers: false, export: true,  configureWorkflow: false },
  'IT Manager':    { create: true,  edit: true,  delete: true,  approve: true,  reject: true,  assign: true,  download: true,  print: true,  viewCost: true,  viewAttachments: true, uploadAttachments: true,  manageUsers: true,  export: true,  configureWorkflow: false },
  'Management':    { create: false, edit: false, delete: false, approve: true,  reject: true,  assign: false, download: true,  print: true,  viewCost: true,  viewAttachments: true, uploadAttachments: false, manageUsers: false, export: true,  configureWorkflow: false },
  'Developer':     { create: false, edit: true,  delete: false, approve: false, reject: false, assign: false, download: true,  print: true,  viewCost: false, viewAttachments: true, uploadAttachments: true,  manageUsers: false, export: false, configureWorkflow: false },
  'Tester':        { create: false, edit: true,  delete: false, approve: false, reject: false, assign: false, download: true,  print: true,  viewCost: false, viewAttachments: true, uploadAttachments: true,  manageUsers: false, export: false, configureWorkflow: false },
  'Administrator': { create: true,  edit: true,  delete: true,  approve: true,  reject: true,  assign: true,  download: true,  print: true,  viewCost: true,  viewAttachments: true, uploadAttachments: true,  manageUsers: true,  export: true,  configureWorkflow: true }
};

const MOCK_REQUESTS = [
  {
    id: 'CR-2026-000101',
    type: 'Change Requirement',
    status: 'IT Evaluation',
    userId: 'EMP-CARD-442',
    name: 'Cardiology Department',
    department: 'Cardiology',
    title: 'Integrate Patient Portal Vitals with Ward Dashboard',
    description: 'Nurses in Ward C require real-time vitals updated on central monitors from patient wearable portals.',
    benefitToOrganisation: 'Saves round check times and enhances patient security monitoring (NABH criteria).',
    referenceLink: 'https://wiki.hospital.org/requirement-page-841',
    attachments: [],
    createdAt: '2026-07-10T10:00:00Z',
    updatedAt: '2026-07-10T10:00:00Z'
  },
  {
    id: 'CR-2026-000102',
    type: 'New Requirement',
    status: 'Management Approval',
    userId: 'EMP-PHAR-771',
    name: 'Pharmacy Department',
    department: 'Pharmacy',
    title: 'Automated Pharmacy Inventory Refill Alerts',
    description: 'We need automated stock alerts flagging low levels of ICU medications directly in the billing console.',
    benefitToOrganisation: 'Avoids drug out-of-stock events and automates stock purchasing orders.',
    attachments: [],
    createdAt: '2026-07-12T09:15:00Z',
    updatedAt: '2026-07-14T11:20:00Z',
    itEvaluation: {
      status: 'Doable',
      tentativeHours: 40,
      tentativeDate: '2026-07-30',
      benefitRemarks: 'Confirmed feasibility. Standard API webhook structure to pharmacy portal can automate this easily.',
      evaluatedBy: 'IT Department',
      evaluatedAt: '2026-07-14T11:20:00Z'
    }
  }
];

const MOCK_COMMENTS = [
  {
    id: 'c1',
    requestId: 'CR-2026-000101',
    user: 'IT Department',
    role: 'IT Team',
    timestamp: '2026-07-11T12:00:00Z',
    content: 'We need to verify if the Wearables API endpoints are white-listed on our servers.'
  }
];

const MOCK_AUDIT = [
  { id: 'l1', requestId: 'CR-2026-000101', timestamp: '2026-07-10T10:00:00Z', user: 'Cardiology Department', role: 'Employee', action: 'Created', newValue: 'Submitted ticket', ipAddress: '192.168.10.45', device: 'macOS / Chrome' }
];

// File Helper functions
function readJson(filename, defaultValue) {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2), 'utf-8');
    return defaultValue;
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    return defaultValue;
  }
}

function writeJson(filename, data) {
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// Database API Interface
export const db = {
  getUsers: () => readJson('users.json', DEFAULT_USERS),
  verifyCredentials: (identifier, password) => {
    const users = db.getUsers();
    const query = String(identifier || '').toLowerCase().trim();
    const user = users.find(u => 
      u.email.toLowerCase() === query || 
      u.employeeId.toLowerCase() === query ||
      u.id === identifier
    );
    if (!user) return { success: false, error: 'User account not found' };
    const userPwd = user.password || (user.role === 'Administrator' ? 'admin123' : 'password123');
    if (userPwd !== password) return { success: false, error: 'Incorrect password' };
    if (user.status === 'Inactive') return { success: false, error: 'User account is deactivated' };
    
    const { password: _, ...safeUser } = user;
    return { success: true, user: safeUser };
  },
  saveUser: (user) => {
    const users = db.getUsers();
    users.unshift(user);
    writeJson('users.json', users);
    return user;
  },
  deleteUser: (id) => {
    const users = db.getUsers();
    const filtered = users.filter(u => u.id !== id);
    writeJson('users.json', filtered);
    return true;
  },
  updateUserStatus: (id, status) => {
    const users = db.getUsers();
    const updated = users.map(u => u.id === id ? { ...u, status } : u);
    writeJson('users.json', updated);
  },

  getRequests: () => readJson('requests.json', MOCK_REQUESTS),
  saveRequest: (req) => {
    const requests = db.getRequests();
    requests.unshift(req);
    writeJson('requests.json', requests);
    return req;
  },
  updateRequest: (id, updateFn) => {
    const requests = db.getRequests();
    const updated = requests.map(r => r.id === id ? updateFn(r) : r);
    writeJson('requests.json', updated);
    return updated.find(r => r.id === id);
  },

  getComments: (requestId) => {
    const comments = readJson('comments.json', MOCK_COMMENTS);
    if (requestId) return comments.filter(c => c.requestId === requestId);
    return comments;
  },
  saveComment: (comment) => {
    const comments = readJson('comments.json', MOCK_COMMENTS);
    comments.push(comment);
    writeJson('comments.json', comments);
    return comment;
  },

  getAuditLogs: () => readJson('audit.json', MOCK_AUDIT),
  saveAuditLog: (log) => {
    const logs = readJson('audit.json', MOCK_AUDIT);
    logs.unshift(log);
    writeJson('audit.json', logs);
    return log;
  },

  getPermissions: () => readJson('permissions.json', DEFAULT_PERMISSIONS),
  savePermissions: (matrix) => writeJson('permissions.json', matrix),

  getSLA: () => readJson('sla.json', DEFAULT_SLA),
  saveSLA: (sla) => writeJson('sla.json', sla),

  UPLOADS_DIR
};
