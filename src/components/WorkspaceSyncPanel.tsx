import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileSpreadsheet,
  FolderOpen,
  LogOut,
  RefreshCw,
  ShieldCheck,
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

interface InquiryPreviewItem {
  id: string;
  receivedAt: string;
  category: string;
  name: string;
  email: string;
  phone: string;
  timeline: string;
  subject: string;
  synced: boolean;
}

interface WorkspaceStatusPayload {
  ownerEmail: string;
  totalInquiries: number;
  syncedCount: number;
  pendingCount: number;
  spreadsheet: {
    id: string;
    name: string;
    url: string;
  } | null;
  recentInquiries: InquiryPreviewItem[];
}

interface WorkspaceSyncPanelProps {
  onSoundClick: () => void;
  refreshTrigger: number;
  latestInquiryId?: string | null;
}

export function WorkspaceSyncPanel({
  onSoundClick,
  refreshTrigger,
  latestInquiryId,
}: WorkspaceSyncPanelProps) {
  const [panelOpen, setPanelOpen] = useState(false);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() => getWorkspaceAccessToken());
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [statusData, setStatusData] = useState<WorkspaceStatusPayload | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingSingleInquiryId, setPendingSingleInquiryId] = useState<string | null>(null);

  const fetchWorkspaceStatus = useCallback(async (token: string) => {
    setLoadingStatus(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/workspace/status', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json()) as WorkspaceStatusPayload & {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        if (res.status === 401) {
          setNeedsAuth(true);
          setAccessToken(null);
        }
        setErrorMsg(data.error || 'Could not load Google Drive & Sheets status.');
        return;
      }
      setStatusData({
        ownerEmail: data.ownerEmail,
        totalInquiries: data.totalInquiries,
        syncedCount: data.syncedCount,
        pendingCount: data.pendingCount,
        spreadsheet: data.spreadsheet,
        recentInquiries: data.recentInquiries || [],
      });
    } catch {
      setErrorMsg('Network error while checking Google Drive & Sheets.');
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
        void fetchWorkspaceStatus(token);
      },
      (signedInUser) => {
        setUser(signedInUser);
        setAccessToken(null);
        setNeedsAuth(true);
      }
    );
    return unsubscribe;
  }, [fetchWorkspaceStatus]);

  useEffect(() => {
    if (accessToken && !needsAuth) {
      void fetchWorkspaceStatus(accessToken);
    }
  }, [refreshTrigger, accessToken, needsAuth, fetchWorkspaceStatus]);

  // If the owner is already signed in and just submitted a test Let's Talk inquiry, prompt confirmation cleanly
  useEffect(() => {
    if (latestInquiryId && accessToken && !needsAuth) {
      setPendingSingleInquiryId(latestInquiryId);
      setPanelOpen(true);
      setConfirmOpen(true);
    }
  }, [latestInquiryId, accessToken, needsAuth]);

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
        await fetchWorkspaceStatus(result.accessToken);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.'
      );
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

  const executeConfirmedSync = async () => {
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
      const res = await fetch('/api/workspace/sync-sheet', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(
          pendingSingleInquiryId ? { inquiryId: pendingSingleInquiryId } : {}
        ),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        appendedCount?: number;
        totalInquiries?: number;
        syncedCount?: number;
        pendingCount?: number;
        spreadsheet?: { id: string; name: string; url: string };
      };

      if (!res.ok || !data.ok) {
        if (res.status === 401) {
          setNeedsAuth(true);
          setAccessToken(null);
        }
        setErrorMsg(data.error || 'Failed to save inquiries into Google Sheets.');
        setConfirmOpen(false);
        return;
      }

      setConfirmOpen(false);
      setPendingSingleInquiryId(null);
      setSuccessMsg(
        data.appendedCount && data.appendedCount > 0
          ? `Added ${data.appendedCount} categorized inquiry row(s) to "${data.spreadsheet?.name}" in your Google Drive.`
          : `Google Sheet "${data.spreadsheet?.name}" is formatted and completely up to date.`
      );
      await fetchWorkspaceStatus(accessToken);
    } catch {
      setErrorMsg('Network error while writing to Google Sheets.');
      setConfirmOpen(false);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="mt-10 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden shadow-xs">
      {/* Compact Toggle Header */}
      <button
        type="button"
        onClick={() => {
          onSoundClick();
          setPanelOpen((prev) => !prev);
        }}
        aria-expanded={panelOpen}
        className="w-full px-5 sm:px-7 py-4 flex items-center justify-between gap-4 text-left hover:bg-[var(--bg-canvas)]/60 transition-colors"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-display font-bold text-[var(--text-primary)] truncate">
              Google Drive &amp; Google Sheets Lead Sync
            </p>
            <p className="text-xs text-[var(--text-muted)] truncate">
              {needsAuth
                ? 'Owner sign-in (jahanportfolio@gmail.com) to organize client inquiries in a formatted Drive spreadsheet'
                : `Connected as ${user?.email || statusData?.ownerEmail || 'jahanportfolio@gmail.com'} · ${statusData?.pendingCount ?? 0} pending to sync`}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] shrink-0">
          <span className="hidden sm:inline">{panelOpen ? 'Hide' : 'Manage'}</span>
          {panelOpen ? (
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
        </span>
      </button>

      {/* Expandable Workspace Body */}
      {panelOpen && (
        <div className="px-5 sm:px-7 pb-6 pt-4 border-t border-[var(--border-subtle)] space-y-5 bg-[var(--bg-canvas)]/35">
          {needsAuth ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 max-w-[60ch]">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  Connect Google Drive &amp; Google Sheets
                </p>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  Sign in with <strong className="text-[var(--text-primary)]">jahanportfolio@gmail.com</strong> to create or update the formatted{' '}
                  <span className="font-medium text-[var(--text-primary)]">
                    MJA — Client Inquiries &amp; Leads
                  </span>{' '}
                  spreadsheet on your Google Drive with header banner, category breakdown tab, and structured client table.
                </p>
              </div>
              <div className="shrink-0">
                <GoogleSignInButton
                  onClick={handleSignIn}
                  disabled={isSigningIn}
                  label={isSigningIn ? 'Connecting...' : 'Sign in with Google'}
                />
              </div>
            </div>
          ) : (
            <>
              {/* Connected Header Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs sm:text-sm">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/12 border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{user?.email || statusData?.ownerEmail}</span>
                  </span>
                  {loadingStatus && (
                    <span className="text-xs text-[var(--text-muted)]">Refreshing...</span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => accessToken && fetchWorkspaceStatus(accessToken)}
                    disabled={loadingStatus}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] transition-colors min-h-[38px]"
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
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:border-rose-500/60 hover:text-rose-500 transition-colors min-h-[38px]"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>

              {/* Metrics + Actions */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-6 grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Recorded
                    </p>
                    <p className="mt-0.5 font-display text-xl font-bold text-[var(--text-primary)]">
                      {statusData?.totalInquiries ?? 0}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      In Sheet
                    </p>
                    <p className="mt-0.5 font-display text-xl font-bold text-emerald-600 dark:text-emerald-400">
                      {statusData?.syncedCount ?? 0}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5">
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                      Pending
                    </p>
                    <p className="mt-0.5 font-display text-xl font-bold text-[var(--accent)]">
                      {statusData?.pendingCount ?? 0}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-6 flex flex-wrap items-center md:justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onSoundClick();
                      setPendingSingleInquiryId(null);
                      setConfirmOpen(true);
                    }}
                    disabled={syncing}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs sm:text-sm font-semibold transition-colors min-h-[42px] shadow-xs"
                  >
                    <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {statusData?.spreadsheet
                        ? statusData.pendingCount > 0
                          ? `Sync ${statusData.pendingCount} New to Google Sheet`
                          : 'Verify & Update Google Sheet'
                        : 'Create Formatted Google Sheet in Drive'}
                    </span>
                  </button>

                  {statusData?.spreadsheet && (
                    <a
                      href={statusData.spreadsheet.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={onSoundClick}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-xs sm:text-sm font-semibold text-[var(--text-primary)] transition-colors min-h-[42px]"
                    >
                      <FolderOpen className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                      <span>Open in Google Drive</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[var(--text-dim)]" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>

              {/* Categorized Preview Table */}
              {statusData && statusData.recentInquiries.length > 0 && (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
                    <span>Recent Categorized Inquiries</span>
                    <span className="text-[11px] font-normal text-[var(--text-muted)]">
                      Synced directly into All Inquiries &amp; Category Summary tabs
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-[var(--bg-canvas)] text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
                          <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">Client</th>
                          <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">Category</th>
                          <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">Subject</th>
                          <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">Timeline</th>
                          <th className="py-2.5 px-3.5 font-semibold whitespace-nowrap">Sheet Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {statusData.recentInquiries.map((inq) => (
                          <tr key={inq.id} className="hover:bg-[var(--bg-canvas)]/50">
                            <td className="py-2.5 px-3.5 font-medium text-[var(--text-primary)] whitespace-nowrap">
                              {inq.name}
                              <span className="block text-[11px] font-normal text-[var(--text-muted)]">
                                {inq.email}
                              </span>
                            </td>
                            <td className="py-2.5 px-3.5 whitespace-nowrap">
                              <span className="inline-flex px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                                {inq.category}
                              </span>
                            </td>
                            <td className="py-2.5 px-3.5 text-[var(--text-secondary)] max-w-[240px] truncate">
                              {inq.subject}
                            </td>
                            <td className="py-2.5 px-3.5 text-[var(--text-muted)] whitespace-nowrap">
                              {inq.timeline}
                            </td>
                            <td className="py-2.5 px-3.5 whitespace-nowrap">
                              {inq.synced ? (
                                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  In Google Sheet
                                </span>
                              ) : (
                                <span className="text-amber-600 dark:text-amber-400 font-medium">
                                  Pending Sync
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {errorMsg && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-600 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-700 dark:text-emerald-300 flex items-center justify-between gap-3 flex-wrap">
              <span>{successMsg}</span>
              {statusData?.spreadsheet && (
                <a
                  href={statusData.spreadsheet.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold underline"
                >
                  <span>Open Sheet</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      )}

      {/* Explicit Confirmation Modal Before Creating/Updating Google Drive & Sheets */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sync-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
                </div>
                <div>
                  <h3
                    id="sync-confirm-title"
                    className="font-display text-base font-bold text-[var(--text-primary)]"
                  >
                    Save to Google Drive &amp; Sheets?
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {user?.email || statusData?.ownerEmail || 'jahanportfolio@gmail.com'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  setPendingSingleInquiryId(null);
                }}
                aria-label="Close confirmation"
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {pendingSingleInquiryId
                ? `This will append inquiry ${pendingSingleInquiryId} into your formatted spreadsheet "MJA — Client Inquiries & Leads" (All Inquiries table & Category Summary tab) on Google Drive.`
                : statusData?.spreadsheet
                  ? `This will append ${statusData.pendingCount} pending categorized inquiry row(s) into "MJA — Client Inquiries & Leads" on your Google Drive.`
                  : `This will create a new formatted Google Sheet named "MJA — Client Inquiries & Leads" in your Google Drive with header banner, category summary tab, and ${statusData?.totalInquiries ?? 0} categorized inquiry row(s).`}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  setPendingSingleInquiryId(null);
                }}
                disabled={syncing}
                className="px-4 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] text-xs sm:text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] min-h-[40px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeConfirmedSync}
                disabled={syncing}
                className="px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs sm:text-sm font-semibold disabled:opacity-60 min-h-[40px]"
              >
                {syncing ? 'Saving to Drive...' : 'Confirm & Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
