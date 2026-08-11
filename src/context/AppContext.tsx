import React, { createContext, useContext, useState, useEffect } from 'react';

// --- TYPES ---

export type Role = 'Employee' | 'IT Team' | 'IT Manager' | 'Management' | 'Developer' | 'Tester' | 'Administrator';

export interface User {
  id: string;
  name: string;
  role: Role;
  department: string;
  employeeId: string;
  email: string;
  mobile: string;
  password?: string;
  status?: 'Active' | 'Inactive';
  createdAt?: string;
}

export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  dataUrl?: string;
  uploadedAt: string;
}

export type TicketStatus = 
  | 'Submitted'
  | 'IT Evaluation'
  | 'Management Approval'
  | 'Approved'
  | 'Rejected'
  | 'Need Discussion';

export interface Comment {
  id: string;
  requestId: string;
  parentId?: string;
  user: string;
  role: Role;
  timestamp: string;
  content: string;
}

export interface AuditLog {
  id: string;
  requestId: string;
  timestamp: string;
  user: string;
  role: Role;
  action: string;
  previousValue?: string;
  newValue?: string;
  ipAddress: string;
  device: string;
}

export interface ChangeRequest {
  id: string;
  type: 'New Requirement' | 'Change Requirement';
  status: TicketStatus;
  
  // Basic Info
  userId: string;
  name: string;
  department: string;
  title: string;
  description: string;
  benefitToOrganisation: string;
  createdAt: string;
  updatedAt: string;

  // Change Requirement Specifics
  referenceLink?: string;

  // Attachments
  attachments?: Attachment[];

  // IT Evaluation
  itEvaluation?: {
    status: 'Doable' | 'Not Doable';
    tentativeHours: number;
    tentativeDate: string;
    benefitRemarks: string;
    evaluatedBy: string;
    evaluatedAt: string;
  };

  // Management Approval
  managementApproval?: {
    decision: 'Approved' | 'Rejected' | 'Need Discussion';
    remarks: string;
    approvedBy: string;
    approvedAt: string;
  };
}

export interface PermissionMatrix {
  [role: string]: {
    create: boolean;
    edit: boolean;
    delete: boolean;
    approve: boolean;
    reject: boolean;
    assign: boolean;
    download: boolean;
    print: boolean;
    viewCost: boolean;
    viewAttachments: boolean;
    uploadAttachments: boolean;
    manageUsers: boolean;
    export: boolean;
    configureWorkflow: boolean;
  };
}

export interface SLAConfig {
  itReviewDays: number;
  managementApprovalDays: number;
}

