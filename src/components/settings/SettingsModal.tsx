import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  ArrowLeft,
  Settings,
  Download,
  Upload,
  ShieldCheck,
  CheckCircle2,
  Key
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { GeminiService } from '../../services/gemini';
import { AuthService } from '../../services/auth';
import { UserAvatar } from '../common/UserAvatar';

export const SettingsModal: React.FC = () => {
  const {
    isSettingsModalOpen,
    setIsSettingsModalOpen,
    user,
    setUser,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'profile' | 'api' | 'backup' | 'shortcuts'>('profile');
  const [userName, setUserName] = useState(user?.name || 'Alex Vance');
  const [userRole, setUserRole] = useState(user?.role || 'Personal Pro');
  const [userAvatarUrl, setUserAvatarUrl] = useState(user?.avatarUrl || '');

  if (!isSettingsModalOpen) return null;

  const handleSaveProfile = () => {
    if (user) {
      setUser({
        ...user,
        name: userName.trim() || user.name,
        role: userRole,
        avatarUrl: userAvatarUrl.trim(),
      });
      showToast('Profile updated', undefined, 'success');
    }
  };

  const handleExportJSON = () => {
    const jsonStr = StorageService.exportFullBackup();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nuvio-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    showToast('Workspace backup exported', undefined, 'success');
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content && StorageService.importBackup(content)) {
        showToast('Workspace backup restored! Reloading...', undefined, 'success');
        setTimeout(() => window.location.reload(), 800);
      } else {
        showToast('Invalid backup file format', undefined, 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 animate-in fade-in duration-150">
      <div
        className="w-full max-w-lg bg-white border border-[#EAEAEA] rounded-xl shadow-xl overflow-hidden flex flex-col text-[#202020] max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#EAEAEA]">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSettingsModalOpen(false)}
              className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-[#555555] hover:text-[#202020] hover:bg-[#F5F5F5] rounded-md transition-colors border border-[#EAEAEA] mr-1 cursor-pointer"
              title="Back"
              aria-label="Back"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#666666]" />
              <span>Back</span>
            </button>
            <Settings className="w-4 h-4 text-[#777777]" />
            <span className="text-sm font-semibold">Settings</span>
          </div>
          <button
            onClick={() => setIsSettingsModalOpen(false)}
            className="p-1 rounded text-[#777777] hover:text-[#202020] hover:bg-[#F5F5F5]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex p-0.5 mx-5 mt-3 bg-[#FAFAFA] rounded border border-[#EAEAEA] text-xs">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-1 rounded font-medium transition-colors ${
              activeTab === 'profile' ? 'bg-white shadow-2xs text-[#202020]' : 'text-[#777777]'
            }`}
          >
            Profile
          </button>
          <button
            onClick={() => setActiveTab('api')}
            className={`flex-1 py-1 rounded font-medium transition-colors ${
              activeTab === 'api' ? 'bg-white shadow-2xs text-[#202020]' : 'text-[#777777]'
            }`}
          >
            AI Status
          </button>
          <button
            onClick={() => setActiveTab('backup')}
            className={`flex-1 py-1 rounded font-medium transition-colors ${
              activeTab === 'backup' ? 'bg-white shadow-2xs text-[#202020]' : 'text-[#777777]'
            }`}
          >
            Data & Backup
          </button>
          <button
            onClick={() => setActiveTab('shortcuts')}
            className={`flex-1 py-1 rounded font-medium transition-colors ${
              activeTab === 'shortcuts' ? 'bg-white shadow-2xs text-[#202020]' : 'text-[#777777]'
            }`}
          >
            Shortcuts
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          {activeTab === 'profile' && (
            <div className="space-y-3.5">
              {/* Dynamic User Avatar Preview Card */}
              <div className="p-3 bg-[#FAFAFA] border border-[#EAEAEA] rounded-lg flex items-center gap-3.5">
                <UserAvatar
                  user={{ name: userName, email: user?.email, avatarUrl: userAvatarUrl }}
                  size="xl"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#202020] truncate">
                    {userName || 'User Name'}
                  </p>
                  <p className="text-[11px] text-[#777777] truncate">
                    {userAvatarUrl ? 'Custom Profile Picture Active' : 'Universal Initials Avatar Active'}
                  </p>
                  {userAvatarUrl && (
                    <button
                      type="button"
                      onClick={() => setUserAvatarUrl('')}
                      className="text-[10px] text-rose-600 hover:underline mt-0.5"
                    >
                      Clear photo (use dynamic initials)
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#777777] block mb-1">Display Name</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="e.g. Mohammed Zunaid"
                  className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded px-3 py-1.5 text-xs text-[#202020] focus:outline-none focus:border-[#777777]"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#777777] block mb-1">
                  Custom Avatar URL (Optional)
                </label>
                <input
                  type="text"
                  value={userAvatarUrl}
                  onChange={(e) => setUserAvatarUrl(e.target.value)}
                  placeholder="https://example.com/photo.jpg or leave empty for dynamic initials"
                  className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded px-3 py-1.5 text-xs text-[#202020] focus:outline-none focus:border-[#777777]"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#777777] block mb-1">Role / Plan</label>
                <input
                  type="text"
                  value={userRole}
                  onChange={(e) => setUserRole(e.target.value)}
                  className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded px-3 py-1.5 text-xs text-[#202020] focus:outline-none focus:border-[#777777]"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#777777] block mb-1">Email</label>
                <input
                  type="text"
                  disabled
                  value={user?.email || 'alex.vance@nuvio.space'}
                  className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded px-3 py-1.5 text-xs text-[#888888] cursor-not-allowed font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] font-medium text-[#777777] block mb-1">Phone (+91 Verified)</label>
                <input
                  type="text"
                  disabled
                  value={user?.phoneNumber || '+91 98765 43210'}
                  className="w-full bg-[#FAFAFA] border border-[#EAEAEA] rounded px-3 py-1.5 text-xs text-[#888888] cursor-not-allowed font-mono"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={handleSaveProfile}
                  className="px-3.5 py-1.5 bg-[#202020] hover:bg-[#333333] text-white rounded text-xs font-medium cursor-pointer"
                >
                  Save Profile
                </button>
                <button
                  onClick={() => {
                    AuthService.logout();
                    setUser(null);
                    setIsSettingsModalOpen(false);
                    showToast('Signed out', 'Session terminated.', 'info');
                  }}
                  className="px-3 py-1.5 border border-rose-200 text-rose-600 hover:bg-rose-50 rounded text-xs font-medium cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            </div>
          )}

          {activeTab === 'api' && (
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-[#FAFAFA] border border-[#EAEAEA] space-y-1.5">
                <div className="flex items-center gap-1.5 text-emerald-700 font-semibold text-xs">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Gemini 2.5 Flash SDK: Connected</span>
                </div>
                <p className="text-[11px] text-[#777777] leading-relaxed">
                  NUVIO is connected via Google GenAI TypeScript SDK using <span className="font-mono text-[#202020]">gemini-2.5-flash</span> for high-speed document comprehension, flashcards, semantic mind mapping, and creative prompts.
                </p>
              </div>

              <div className="p-3 rounded-lg border border-[#EAEAEA] bg-white space-y-2">
                <div className="text-[11px] font-medium text-[#202020]">Capabilities Active</div>
                <ul className="text-[11px] text-[#555555] space-y-1.5">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>Document Q&A & Summarization</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>Automated Mind Map Node Generation</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>Creative Studio Studio Prompts</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>PDF OCR & Knowledge Extraction</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'backup' && (
            <div className="space-y-3">
              <p className="text-[#777777] text-xs">
                Export all your pages, tasks, habits, mind maps, drawings, and databases as a single portable JSON file.
              </p>

              <div className="flex gap-2">
                <button
                  onClick={handleExportJSON}
                  className="flex-1 flex items-center justify-center gap-1.5 p-3 rounded border border-[#EAEAEA] bg-[#FAFAFA] hover:bg-[#F5F5F5] font-medium"
                >
                  <Download className="w-3.5 h-3.5 text-[#555555]" />
                  <span>Export JSON</span>
                </button>

                <label className="flex-1 flex items-center justify-center gap-1.5 p-3 rounded border border-[#EAEAEA] bg-[#FAFAFA] hover:bg-[#F5F5F5] font-medium cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#555555]" />
                  <span>Restore Backup</span>
                  <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
                </label>
              </div>
            </div>
          )}

          {activeTab === 'shortcuts' && (
            <div className="space-y-2">
              <div className="border border-[#EAEAEA] rounded divide-y divide-[#EAEAEA]">
                <div className="flex items-center justify-between p-2">
                  <span>Open Spotlight Search</span>
                  <kbd className="px-1.5 py-0.5 rounded bg-[#FAFAFA] border border-[#EAEAEA] font-mono text-[10px]">
                    ⌘K / Ctrl+K
                  </kbd>
                </div>
                <div className="flex items-center justify-between p-2">
                  <span>Insert Block in Document</span>
                  <kbd className="px-1.5 py-0.5 rounded bg-[#FAFAFA] border border-[#EAEAEA] font-mono text-[10px]">
                    /
                  </kbd>
                </div>
                <div className="flex items-center justify-between p-2">
                  <span>Undo / Redo</span>
                  <kbd className="px-1.5 py-0.5 rounded bg-[#FAFAFA] border border-[#EAEAEA] font-mono text-[10px]">
                    ⌘Z / ⌘Y
                  </kbd>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
