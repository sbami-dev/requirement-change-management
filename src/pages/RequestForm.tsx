import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Attachment } from '../context/AppContext';
import { Send, ArrowLeft, Paperclip, UploadCloud, X, FileText, Image as ImageIcon, FileCode, ShieldAlert } from 'lucide-react';

interface RequestFormProps {
  onClose: () => void;
}

export const RequestForm: React.FC<RequestFormProps> = ({ onClose }) => {
  const { createRequest, currentUser, hasPermission } = useApp();

  const canCreate = hasPermission('create');

  // Form Fields
  const [type, setType] = useState<'New Requirement' | 'Change Requirement'>('New Requirement');
  const [department, setDepartment] = useState(currentUser.department);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  
  // Specifics
  const [referenceLink, setReferenceLink] = useState('');
  const [benefitToOrganisation, setBenefitToOrganisation] = useState('');

  // Attachments State
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const newAttachments: Attachment[] = [];
    let processed = 0;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const att: Attachment = {
          id: 'att-' + Date.now() + Math.random().toString(36).substring(2, 5),
          name: file.name,
          size: file.size,
          type: file.type || 'application/octet-stream',
          dataUrl: event.target?.result as string,
          uploadedAt: new Date().toISOString()
        };
        newAttachments.push(att);
        processed++;
        if (processed === files.length) {
          setAttachments(prev => [...prev, ...newAttachments]);
          setIsUploading(false);
        }
      };
      reader.onerror = () => {
        processed++;
        if (processed === files.length) setIsUploading(false);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) return <ImageIcon className="w-4 h-4 text-emerald-500" />;
    if (fileType.includes('pdf')) return <FileText className="w-4 h-4 text-rose-500" />;
    return <FileCode className="w-4 h-4 text-blue-500" />;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCreate) {
      alert('Your current role does not have permission to submit new change requests.');
      return;
    }

    if (!title.trim() || !description.trim() || !benefitToOrganisation.trim()) {
      alert('Please fill out all mandatory fields: Title, Description, and Benefits.');
      return;
    }

    const payload: Parameters<typeof createRequest>[0] = {
      type,
      title,
      description,
      department,
      benefitToOrganisation,
      referenceLink: type === 'Change Requirement' ? referenceLink : undefined,
      attachments: attachments.length > 0 ? attachments : undefined
    };

    createRequest(payload);
    onClose();
  };

  if (!canCreate) {
    return (
      <div className="glass-panel p-8 text-center max-w-md mx-auto my-12">
        <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-800 dark:text-white">Creation Permission Restricted</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
          Your active role ({currentUser.role}) is not authorized to submit new change requests according to the current RBAC matrix.
        </p>
        <button
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-semibold"
        >
          Return to Workflow Boards
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-12">
      {/* Back Header */}
      <div className="flex items-center gap-2">
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-650 dark:text-slate-400 cursor-pointer animate-fade-in"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="text-base font-bold text-slate-800 dark:text-white">Submit Change Request</h2>
          <p className="text-[10px] text-slate-500 dark:text-slate-405">Request updates or new modules for the Hospital Information System</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="glass-panel p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Request Type */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Request Type *</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
              >
                <option value="New Requirement">New Requirement</option>
                <option value="Change Requirement">Change Requirement</option>
              </select>
            </div>

            {/* Department */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Department *</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-slate-800 dark:text-slate-200 outline-none"
                placeholder="Cardiology"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* User ID */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">User ID (Employee ID)</label>
              <input
                type="text"
                value={currentUser.employeeId}
                disabled
                className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-500 outline-none cursor-not-allowed font-mono"
              />
            </div>

            {/* Name */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Requested By</label>
              <input
                type="text"
                value={currentUser.name}
                disabled
                className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-500 outline-none cursor-not-allowed"
              />
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Requirement Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Ward C Central Vitals monitor link"
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-slate-800 dark:text-slate-200 outline-none focus:border-blue-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Detailed Description *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Outline specific needs, layout specifications, and expected functionality..."
              className="w-full text-xs p-3 rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-slate-800 dark:text-slate-200 outline-none focus:border-blue-500"
            />
          </div>

          {/* Attachments Section */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Paperclip className="w-3.5 h-3.5 text-blue-600" /> Supporting Attachments & Documents
              </label>
              <span className="text-[10px] text-slate-400">PDF, Images, DOCX, TXT</span>
            </div>

            {/* Dropzone / Upload Button */}
            <div className="relative border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-4 text-center hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors cursor-pointer group">
              <input
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.txt,.xlsx,.csv"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="flex flex-col items-center justify-center gap-1">
                <UploadCloud className="w-6 h-6 text-slate-400 group-hover:text-blue-600 transition-colors" />
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Click or drag files here to attach to requirement
                </p>
                <p className="text-[10px] text-slate-400">Multiple files supported</p>
              </div>
            </div>

            {/* Uploading indicator */}
            {isUploading && (
              <p className="text-xs text-blue-600 dark:text-blue-400 animate-pulse font-medium">Processing file attachments...</p>
            )}

            {/* Uploaded Files List */}
            {attachments.length > 0 && (
              <div className="space-y-2 pt-2">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Attached Files ({attachments.length}):</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {attachments.map(att => (
                    <div key={att.id} className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        {getFileIcon(att.type)}
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 dark:text-slate-200 truncate leading-tight">{att.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{formatFileSize(att.size)}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAttachment(att.id)}
                        className="p-1 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                        title="Remove attachment"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* If Change Requirement (Attached Reference Link) */}
          {type === 'Change Requirement' && (
            <div className="p-4 bg-blue-50/20 dark:bg-blue-955/10 border border-blue-150/40 rounded-lg space-y-2">
              <label className="block text-[10px] font-bold text-blue-700 dark:text-blue-400 uppercase">Attached Link of Existing System Requirement *</label>
              <input
                type="text"
                value={referenceLink}
                onChange={(e) => setReferenceLink(e.target.value)}
                placeholder="e.g. https://wiki.hospital.org/requirement-page-841"
                className="w-full text-xs p-2 rounded border border-blue-200 dark:border-blue-900/60 dark:bg-slate-950 text-slate-800 dark:text-slate-200 outline-none"
              />
            </div>
          )}

          {/* Benefit to Organisation */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Benefit to Organisation *</label>
            <textarea
              value={benefitToOrganisation}
              onChange={(e) => setBenefitToOrganisation(e.target.value)}
              rows={2}
              placeholder="Describe how this improves patient care, reduces manual tasks, saves cost, or helps NABH compliance..."
              className="w-full text-xs p-2 rounded-lg border border-slate-200 dark:border-slate-800 dark:bg-slate-950 text-slate-800 dark:text-slate-200 outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-250 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-350 rounded-lg text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex items-center gap-1.5 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-md shadow-blue-500/10 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" /> Submit & Inform IT
          </button>
        </div>
      </form>
    </div>
  );
};
