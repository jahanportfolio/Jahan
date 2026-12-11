import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FolderOpen,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  getWorkspaceAccessToken,
  googleWorkspaceSignIn,
  initWorkspaceAuth,
  workspaceSignOut,
} from '../utils/googleWorkspaceAuth';
import { GoogleSignInButton } from './GoogleSignInButton';

interface InquiryItem {
  id: string;
  receivedAt: string;
  category: string;
  name: string;
  email: string;
  phone: string;
  timeline: string;
  subject: string;
  message: string;
}

interface DriveStatusPayload {
  ownerEmail: string;
  autoWebhookConfigured?: boolean;
  totalInquiries: number;
  driveFile: {
    id: string;
    name: string;
    url: string;
    modifiedTime?: string;
  } | null;
  recentInquiries: InquiryItem[];
}

interface OwnerDriveModalProps {
  onClose: () => void;
  onSoundClick: () => void;
}

const APPS_SCRIPT_CODE = `function safeCell(val) {
  var s = String(val || '').trim();
  return /^[=+\\-@\\t\\r]/.test(s) ? "'" + s : s;
}

function getOrCreateMjaSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    var files = DriveApp.getFilesByName('Untitled spreadsheet');
    if (!files.hasNext()) {
      files = DriveApp.getFilesByName('Untitled');
    }
    if (!files.hasNext()) {
      files = DriveApp.getFilesByName('MJA — Client Inquiries & Leads');
    }
    ss = files.hasNext()
      ? SpreadsheetApp.open(files.next())
      : SpreadsheetApp.create('MJA — Client Inquiries & Leads');
  }

  var sheet = ss.getSheets()[0];

  if (sheet.getLastRow() < 2) {
    sheet.getRange('A2:I2').setValues([[
      'Name',
      'Email',
      'Service Category',
      'Phone / WhatsApp',
      'Project / Subject',
      'Timeline / Scope',
      'Message',
      'Submitted At',
      'Reference ID'
    ]]).setBackground('#1D4ED8').setFontColor('#FFFFFF').setFontWeight('bold').setVerticalAlignment('middle');
    sheet.setRowHeight(2, 30);
    sheet.setFrozenRows(2);
  }

  return { ss: ss, sheet: sheet };
}

function doGet() {
  var obj = getOrCreateMjaSheet();
  return ContentService.createTextOutput(JSON.stringify({ ok: true, sheetUrl: obj.ss.getUrl() }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  var obj = getOrCreateMjaSheet();
  var sheet = obj.sheet;

  var id = safeCell(data.id || ('MJA-' + new Date().getTime()));
  var existingRange = sheet.getRange('I3:I1000').getValues();
  for (var i = 0; i < existingRange.length; i++) {
    if (String(existingRange[i][0]).trim() === id) {
      return ContentService.createTextOutput(JSON.stringify({ ok: true, duplicate: true, sheetUrl: obj.ss.getUrl() }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }

  var nextRow = Math.max(3, sheet.getLastRow() + 1);
  sheet.getRange(nextRow, 1, 1, 9).setValues([[
    safeCell(data.name),
    safeCell(data.email),
    safeCell(data.category || 'General Inquiry'),
    safeCell(data.phone || '—'),
    safeCell(data.subject),
    safeCell(data.timeline || 'To Be Discussed'),
    safeCell(data.message),
    safeCell(data.receivedAt || new Date().toISOString()),
    id
  ]]).setVerticalAlignment('top').setWrap(true);

  return ContentService.createTextOutput(JSON.stringify({ ok: true, sheetUrl: obj.ss.getUrl() }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

export function OwnerDriveModal({ onClose, onSoundClick }: OwnerDriveModalProps) {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() => getWorkspaceAccessToken());
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [statusData, setStatusData] = useState<DriveStatusPayload | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);
  const [downloadingXlsx, setDownloadingXlsx] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const fetchDriveStatus = useCallback(async (token: string): Promise<DriveStatusPayload | null> => {
    setLoadingStatus(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/drive/status', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json()) as DriveStatusPayload & { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        if (res.status === 401) {
          setNeedsAuth(true);
          setAccessToken(null);
        }
        setErrorMsg(data.error || 'Could not load Google Drive status.');
        return null;
      }
      const nextPayload: DriveStatusPayload = {
        ownerEmail: data.ownerEmail,
        autoWebhookConfigured: Boolean(data.autoWebhookConfigured),
        totalInquiries: data.totalInquiries,
        driveFile: data.driveFile,
        recentInquiries: data.recentInquiries || [],
      };
      setStatusData(nextPayload);
      return nextPayload;
    } catch {
      setErrorMsg('Network error while checking Google Drive.');
      return null;
    } finally {
      setLoadingStatus(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = initWorkspaceAuth(
      (signedInUser, token) => {
        setUser(signedInUser);
        setAccessToken(token);
        setNeedsAuth(false);
        void fetchDriveStatus(token);
      },
      (signedInUser) => {
        setUser(signedInUser);
        setAccessToken(null);
        setNeedsAuth(true);
      }
    );
    return unsubscribe;
  }, [fetchDriveStatus]);

  const handleSignIn = async () => {
    onSoundClick();
    setIsSigningIn(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const result = await googleWorkspaceSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
        setNeedsAuth(false);
        const payload = await fetchDriveStatus(result.accessToken);
        if (payload && (!payload.driveFile || payload.totalInquiries > 0)) {
          setConfirmOpen(true);
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    onSoundClick();
    await workspaceSignOut();
    setUser(null);
    setAccessToken(null);
    setNeedsAuth(true);
    setStatusData(null);
    setSuccessMsg(null);
    setErrorMsg(null);
  };

  const executeConfirmedDriveSync = async () => {
    if (!accessToken) {
      setConfirmOpen(false);
      setNeedsAuth(true);
      return;
    }

    onSoundClick();
    setSyncing(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/drive/sync', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        totalRows?: number;
        newlyAdded?: number;
        driveFile?: { id: string; name: string; url: string };
      };
      if (!res.ok || !data.ok) {
        if (res.status === 401) {
          setNeedsAuth(true);
          setAccessToken(null);
        }
        setErrorMsg(data.error || 'Failed to save spreadsheet into Google Drive.');
        setConfirmOpen(false);
        return;
      }

      setConfirmOpen(false);
      setSuccessMsg(
        `Google Drive spreadsheet "${data.driveFile?.name}" updated (${data.totalRows ?? 0} total inquiry rows).`
      );
      await fetchDriveStatus(accessToken);
    } catch {
      setErrorMsg('Network error while writing to Google Drive.');
      setConfirmOpen(false);
    } finally {
      setSyncing(false);
    }
  };

  const handleCopyScript = async () => {
    onSoundClick();
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_CODE);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 2500);
    } catch {
      setErrorMsg('Could not copy script automatically.');
    }
  };

  const handleDownloadXlsx = async () => {
    if (!accessToken) {
      setNeedsAuth(true);
      return;
    }
    onSoundClick();
    setDownloadingXlsx(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/drive/export', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) {
        setErrorMsg('Unable to download Excel file right now.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'MJA-Client-Inquiries-Leads.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setErrorMsg('Network error while downloading Excel file.');
    } finally {
      setDownloadingXlsx(false);
    }
  };

  const categories = ['All', ...Array.from(new Set((statusData?.recentInquiries || []).map((i) => i.category)))];
  const filteredInquiries = (statusData?.recentInquiries || []).filter(
    (inq) => selectedCategory === 'All' || inq.category === selectedCategory
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-drive-title"
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto"
    >
      <div className="w-full max-w-3xl rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-4 bg-[var(--bg-canvas)]/50">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="owner-drive-title"
                className="font-display text-base font-bold text-[var(--text-primary)] truncate"
              >
                Owner Google Drive Console
              </h2>
              <p className="text-xs text-[var(--text-muted)] truncate">
                Private lead console for jahanportfolio@gmail.com (hidden from public visitors)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onSoundClick();
              onClose();
            }}
            aria-label="Close owner console"
            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-canvas)] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {needsAuth ? (
            <div className="space-y-4">
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Sign in with <strong className="text-[var(--text-primary)]">jahanportfolio@gmail.com</strong> to create, view, or update{' '}
                <strong className="text-[var(--text-primary)]">MJA — Client Inquiries &amp; Leads</strong> inside your Google Drive.
              </p>
              <GoogleSignInButton
                onClick={handleSignIn}
                disabled={isSigningIn}
                label={isSigningIn ? 'Connecting...' : 'Sign in with Google'}
              />
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/12 border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 text-xs font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{user?.email || statusData?.ownerEmail}</span>
                  </span>
                  {statusData && (
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                        statusData.autoWebhookConfigured
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {statusData.autoWebhookConfigured
                        ? '24/7 Auto-Webhook: Active'
                        : '24/7 Auto-Webhook: Setup Needed Below'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => accessToken && fetchDriveStatus(accessToken)}
                    disabled={loadingStatus}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)]"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${loadingStatus ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>Refresh</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--text-secondary)] hover:text-rose-500"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>

              <div className="rounded-lg border border-blue-500/30 bg-blue-500/8 px-3.5 py-2.5 text-[11px] text-[var(--text-secondary)] leading-relaxed">
                <strong className="text-[var(--text-primary)]">Note on Drive Files:</strong> Any{' '}
                <code>applet_access_history.json</code> inside <em>My Drive &gt; Google AI Studio</em> is created by AI Studio itself—not your portfolio. Clicking{' '}
                <strong>{statusData?.driveFile ? 'Sync Inquiries to Google Sheet' : 'Create Sheet in Google Drive'}</strong> uploads an Excel workbook converted directly into a native{' '}
                <strong>Google Sheet</strong> (<em>MJA — Client Inquiries &amp; Leads</em>) inside your root <strong>My Drive</strong>.
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onSoundClick();
                    setConfirmOpen(true);
                  }}
                  disabled={syncing}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs sm:text-sm font-semibold transition-colors"
                >
                  <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {statusData?.driveFile
                      ? 'Sync Inquiries to Google Sheet'
                      : 'Create Sheet in Google Drive'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadXlsx}
                  disabled={downloadingXlsx}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:border-[var(--accent)] text-xs font-semibold text-[var(--text-primary)] disabled:opacity-60"
                >
                  <Download className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>{downloadingXlsx ? 'Preparing .xlsx...' : 'Download Excel (.xlsx)'}</span>
                </button>

                {statusData?.driveFile && (
                  <a
                    href={statusData.driveFile.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:border-[var(--accent)] text-xs sm:text-sm font-semibold text-[var(--text-primary)]"
                  >
                    <FolderOpen className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>Open Sheet in Drive</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}

                <a
                  href="https://drive.google.com/drive/my-drive"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent)]"
                >
                  <span>My Drive</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>

              {/* Categorized Inquiries List */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40 overflow-hidden">
                <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[var(--text-secondary)]">
                  <span>Recorded Client Messages ({filteredInquiries.length})</span>
                  {categories.length > 1 && (
                    <select
                      aria-label="Filter inquiries by category"
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="px-2.5 py-1 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-normal text-[var(--text-primary)]"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {filteredInquiries.length === 0 ? (
                  <p className="px-4 py-6 text-xs text-[var(--text-muted)] text-center">
                    No client messages recorded on this server instance yet.
                  </p>
                ) : (
                  <div className="max-h-60 overflow-y-auto divide-y divide-[var(--border-subtle)] text-xs">
                    {filteredInquiries.map((inq) => (
                      <div key={inq.id} className="px-4 py-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[var(--text-primary)]">
                            {inq.name} ({inq.email})
                          </span>
                          <span className="font-mono-tabular text-[11px] text-[var(--text-dim)]">
                            {inq.id}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--accent)] font-medium">
                          {inq.category} · {inq.timeline} {inq.phone ? `· ${inq.phone}` : ''}
                        </p>
                        <p className="font-medium text-[var(--text-primary)]">{inq.subject}</p>
                        {inq.message && (
                          <p className="text-[var(--text-secondary)] whitespace-pre-wrap">
                            {inq.message}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Private Admin 1-Click 24/7 Apps Script Bridge Setup */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/45 p-4 space-y-2.5 text-xs text-[var(--text-secondary)]">
            <p className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Automatic 24/7 Client-to-Sheet Delivery (When Visitors Submit Offline/Mobile)</span>
            </p>
            <ol className="list-decimal list-inside space-y-1 leading-relaxed">
              <li>
                Open your Google Sheet (or{' '}
                <a
                  href="https://script.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--accent)] underline font-medium"
                >
                  script.google.com
                </a>
                ) using <strong>jahanportfolio@gmail.com</strong>, click <strong>Extensions → Apps Script</strong>, and paste the script below.
              </li>
              <li>
                Deploy as <strong>Web app</strong> (Execute as: <em>Me</em>, Who has access: <em>Anyone</em>) and copy the <code>/exec</code> URL.
              </li>
              <li>
                Add <code>GOOGLE_SHEETS_WEBHOOK_URL</code> in Vercel Environment Variables and redeploy — every client submission appends automatically to your sheet columns (<em>Name, Email, Service Category, Phone / WhatsApp, Project / Subject, Timeline / Scope, Message</em>).
              </li>
            </ol>
            <button
              type="button"
              onClick={handleCopyScript}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs font-semibold transition-colors"
            >
              {copiedScript ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Apps Script Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Google Apps Script Code</span>
                </>
              )}
            </button>
          </div>

          {errorMsg && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-600 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>
      </div>

      {/* Explicit Confirmation Modal before Drive write */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-drive-sync-title"
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/60"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-2xl space-y-4">
            <h3
              id="confirm-drive-sync-title"
              className="font-display text-base font-bold text-[var(--text-primary)]"
            >
              Confirm Google Drive Update
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {statusData?.driveFile
                ? `Update "${statusData.driveFile.name}" in your Google Drive with all recorded categorized inquiries? Existing sheet entries are preserved.`
                : 'Create a formatted Google Sheet named "MJA — Client Inquiries & Leads" inside your Google Drive?'}
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                disabled={syncing}
                className="px-4 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-xs sm:text-sm font-medium text-[var(--text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeConfirmedDriveSync}
                disabled={syncing}
                className="px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs sm:text-sm font-semibold disabled:opacity-60"
              >
                {syncing ? 'Saving...' : 'Confirm & Save to Drive'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
