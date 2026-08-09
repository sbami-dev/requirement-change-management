import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { TicketStatus, Attachment } from '../context/AppContext';
import { Timeline } from '../components/Timeline';
import { CommentsSection } from '../components/CommentsSection';
import { AuditLogViewer } from '../components/AuditLogViewer';
import { 
  ArrowLeft, User, Shield, FileCheck, 
  Archive, MessageSquare, ShieldAlert, Check, AlertTriangle,
  Paperclip, FileText, Image as ImageIcon, Download, ExternalLink, Eye, X, UploadCloud
} from 'lucide-react';

interface RequestDetailProps {
  requestId: string;
  onBack: () => void;
}

export const RequestDetail: React.FC<RequestDetailProps> = ({ requestId, onBack }) => {
  const { 
    requests, auditLogs, activeRole, currentUser, hasPermission,
    submitITEvaluation, submitManagementApproval, addAttachmentToRequest
  } = useApp();

  const [activeTab, setActiveTab] = useState<'details' | 'workflow' | 'audit'>('details');

  const request = requests.find(r => r.id === requestId);

  // IT Evaluation Form States
  const [itStatus, setItStatus] = useState<'Doable' | 'Not Doable'>('Doable');
  const [tentativeHours, setTentativeHours] = useState(24);
  const [tentativeDate, setTentativeDate] = useState('');
  const [benefitRemarks, setBenefitRemarks] = useState('');

  // Management Approval Form States
  const [decision, setDecision] = useState<'Approved' | 'Rejected' | 'Need Discussion'>('Approved');
  const [remarks, setRemarks] = useState('');

  // Attachment Modal / Preview state
  const [selectedPreview, setSelectedPreview] = useState<Attachment | null>(null);
  const [showAttachModal, setShowAttachModal] = useState(false);
  const [newFiles, setNewFiles] = useState<Attachment[]>([]);

  if (!request) {
    return (
      <div className="p-8 text-center glass-panel max-w-md mx-auto my-12">
        <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto mb-2" />
        <p className="text-sm font-bold text-slate-800 dark:text-white">Request Not Found</p>
        <p className="text-xs text-slate-400 mt-1 mb-4">The change request standard ID {requestId} does not exist.</p>
        <button onClick={onBack} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold cursor-pointer">
          Return to Workflow Boards
        </button>
      </div>
    );
  }

  const canViewAttachments = hasPermission('viewAttachments');
  const canUploadAttachments = hasPermission('uploadAttachments');

  // Workflow Stages
  const stages: { status: TicketStatus | 'Finished'; label: string; icon: any }[] = [
    { status: 'Submitted', label: 'Submitted', icon: User },
    { status: 'IT Evaluation', label: 'IT Eval', icon: Shield },
    { status: 'Management Approval', label: 'Approval', icon: FileCheck },
    { status: 'Finished', label: 'Finished', icon: Archive }
  ];

  const getStageIndex = (currentStatus: TicketStatus) => {
    if (currentStatus === 'Submitted') return 0;
    if (currentStatus === 'IT Evaluation') return 1;
    if (currentStatus === 'Management Approval') return 2;
    return 3;
  };

  const currentStageIndex = getStageIndex(request.status);

  // Form Submissions
  const handleITSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!benefitRemarks.trim()) {
      alert('Please provide IT remarks on the organization benefits.');
      return;
    }
    submitITEvaluation(request.id, {
      status: itStatus,
      tentativeHours: itStatus === 'Not Doable' ? 0 : tentativeHours,
      tentativeDate: itStatus === 'Not Doable' ? 'N/A' : (tentativeDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]),
      benefitRemarks,
      evaluatedBy: currentUser.name,
      evaluatedAt: new Date().toISOString()
    });
  };

  const handleManagementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitManagementApproval(request.id, {
      decision,
      remarks,
      approvedBy: currentUser.name,
      approvedAt: new Date().toISOString()
    });
  };

  const handleExtraUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const list: Attachment[] = [];
    let done = 0;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        list.push({
          id: 'att-' + Date.now() + Math.random().toString(36).substring(2, 5),
          name: file.name,
          size: file.size,
          type: file.type || 'application/octet-stream',
          dataUrl: event.target?.result as string,
          uploadedAt: new Date().toISOString()
        });
        done++;
        if (done === files.length) {
          setNewFiles(prev => [...prev, ...list]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSaveExtraAttachments = () => {
    if (newFiles.length === 0) return;
    addAttachmentToRequest(request.id, newFiles);
    setNewFiles([]);
    setShowAttachModal(false);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getIsActiveWorkflowOwner = () => {
    const status = request.status;
    if (status === 'Submitted' || status === 'IT Evaluation') {
      return ['IT Team', 'IT Manager', 'Administrator'].includes(activeRole) && hasPermission('approve');
    }
    if (status === 'Management Approval') {
      return ['Management', 'IT Manager', 'Administrator'].includes(activeRole) && hasPermission('approve');
    }
    return false;
  };

  const isWorkflowOwner = getIsActiveWorkflowOwner();

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 border border-slate-200/50 dark:border-slate-800/60 rounded-2xl shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-650 dark:text-slate-400 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-slate-850 dark:text-white font-mono">{request.id}</h2>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-400 uppercase tracking-wide border border-blue-200 dark:border-blue-900/60">
                {request.status}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-350 mt-1">{request.title}</p>
          </div>
        </div>
      </div>

      {/* Progress Flow Tracker */}
      <div className="glass-panel p-5 overflow-x-auto rounded-2xl">
        <div className="flex items-center justify-between min-w-[500px] px-4">
          {stages.map((stage, index) => {
            const Icon = stage.icon;
            const isCompleted = index < currentStageIndex || (['Approved', 'Rejected', 'Need Discussion'].includes(request.status) && index === 3);
            const isActive = index === currentStageIndex && !['Approved', 'Rejected', 'Need Discussion'].includes(request.status);

            return (
              <React.Fragment key={stage.label}>
                <div className="flex flex-col items-center relative group">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all ${
                    isCompleted 
                      ? 'bg-emerald-600 border-emerald-700 text-white shadow-md shadow-emerald-500/25' 
                      : isActive 
                        ? 'bg-blue-600 border-blue-650 text-white shadow-md shadow-blue-500/25 ring-4 ring-blue-500/20' 
                        : 'bg-white dark:bg-slate-900 border-slate-250 dark:border-slate-800 text-slate-400'
                  }`}>
                    {isCompleted ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <span className={`text-[10px] font-bold mt-2 tracking-wide uppercase ${
                    isActive ? 'text-blue-600 dark:text-blue-400 font-extrabold' : 'text-slate-500 dark:text-slate-400'
                  }`}>
                    {stage.label}
                  </span>
                </div>

                {index < stages.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 ${
                    index < currentStageIndex ? 'bg-emerald-600' : 'bg-slate-200 dark:bg-slate-800'
                  }`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tabs Panel */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex border-b border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setActiveTab('details')}
              className={`pb-3 px-4 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                activeTab === 'details' 
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400 font-bold' 
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Details, Files & Discussions
            </button>
            <button
              onClick={() => setActiveTab('workflow')}
              className={`pb-3 px-4 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                activeTab === 'workflow' 
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400 font-bold' 
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Workflow & Actions
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`pb-3 px-4 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                activeTab === 'audit' 
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400 font-bold' 
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              NABH Trace Log
            </button>
          </div>

          {/* TAB 1: DETAILS & ATTACHMENTS */}
          {activeTab === 'details' && (
            <div className="space-y-6">
              <div className="glass-panel p-6 space-y-6 rounded-2xl">
                <div>
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Description</h3>
                  <div className="text-xs text-slate-750 dark:text-slate-250 leading-relaxed border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 p-4 rounded-xl">
                    {request.description}
                  </div>
                </div>

                <div>
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Benefit to Organisation</h3>
                  <div className="text-xs text-slate-750 dark:text-slate-250 leading-relaxed border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 p-4 rounded-xl">
                    {request.benefitToOrganisation}
                  </div>
                </div>

                {request.type === 'Change Requirement' && request.referenceLink && (
                  <div className="border-l-4 border-l-blue-600 bg-blue-50/20 dark:bg-blue-950/20 p-4 rounded-r-xl">
                    <h4 className="text-[10px] font-bold text-blue-700 dark:text-blue-400 uppercase mb-1 flex items-center gap-1">
                      <ExternalLink className="w-3.5 h-3.5" /> Attached Link to Existing Requirement
                    </h4>
                    <a href={request.referenceLink} target="_blank" rel="noreferrer" className="text-xs text-blue-600 underline font-mono break-all">
                      {request.referenceLink}
                    </a>
                  </div>
                )}

                {/* ATTACHED DOCUMENTS SECTION */}
                <div className="border-t border-slate-100 dark:border-slate-800 pt-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
                      <Paperclip className="w-4 h-4 text-blue-600" /> Attached Documents ({request.attachments?.length || 0})
                    </h3>
                    {canUploadAttachments && (
                      <button
                        onClick={() => setShowAttachModal(true)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-400 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        <Paperclip className="w-3.5 h-3.5" /> Attach Extra Files
                      </button>
                    )}
                  </div>

                  {!canViewAttachments ? (
                    <div className="p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 rounded-xl text-xs text-amber-800 dark:text-amber-300">
                      Viewing attached files is restricted for your active role according to the RBAC policy.
                    </div>
                  ) : !request.attachments || request.attachments.length === 0 ? (
                    <div className="p-6 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-400">
                      No documents or files attached to this change request.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {request.attachments.map(att => {
                        const isImage = att.type.startsWith('image/');
                        return (
                          <div key={att.id} className="glass-panel p-3 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between gap-3 group hover:border-blue-500/50 transition-all">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 shrink-0">
                                {isImage ? <ImageIcon className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{att.name}</p>
                                <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                                  {formatFileSize(att.size)} • {new Date(att.uploadedAt).toLocaleDateString('en-IN')}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              {att.dataUrl && (
                                <button
                                  onClick={() => setSelectedPreview(att)}
                                  className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                                  title="Preview File"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              )}
                              {att.dataUrl && (
                                <a
                                  href={att.dataUrl}
                                  download={att.name}
                                  className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                                  title="Download File"
                                >
                                  <Download className="w-4 h-4" />
                                </a>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Comments */}
              <div className="glass-panel p-6 rounded-2xl">
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-blue-600" /> Discussion Board
                </h3>
                <CommentsSection requestId={request.id} />
              </div>
            </div>
          )}

          {/* TAB 2: WORKFLOW & ACTIONS */}
          {activeTab === 'workflow' && (
            <div className="space-y-6">
              {/* IT Eval Summary */}
              {request.itEvaluation && (
                <div className="glass-panel p-5 border-l-4 border-l-indigo-600 space-y-4 rounded-2xl">
                  <h3 className="text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2">
                    IT Evaluation Report
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <p className="text-slate-400">IT Assessment</p>
                      <span className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold ${
                        request.itEvaluation.status === 'Doable' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}>
                        {request.itEvaluation.status}
                      </span>
                    </div>
                    <div>
                      <p className="text-slate-400">Tentative Time Estimate</p>
                      <p className="font-bold text-slate-800 dark:text-white mt-0.5">
                        {request.itEvaluation.status === 'Not Doable' ? 'N/A' : `${request.itEvaluation.tentativeHours} Hours`}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400">Tentative Completion Date</p>
                      <p className="font-bold text-slate-800 dark:text-white mt-0.5">{request.itEvaluation.tentativeDate}</p>
                    </div>
                  </div>
                  <div className="text-xs border-t border-slate-100 dark:border-slate-800 pt-3">
                    <p className="font-semibold text-slate-800 dark:text-slate-150">IT Remarks on organization benefits:</p>
                    <p className="text-slate-650 dark:text-slate-350 mt-1 italic">"{request.itEvaluation.benefitRemarks}"</p>
                  </div>
                </div>
              )}

              {/* Management Summary */}
              {request.managementApproval && (
                <div className="glass-panel p-5 border-l-4 border-l-emerald-600 space-y-3 rounded-2xl">
                  <h3 className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2">
                    Hospital Management Decision
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="text-slate-400">Decision Outcome</p>
                      <span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold uppercase tracking-wide text-[10px]">
                        {request.managementApproval.decision}
                      </span>
                    </div>
                    <div>
                      <p className="text-slate-400">Approved By</p>
                      <p className="font-bold text-slate-800 dark:text-white mt-0.5">{request.managementApproval.approvedBy}</p>
                    </div>
                  </div>
                  <div className="text-xs pt-2 border-t border-slate-100 dark:border-slate-850">
                    <p className="font-semibold text-slate-800 dark:text-slate-150">Remarks:</p>
                    <p className="text-slate-650 dark:text-slate-350 mt-1 italic">"{request.managementApproval.remarks}"</p>
                  </div>
                </div>
              )}

              {/* Interactive forms */}
              {isWorkflowOwner ? (
                <div className="glass-panel p-6 border-2 border-blue-500 bg-blue-50/5 dark:bg-slate-900/20 rounded-2xl">
                  <h3 className="text-xs font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider mb-4 flex items-center gap-1">
                    <ShieldAlert className="w-4 h-4" /> Workflow Action Console ({activeRole})
                  </h3>

                  {/* IT EVALUATION STAGE */}
                  {(request.status === 'Submitted' || request.status === 'IT Evaluation') && (
                    <form onSubmit={handleITSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">IT Assessment *</label>
                          <select
                            value={itStatus}
                            onChange={(e) => setItStatus(e.target.value as any)}
                            className="w-full text-xs p-2 rounded border border-slate-205 dark:border-slate-800 dark:bg-slate-955 text-slate-800 dark:text-slate-100 cursor-pointer"
                          >
                            <option value="Doable">Doable (Send for Management Approval)</option>
                            <option value="Not Doable">Not Doable (Reject Request)</option>
                          </select>
                        </div>

                        {itStatus === 'Doable' && (
                          <>
                            <div>
                              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Tentative Time (Hours) *</label>
                              <input
                                type="number"
                                value={tentativeHours}
                                onChange={(e) => setTentativeHours(Number(e.target.value))}
                                className="w-full text-xs p-2 rounded border border-slate-205 dark:border-slate-800 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Tentative Completion Date</label>
                              <input
                                type="date"
                                value={tentativeDate}
                                onChange={(e) => setTentativeDate(e.target.value)}
                                className="w-full text-xs p-2 rounded border border-slate-205 dark:border-slate-800 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                              />
                            </div>
                          </>
                        )}
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">IT Remarks on Benefit to Organisation *</label>
                        <textarea
                          value={benefitRemarks}
                          onChange={(e) => setBenefitRemarks(e.target.value)}
                          rows={3}
                          placeholder="Provide technical assessment on how this matches security profiles, saves time, or helps compliance..."
                          className="w-full text-xs p-2 rounded border border-slate-205 dark:border-slate-800 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-md shadow-blue-500/10 cursor-pointer"
                      >
                        Submit IT Evaluation
                      </button>
                    </form>
                  )}

                  {/* MANAGEMENT APPROVAL STAGE */}
                  {request.status === 'Management Approval' && (
                    <form onSubmit={handleManagementSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Management Decision *</label>
                          <select
                            value={decision}
                            onChange={(e) => setDecision(e.target.value as any)}
                            className="w-full text-xs p-2 rounded border border-slate-205 dark:border-slate-800 dark:bg-slate-950 text-slate-800 dark:text-slate-100 cursor-pointer"
                          >
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Need Discussion">Need Discussion (On Hold)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Remarks *</label>
                          <textarea
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            rows={2}
                            placeholder="Add approval comments or directives..."
                            className="w-full text-xs p-2 rounded border border-slate-205 dark:border-slate-800 dark:bg-slate-950 text-slate-800 dark:text-slate-100"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-md shadow-emerald-500/10 cursor-pointer"
                      >
                        Submit Approval Decision
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <div className="p-4 bg-slate-100/40 dark:bg-slate-950/20 border border-slate-200 dark:border-slate-850 rounded-xl text-center text-xs text-slate-500 italic">
                  No active workflow actions required from your current role ({activeRole}) at this stage.
                </div>
              )}
            </div>
          )}

          {/* TAB 3: AUDIT */}
          {activeTab === 'audit' && (
            <div className="glass-panel p-6 rounded-2xl">
              <h3 className="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider mb-4">
                Immutable Lifecycle Log (NABH Requirement)
              </h3>
              <AuditLogViewer logs={auditLogs} requestId={request.id} />
            </div>
          )}
        </div>

        {/* Right Column Summary */}
        <div className="space-y-6">
          <div className="glass-panel p-5 space-y-4 rounded-2xl">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide border-b border-slate-150 dark:border-slate-800 pb-2">
              Metadata Summary
            </h3>

            <div className="space-y-3.5 text-xs">
              <div>
                <p className="text-[10px] text-slate-450 font-bold uppercase tracking-wider">User ID</p>
                <p className="font-semibold text-slate-700 dark:text-slate-250 mt-0.5 font-mono">{request.userId}</p>
              </div>

              <div>
                <p className="text-[10px] text-slate-455 font-bold uppercase tracking-wider">Requested By</p>
                <p className="font-semibold text-slate-700 dark:text-slate-250 mt-0.5">{request.name}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{request.department}</p>
              </div>

              <div>
                <p className="text-[10px] text-slate-455 font-bold uppercase tracking-wider">Date & Time</p>
                <p className="font-mono text-slate-550 dark:text-slate-350 mt-0.5">
                  {new Date(request.createdAt).toLocaleString('en-IN')}
                </p>
              </div>

              <div>
                <p className="text-[10px] text-slate-455 font-bold uppercase tracking-wider">Type</p>
                <p className="font-semibold text-slate-700 dark:text-slate-250 mt-0.5">{request.type}</p>
              </div>
            </div>
          </div>

          <div className="glass-panel p-5 rounded-2xl">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide border-b border-slate-150 dark:border-slate-800 pb-2 mb-3">
              Workflow Logs Feed
            </h3>
            <Timeline logs={auditLogs.filter(l => l.requestId === request.id).slice(0, 5)} />
          </div>
        </div>
      </div>

      {/* FILE PREVIEW LIGHTBOX MODAL */}
      {selectedPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-3xl w-full p-5 space-y-4 max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-blue-600" />
                <span className="text-xs font-bold text-slate-800 dark:text-white truncate">{selectedPreview.name}</span>
                <span className="text-[10px] text-slate-400 font-mono">({formatFileSize(selectedPreview.size)})</span>
              </div>
              <button
                onClick={() => setSelectedPreview(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-auto flex items-center justify-center min-h-[300px] bg-slate-50 dark:bg-slate-950 rounded-xl p-4">
              {selectedPreview.type.startsWith('image/') ? (
                <img src={selectedPreview.dataUrl} alt={selectedPreview.name} className="max-h-[60vh] max-w-full rounded object-contain" />
              ) : (
                <div className="text-center space-y-3">
                  <FileText className="w-16 h-16 text-blue-500 mx-auto" />
                  <p className="text-xs text-slate-600 dark:text-slate-300 font-semibold">{selectedPreview.name}</p>
                  <p className="text-[10px] text-slate-400">Document preview mode active.</p>
                  {selectedPreview.dataUrl && (
                    <a
                      href={selectedPreview.dataUrl}
                      download={selectedPreview.name}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold shadow-sm cursor-pointer"
                    >
                      <Download className="w-4 h-4" /> Download File
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* EXTRA ATTACHMENT MODAL */}
      {showAttachModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-blue-600" /> Attach Supplementary Documents
              </h3>
              <button
                onClick={() => {
                  setShowAttachModal(false);
                  setNewFiles([]);
                }}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors cursor-pointer">
              <input
                type="file"
                multiple
                onChange={handleExtraUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <UploadCloud className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Click or Drag files to attach</p>
            </div>

            {newFiles.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Pending Files ({newFiles.length}):</p>
                {newFiles.map(f => (
                  <p key={f.id} className="text-xs text-slate-700 dark:text-slate-300 truncate font-mono">
                    • {f.name} ({formatFileSize(f.size)})
                  </p>
                ))}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => {
                  setShowAttachModal(false);
                  setNewFiles([]);
                }}
                className="px-3 py-1.5 border rounded-lg text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveExtraAttachments}
                disabled={newFiles.length === 0}
                className="px-4 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                Save Attachments
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