interface AppContextProps {
  currentUser: User;
  isAuthenticated: boolean;
  activeRole: Role;
  users: User[];
  loginWithCredentials: (identifier: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  createUserAccount: (userData: Omit<User, 'id'>) => User;
  updateUserStatus: (userId: string, status: 'Active' | 'Inactive') => void;
  deleteUserAccount: (userId: string) => void;
  requests: ChangeRequest[];
  comments: Comment[];
  auditLogs: AuditLog[];
  permissions: PermissionMatrix;
  slaConfig: SLAConfig;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  hasPermission: (key: keyof PermissionMatrix[string]) => boolean;
  
  // Mutations
  createRequest: (requestData: Omit<ChangeRequest, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'userId' | 'name'>) => void;
  addAttachmentToRequest: (requestId: string, newAttachments: Attachment[]) => void;
  submitITEvaluation: (requestId: string, evaluation: NonNullable<ChangeRequest['itEvaluation']>) => void;
  submitManagementApproval: (requestId: string, approval: NonNullable<ChangeRequest['managementApproval']>) => void;
  addComment: (requestId: string, content: string, parentId?: string) => void;
  updatePermissions: (newMatrix: PermissionMatrix) => void;
  updateSLAConfig: (newSLA: SLAConfig) => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

// --- MOCK DATA ---

const DEFAULT_USERS: User[] = [
  { id: '1', name: 'Cardiology Department', role: 'Employee', department: 'Cardiology', employeeId: 'EMP-CARD-442', email: 'cardiology@hospital.org', mobile: '+91 98765 43210', status: 'Active', createdAt: '2026-01-15T08:00:00Z' },
  { id: '2', name: 'IT Department', role: 'IT Team', department: 'IT Operations', employeeId: 'EMP-IT-098', email: 'it.team@hospital.org', mobile: '+91 98765 11111', status: 'Active', createdAt: '2026-01-15T08:00:00Z' },
  { id: '3', name: 'IT Manager', role: 'IT Manager', department: 'IT Management', employeeId: 'EMP-IT-002', email: 'it.manager@hospital.org', mobile: '+91 98765 22222', status: 'Active', createdAt: '2026-01-15T08:00:00Z' },
  { id: '4', name: 'Hospital Management', role: 'Management', department: 'Administration', employeeId: 'EMP-ADM-001', email: 'management@hospital.org', mobile: '+91 98765 33333', status: 'Active', createdAt: '2026-01-15T08:00:00Z' },
  { id: '5', name: 'IT Developer', role: 'Developer', department: 'IT Software', employeeId: 'EMP-DEV-007', email: 'developer@hospital.org', mobile: '+91 98765 44444', status: 'Active', createdAt: '2026-01-15T08:00:00Z' },
  { id: '6', name: 'IT Tester', role: 'Tester', department: 'IT QA', employeeId: 'EMP-QA-012', email: 'tester@hospital.org', mobile: '+91 98765 55555', status: 'Active', createdAt: '2026-01-15T08:00:00Z' },
  { id: '7', name: 'IT Admin', role: 'Administrator', department: 'IT Systems', employeeId: 'EMP-ADMIN-001', email: 'admin@hospital.org', mobile: '+91 98765 66666', status: 'Active', createdAt: '2026-01-15T08:00:00Z' }
];

const DEFAULT_SLA_CONFIG: SLAConfig = {
  itReviewDays: 3,
  managementApprovalDays: 3
};

const DEFAULT_PERMISSIONS: PermissionMatrix = {
  'Employee':      { create: true,  edit: true,  delete: false, approve: false, reject: false, assign: false, download: true,  print: true,  viewCost: false, viewAttachments: true, uploadAttachments: true,  manageUsers: false, export: false, configureWorkflow: false },
  'IT Team':       { create: true,  edit: true,  delete: false, approve: true,  reject: true,  assign: true,  download: true,  print: true,  viewCost: true,  viewAttachments: true, uploadAttachments: true,  manageUsers: false, export: true,  configureWorkflow: false },
  'IT Manager':    { create: true,  edit: true,  delete: true,  approve: true,  reject: true,  assign: true,  download: true,  print: true,  viewCost: true,  viewAttachments: true, uploadAttachments: true,  manageUsers: true,  export: true,  configureWorkflow: false },
  'Management':    { create: false, edit: false, delete: false, approve: true,  reject: true,  assign: false, download: true,  print: true,  viewCost: true,  viewAttachments: true, uploadAttachments: false, manageUsers: false, export: true,  configureWorkflow: false },
  'Developer':     { create: false, edit: true,  delete: false, approve: false, reject: false, assign: false, download: true,  print: true,  viewCost: false, viewAttachments: true, uploadAttachments: true,  manageUsers: false, export: false, configureWorkflow: false },
  'Tester':        { create: false, edit: true,  delete: false, approve: false, reject: false, assign: false, download: true,  print: true,  viewCost: false, viewAttachments: true, uploadAttachments: true,  manageUsers: false, export: false, configureWorkflow: false },
  'Administrator': { create: true,  edit: true,  delete: true,  approve: true,  reject: true,  assign: true,  download: true,  print: true,  viewCost: true,  viewAttachments: true, uploadAttachments: true,  manageUsers: true,  export: true,  configureWorkflow: true }
};

const MOCK_REQUESTS: ChangeRequest[] = [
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
  },
  {
    id: 'CR-2026-000103',
    type: 'Change Requirement',
    status: 'Approved',
    userId: 'EMP-ACC-902',
    name: 'Billing Department',
    department: 'Billing & Accounts',
    title: 'OPD Billing Refund Authorization Workflow',
    description: 'Standardize invoice refunds over INR 5,000 to require manager OTP auth code before refund approval.',
    benefitToOrganisation: 'Protects hospital finance against unauthorized cash register refunds.',
    referenceLink: 'https://wiki.hospital.org/finance-billing-rules',
    createdAt: '2026-07-05T08:00:00Z',
    updatedAt: '2026-07-08T16:00:00Z',
    itEvaluation: {
      status: 'Doable',
      tentativeHours: 16,
      tentativeDate: '2026-07-22',
      benefitRemarks: 'Can leverage existing SMS/OTP integration components.',
      evaluatedBy: 'IT Department',
      evaluatedAt: '2026-07-06T10:00:00Z'
    },
    managementApproval: {
      decision: 'Approved',
      remarks: 'Necessary update to protect financial cash counters.',
      approvedBy: 'Hospital Management',
      approvedAt: '2026-07-07T11:00:00Z'
    }
  }
];

const MOCK_COMMENTS: Comment[] = [
  {
    id: 'c1',
    requestId: 'CR-2026-000101',
    user: 'IT Department',
    role: 'IT Team',
    timestamp: '2026-07-11T12:00:00Z',
    content: 'We need to verify if the Wearables API endpoints are white-listed on our servers.'
  },
  {
    id: 'c2',
    requestId: 'CR-2026-000101',
    parentId: 'c1',
    user: 'Cardiology Department',
    role: 'Employee',
    timestamp: '2026-07-12T14:30:00Z',
    content: 'Yes, white-listing completed from our server console.'
  }
];

const MOCK_AUDIT_LOGS: AuditLog[] = [
  { id: 'l1', requestId: 'CR-2026-000101', timestamp: '2026-07-10T10:00:00Z', user: 'Cardiology Department', role: 'Employee', action: 'Created', newValue: 'Submitted ticket', ipAddress: '192.168.10.45', device: 'macOS / Chrome' },
  { id: 'l2', requestId: 'CR-2026-000102', timestamp: '2026-07-12T09:15:00Z', user: 'Pharmacy Department', role: 'Employee', action: 'Created', newValue: 'Submitted ticket', ipAddress: '192.168.10.45', device: 'macOS / Chrome' },
  { id: 'l3', requestId: 'CR-2026-000102', timestamp: '2026-07-14T11:20:00Z', user: 'IT Department', role: 'IT Team', action: 'IT Evaluation Submitted', newValue: 'Doable, 40 hours', ipAddress: '192.168.22.12', device: 'Windows 11 / Edge' },
  { id: 'l4', requestId: 'CR-2026-000103', timestamp: '2026-07-05T08:00:00Z', user: 'Billing Department', role: 'Employee', action: 'Created', newValue: 'Submitted ticket', ipAddress: '192.168.14.89', device: 'Windows 10 / Chrome' }
];

import { api } from '../api/api';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('his_v3_users');
    return saved ? JSON.parse(saved) : DEFAULT_USERS;
  });

  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    return localStorage.getItem('his_v3_current_user_id') || '7'; // Default to IT Admin
  });

  const [requests, setRequests] = useState<ChangeRequest[]>(() => {
    const saved = localStorage.getItem('his_v3_requests');
    return saved ? JSON.parse(saved) : MOCK_REQUESTS;
  });

  const [comments, setComments] = useState<Comment[]>(() => {
    const saved = localStorage.getItem('his_v3_comments');
    return saved ? JSON.parse(saved) : MOCK_COMMENTS;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem('his_v3_audit_logs');
    return saved ? JSON.parse(saved) : MOCK_AUDIT_LOGS;
  });

  const [permissions, setPermissions] = useState<PermissionMatrix>(() => {
    const saved = localStorage.getItem('his_v3_permissions');
    return saved ? JSON.parse(saved) : DEFAULT_PERMISSIONS;
  });

  const [slaConfig, setSlaConfig] = useState<SLAConfig>(() => {
    const saved = localStorage.getItem('his_v3_sla_config');
    return saved ? JSON.parse(saved) : DEFAULT_SLA_CONFIG;
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('his_v3_dark_mode') === 'true';
  });

  // Load from Express Backend API on Mount
  useEffect(() => {
    const syncBackend = async () => {
      const apiUsers = await api.getUsers();
      if (apiUsers && apiUsers.length > 0) setUsers(apiUsers);

      const apiRequests = await api.getRequests();
      if (apiRequests && apiRequests.length > 0) setRequests(apiRequests);

      const apiAudit = await api.getAuditLogs();
      if (apiAudit && apiAudit.length > 0) setAuditLogs(apiAudit);

      const apiPermissions = await api.getPermissions();
      if (apiPermissions) setPermissions(apiPermissions);

      const apiSLA = await api.getSLA();
      if (apiSLA) setSlaConfig(apiSLA);
    };

    syncBackend();
  }, []);

  // Derived current user and active role
  const currentUser = users.find(u => u.id === currentUserId) || users[0] || DEFAULT_USERS[0];
  const activeRole = currentUser.role;

  useEffect(() => {
    localStorage.setItem('his_v3_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('his_v3_current_user_id', currentUserId);
  }, [currentUserId]);

  useEffect(() => {
    localStorage.setItem('his_v3_requests', JSON.stringify(requests));
  }, [requests]);

  useEffect(() => {
    localStorage.setItem('his_v3_comments', JSON.stringify(comments));
  }, [comments]);

  useEffect(() => {
    localStorage.setItem('his_v3_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem('his_v3_permissions', JSON.stringify(permissions));
  }, [permissions]);

  useEffect(() => {
    localStorage.setItem('his_v3_sla_config', JSON.stringify(slaConfig));
  }, [slaConfig]);

  useEffect(() => {
    localStorage.setItem('his_v3_dark_mode', String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
    }
  }, [darkMode]);

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('his_v3_is_authenticated') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('his_v3_is_authenticated', String(isAuthenticated));
  }, [isAuthenticated]);

  const loginWithCredentials = async (identifier: string, password: string): Promise<{ success: boolean; error?: string }> => {
    // 1. Try Backend REST API login
    const res = await api.login(identifier, password);
    if (res && res.success && res.user) {
      setCurrentUserId(res.user.id);
      setIsAuthenticated(true);
      logAction('SYSTEM', 'User Logged In', undefined, `Logged in as ${res.user.name} (${res.user.role})`);
      return { success: true };
    }

    // 2. Fallback to local user check if offline
    const query = identifier.toLowerCase().trim();
    const localUser = users.find(u => u.email.toLowerCase() === query || u.employeeId.toLowerCase() === query || u.id === identifier);
    if (localUser) {
      const userPwd = localUser.password || (localUser.role === 'Administrator' ? 'admin123' : 'password123');
      if (userPwd === password) {
        if (localUser.status === 'Inactive') {
          return { success: false, error: 'User account is deactivated. Contact IT Admin.' };
        }
        setCurrentUserId(localUser.id);
        setIsAuthenticated(true);
        logAction('SYSTEM', 'User Logged In', undefined, `Logged in as ${localUser.name} (${localUser.role})`);
        return { success: true };
      }
      return { success: false, error: 'Incorrect password.' };
    }

    return { success: false, error: res?.error || 'Invalid Employee ID/Email or Password.' };
  };

  const logout = () => {
    setIsAuthenticated(false);
    logAction('SYSTEM', 'User Logged Out', undefined, `User ${currentUser.name} logged out`);
  };

  const createUserAccount = (userData: Omit<User, 'id'>): User => {
    const newId = 'usr-' + Date.now() + Math.random().toString(36).substring(2, 5);
    const newUser: User = {
      ...userData,
      id: newId,
      status: userData.status || 'Active',
      createdAt: new Date().toISOString()
    };
    setUsers(prev => [newUser, ...prev]);
    api.createUser(userData);
    logAction('SYSTEM', 'User Account Created', undefined, `Created user ${newUser.name} (${newUser.role}) - ${newUser.employeeId}`);
    return newUser;
  };

  const updateUserStatus = (userId: string, status: 'Active' | 'Inactive') => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, status } : u));
    api.updateUserStatus(userId, status);
    logAction('SYSTEM', 'User Status Changed', undefined, `User ${userId} status updated to ${status}`);
  };

  const deleteUserAccount = (userId: string) => {
    const userToDelete = users.find(u => u.id === userId);
    setUsers(prev => prev.filter(u => u.id !== userId));
    api.deleteUser(userId);
    logAction('SYSTEM', 'User Account Deleted', undefined, `Deleted user ${userToDelete?.name || userId} (${userToDelete?.employeeId || ''})`);
  };

  const hasPermission = (key: keyof PermissionMatrix[string]): boolean => {
    if (!permissions[activeRole]) return false;
    return Boolean(permissions[activeRole][key]);
  };

  const getClientInfo = () => {
    return {
      ipAddress: '192.168.' + Math.floor(Math.random() * 254 + 1) + '.' + Math.floor(Math.random() * 254 + 1),
      device: navigator.userAgent.includes('Macintosh') ? 'macOS / Chrome' : 'Windows 11 / Edge'
    };
  };

  const logAction = (requestId: string, action: string, previousValue?: string, newValue?: string) => {
    const { ipAddress, device } = getClientInfo();
    const newLog: AuditLog = {
      id: 'log-' + Date.now() + Math.random().toString(36).substr(2, 4),
      requestId,
      timestamp: new Date().toISOString(),
      user: currentUser.name,
      role: activeRole,
      action,
      previousValue,
      newValue,
      ipAddress,
      device
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const createRequest = (requestData: Omit<ChangeRequest, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'userId' | 'name'>) => {
    const nextNum = String(requests.length + 101).padStart(6, '0');
    const newId = `CR-2026-${nextNum}`;
    const newReq: ChangeRequest = {
      ...requestData,
      id: newId,
      status: 'IT Evaluation', // Automatically inform IT / IT Evaluation Stage
      userId: currentUser.employeeId,
      name: currentUser.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setRequests(prev => [newReq, ...prev]);
    api.createRequest({ ...newReq, userId: currentUser.employeeId, name: currentUser.name });
    logAction(newId, 'Created', undefined, `Submitted: ${newReq.title}`);
  };

  const addAttachmentToRequest = (requestId: string, newAttachments: Attachment[]) => {
    setRequests(prev => prev.map(req => {
      if (req.id === requestId) {
        const updated = [...(req.attachments || []), ...newAttachments];
        logAction(requestId, 'Attachments Added', undefined, `${newAttachments.length} file(s) attached`);
        return {
          ...req,
          attachments: updated,
          updatedAt: new Date().toISOString()
        };
      }
      return req;
    }));
  };

  const submitITEvaluation = (requestId: string, evaluation: NonNullable<ChangeRequest['itEvaluation']>) => {
    setRequests(prev => prev.map(req => {
      if (req.id === requestId) {
        const nextStatus: TicketStatus = evaluation.status === 'Doable' ? 'Management Approval' : 'Rejected';
        logAction(requestId, 'IT Evaluation Submitted', req.status, nextStatus);
        return {
          ...req,
          status: nextStatus,
          itEvaluation: evaluation,
          updatedAt: new Date().toISOString()
        };
      }
      return req;
    }));
    api.submitITEvaluation(requestId, evaluation);
  };

  const submitManagementApproval = (requestId: string, approval: NonNullable<ChangeRequest['managementApproval']>) => {
    setRequests(prev => prev.map(req => {
      if (req.id === requestId) {
        let nextStatus: TicketStatus = 'Approved';
        if (approval.decision === 'Rejected') {
          nextStatus = 'Rejected';
        } else if (approval.decision === 'Need Discussion') {
          nextStatus = 'Need Discussion';
        }
        logAction(requestId, 'Management Approval Submitted', req.status, nextStatus);
        return {
          ...req,
          status: nextStatus,
          managementApproval: approval,
          updatedAt: new Date().toISOString()
        };
      }
      return req;
    }));
    api.submitManagementApproval(requestId, approval);
  };

  const addComment = (requestId: string, content: string, parentId?: string) => {
    const newComment: Comment = {
      id: 'comment-' + Date.now(),
      requestId,
      parentId,
      user: currentUser.name,
      role: activeRole,
      timestamp: new Date().toISOString(),
      content
    };
    setComments(prev => [...prev, newComment]);
    api.addComment({ requestId, user: currentUser.name, role: activeRole, content, parentId });
    logAction(requestId, 'Comment Added', undefined, content.substring(0, 50));
  };

  const updatePermissions = (newMatrix: PermissionMatrix) => {
    setPermissions(newMatrix);
    api.updatePermissions(newMatrix);
  };

  const updateSLAConfig = (newSLA: SLAConfig) => {
    setSlaConfig(newSLA);
    api.updateSLA(newSLA);
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      isAuthenticated,
      activeRole,
      users,
      loginWithCredentials,
      logout,
      createUserAccount,
      updateUserStatus,
      deleteUserAccount,
      requests,
      comments,
      auditLogs,
      permissions,
      slaConfig,
      darkMode,
      setDarkMode,
      hasPermission,
      createRequest,
      addAttachmentToRequest,
      submitITEvaluation,
      submitManagementApproval,
      addComment,
      updatePermissions,
      updateSLAConfig
    }}>
      {children}
    </AppContext.Provider>
  );
};


export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
