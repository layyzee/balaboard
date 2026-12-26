import React, { useState } from 'react';
import { X, CheckSquare, Plus, Trash2, Copy, Check, ThumbsUp, Sparkles, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function ActionItemsDrawer({
  isOpen,
  onClose,
  stickyNotes,
  actionItems,
  onAddActionItem,
  onToggleActionItem,
  onDeleteActionItem,
  onConvertNoteToAction,
  onOpenJiraModal,
  onStartNextSprint
}) {
  const VOTE_BUDGET = 5;
  const [newTitle, setNewTitle] = useState('');
  const [newAssignee, setNewAssignee] = useState('');
  const [copied, setCopied] = useState(false);
  const [snapshotSaved, setSnapshotSaved] = useState(false);
  const [apexSyncState, setApexSyncState] = useState(null); // { ok: bool, msg: string }
  const [votesUsed, setVotesUsed] = useState(() => Number(localStorage.getItem('balaboard_votes_used') || '0'));
  const [snapshots, setSnapshots] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('balaboard_snapshots') || '[]');
    } catch {
      return [];
    }
  });

  React.useEffect(() => {
    const syncVotes = () => setVotesUsed(Number(localStorage.getItem('balaboard_votes_used') || '0'));
    window.addEventListener('balaboard:votes-changed', syncVotes);
    return () => window.removeEventListener('balaboard:votes-changed', syncVotes);
  }, []);

  if (!isOpen) return null;

  // Sort notes by highest votes first
  const topVotedNotes = [...stickyNotes]
    .filter(n => n.text && n.text.trim().length > 0)
    .sort((a, b) => (b.votes || 0) - (a.votes || 0))
    .slice(0, 8);

  const handleCreateNew = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddActionItem({
      id: crypto.randomUUID(),
      title: newTitle.trim(),
      assignee: newAssignee.trim() || 'Unassigned',
      completed: false,
      createdAt: Date.now()
    });
    setNewTitle('');
    setNewAssignee('');
  };

  const handleToggle = (id) => {
    onToggleActionItem(id);
    // Check if all are completed
    const updated = actionItems.map(item => item.id === id ? { ...item, completed: !item.completed } : item);
    if (updated.length > 0 && updated.every(item => item.completed)) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });
    }
  };

  const handleCopyMarkdown = () => {
    let md = `# 🎯 Sprint Retrospective Action Items\n\n`;
    md += `**Date:** ${new Date().toLocaleDateString()}\n\n`;
    md += `## 📋 Action Plan:\n`;
    actionItems.forEach(item => {
      md += `- [${item.completed ? 'x' : ' '}] **${item.title}** (Assignee: @${item.assignee})\n`;
    });

    if (topVotedNotes.length > 0) {
      md += `\n## ⭐️ Top-Voted Themes from Retrospective:\n`;
      topVotedNotes.slice(0, 5).forEach((n, i) => {
        md += `${i+1}. "${n.text}" (${n.votes || 0} votes)\n`;
      });
    }

    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportJiraCsv = () => {
    const esc = (v = '') => `"${String(v).replace(/"/g, '""')}"`;
    const rows = [
      ['Summary', 'Issue Type', 'Priority', 'Assignee', 'Status', 'Labels'],
      ...actionItems.map(item => [
        item.title,
        'Task',
        'Medium',
        item.assignee || 'Unassigned',
        item.completed ? 'Done' : 'To Do',
        'sprint-retro'
      ])
    ];
    const csv = rows.map(r => r.map(esc).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `balaboard-jira-actions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveSnapshot = () => {
    const snap = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
      noteCount: stickyNotes.filter(n => n.text && n.text.trim()).length,
      openActions: actionItems.filter(a => !a.completed).length,
      doneActions: actionItems.filter(a => a.completed).length,
      topTheme: topVotedNotes[0]?.text || 'No notes yet'
    };
    const next = [snap, ...snapshots].slice(0, 6);
    setSnapshots(next);
    localStorage.setItem('balaboard_snapshots', JSON.stringify(next));
    setSnapshotSaved(true);
    setTimeout(() => setSnapshotSaved(false), 1800);
  };

  const totalVotes = stickyNotes.reduce((sum, n) => sum + (n.votes || 0), 0);

  const votesLeft = Math.max(0, VOTE_BUDGET - votesUsed);

  const handleSendToApexAgile = async () => {
    const open = actionItems.filter(a => !a.completed);
    if (open.length === 0) {
      setApexSyncState({ ok: false, msg: 'No open action items to send.' });
      return;
    }
    setApexSyncState({ ok: true, msg: 'Sending to Apex Agile…' });
    const endpoints = [
      'http://127.0.0.1:3004/api/issues',
      'https://apex-agile.vercel.app/api/issues'
    ];
    let sent = 0;
    for (const item of open) {
      const payload = {
        project_id: 'proj-bfsi',
        title: item.title,
        description: `Created from Cadence retrospective action item (Owner: ${item.assignee || 'Unassigned'}).`,
        issue_type: 'task',
        priority: 'medium',
        story_points: 2
      };
      for (const url of endpoints) {
        try {
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          if (res.ok) { sent++; break; }
        } catch {
          // Try next endpoint
        }
      }
    }
    if (sent > 0) {
      setApexSyncState({ ok: true, msg: `Sent ${sent} action item${sent === 1 ? '' : 's'} to Apex Agile` });
    } else {
      setApexSyncState({ ok: false, msg: 'Could not reach Apex Agile (use Export Jira CSV or start :3004).' });
    }
  };

  const handleStartNextSprint = () => {
    if (!window.confirm('Start Next Sprint? This will save a snapshot, archive completed actions, carry open actions forward, reset your dot-vote budget (5/5), and clear the sticky notes.')) {
      return;
    }
    handleSaveSnapshot();
    localStorage.setItem('balaboard_votes_used', '0');
    window.dispatchEvent(new Event('balaboard:votes-changed'));
    onStartNextSprint?.();
  };

  return (
    <aside className="fixed inset-y-0 right-0 z-50 w-full sm:w-96 bg-white border-l border-slate-200/80 shadow-sm flex flex-col animate-slide-left">
      {/* Drawer Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-[#177354]/10 text-[#177354]">
            <CheckSquare size={18} />
          </div>
          <div>
            <h2 className="font-bold text-sm text-slate-800">Action Items & Voting</h2>
            <p className="text-[11px] text-slate-500">Track retro commitments for next sprint</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
          title="Close Action Drawer"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Top-Voted Notes Section */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-700 tracking-normal flex items-center gap-1">
              <ThumbsUp size={12} className="text-amber-500" /> Top-Voted Sticky Notes
            </span>
            <span className="text-[10px] text-slate-400">Click to convert to action</span>
          </div>

          {topVotedNotes.length === 0 ? (
            <div className="p-3 rounded-xl bg-[#F4F7FA] border border-slate-100 text-xs text-slate-400 text-center">
              No voted notes yet. Upvote sticky notes on canvas!
            </div>
          ) : (
            <div className="space-y-1.5">
              {topVotedNotes.map(n => (
                <div
                  key={n.id}
                  className="flex items-center justify-between p-2 rounded-xl border border-slate-200/70 hover:border-indigo-300 bg-white hover:bg-[#177354]/10/30 transition-colors text-xs group"
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0 pr-2">
                    <span className="bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded text-[10px] shrink-0">
                      +{n.votes || 0}
                    </span>
                    <span className="truncate text-slate-700 font-medium">{n.text}</span>
                  </div>
                  <button
                    onClick={() => onConvertNoteToAction(n)}
                    className="p-1 rounded bg-slate-100 group-hover:bg-[#177354] group-hover:text-white text-slate-500 transition-colors shrink-0"
                    title="Turn note into Action Item"
                  >
                    <ArrowRight size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Items List */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-700 tracking-normal flex items-center gap-1">
              <CheckSquare size={12} className="text-indigo-500" /> Committed Action Plan
            </span>
            <span className="text-[11px] font-bold text-[#177354]">
              {actionItems.filter(i => i.completed).length} / {actionItems.length} Done
            </span>
          </div>

          {/* Add Action Item Input */}
          <form onSubmit={handleCreateNew} className="space-y-2 mb-3">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="What will the team do next sprint?"
              className="w-full px-3 py-2 bg-[#F4F7FA] border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#177354]"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={newAssignee}
                onChange={(e) => setNewAssignee(e.target.value)}
                placeholder="Assignee (e.g. Bala, Team)"
                className="flex-1 px-3 py-1.5 bg-[#F4F7FA] border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#177354]"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-xl bg-[#177354] hover:bg-[#486596] text-white text-xs font-semibold shadow-sm transition-colors"
              >
                + Add
              </button>
            </div>
          </form>

          {/* Action Items Checklist */}
          {actionItems.length === 0 ? (
            <div className="p-4 rounded-xl border border-dashed border-slate-200 text-xs text-slate-400 text-center">
              No action items committed yet. Convert high-voted notes above or type an action item.
            </div>
          ) : (
            <div className="space-y-2">
              {actionItems.map(item => (
                <div
                  key={item.id}
                  className={`flex items-start justify-between p-2.5 rounded-xl border transition-colors text-xs ${
                    item.completed
                      ? 'bg-emerald-50/50 border-emerald-200 text-slate-400'
                      : 'bg-white border-slate-200/80 text-slate-800 shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-2 flex-1 min-w-0 pr-2">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => handleToggle(item.id)}
                      className="mt-0.5 rounded text-[#177354] focus:ring-[#177354] cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <p className={`font-medium break-words leading-snug ${item.completed ? 'line-through text-slate-400' : ''}`}>
                        {item.title}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                        <span className="text-[10px] text-[#177354] font-semibold">
                          @{item.assignee}
                        </span>
                        {item.jiraIssue ? (
                          <a
                            href={item.jiraIssue.url || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors shrink-0"
                            title={`Jira Issue: ${item.jiraIssue.key} - ${item.jiraIssue.summary || ''}`}
                          >
                            <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
                              <path d="M11.53 2c0 2.4 1.97 4.35 4.35 4.35h1.78v1.74c0 2.4 1.97 4.35 4.35 4.35V2h-10.48zm-5.76 5.82c0 2.4 1.97 4.35 4.35 4.35h1.78v1.74c0 2.4 1.97 4.35 4.35 4.35V7.82H5.77zm-5.77 5.82c0 2.4 1.97 4.35 4.35 4.35h1.78v1.74c0 2.4 1.97 4.35 4.35 4.35v-10.44H0z"/>
                            </svg>
                            <span>{item.jiraIssue.key}</span>
                            <span className="text-[7px] opacity-80">↗</span>
                          </a>
                        ) : (
                          onOpenJiraModal && (
                            <button
                              onClick={() => onOpenJiraModal({ type: 'action', item })}
                              className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 transition-colors"
                              title="Push this action item directly to Jira"
                            >
                              <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
                                <path d="M11.53 2c0 2.4 1.97 4.35 4.35 4.35h1.78v1.74c0 2.4 1.97 4.35 4.35 4.35V2h-10.48zm-5.76 5.82c0 2.4 1.97 4.35 4.35 4.35h1.78v1.74c0 2.4 1.97 4.35 4.35 4.35V7.82H5.77zm-5.77 5.82c0 2.4 1.97 4.35 4.35 4.35h1.78v1.74c0 2.4 1.97 4.35 4.35 4.35v-10.44H0z"/>
                              </svg>
                              <span>+ Jira</span>
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onDeleteActionItem(item.id)}
                    className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Drawer Footer */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/80 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-slate-500 pb-1">
          <span className="font-mono tabular-nums">{votesLeft}/{VOTE_BUDGET} votes left · {totalVotes} total</span>
          <div className="flex items-center gap-3">
            <button
              onClick={handleSaveSnapshot}
              className="text-[#177354] hover:underline font-medium"
            >
              {snapshotSaved ? 'Saved' : 'Save snapshot'}
            </button>
            {onStartNextSprint && (
              <button
                onClick={handleStartNextSprint}
                className="text-slate-700 hover:text-[#151B26] hover:underline font-medium"
                title="Archive completed actions, carry open actions forward, and clear the board"
              >
                Next sprint →
              </button>
            )}
          </div>
        </div>
        {snapshots.length > 0 && (
          <div className="text-[11px] text-slate-500 bg-white border border-slate-200/80 rounded-lg p-2 space-y-1 max-h-24 overflow-y-auto">
            <div className="font-medium text-[#151B26]">Past snapshots ({snapshots.length})</div>
            {snapshots.slice(0, 3).map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-2 truncate">
                <span className="font-mono text-[10px] text-slate-400 shrink-0">{s.date}</span>
                <span className="truncate">{s.topTheme}</span>
              </div>
            ))}
          </div>
        )}
        <button
          onClick={handleCopyMarkdown}
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#0F0F18] hover:bg-slate-800 text-white text-xs font-semibold shadow-sm transition-colors"
        >
          {copied ? (
            <>
              <Check size={14} className="text-emerald-400" />
              <span>Copied for Jira / Confluence</span>
            </>
          ) : (
            <>
              <Copy size={14} />
              <span>Copy Action Items (Markdown)</span>
            </>
          )}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleExportJiraCsv}
            disabled={actionItems.length === 0}
            className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed text-[#151B26] border border-slate-200/90 text-[11px] font-medium transition-colors"
          >
            <span>Jira CSV</span>
          </button>
          <button
            onClick={handleSendToApexAgile}
            disabled={actionItems.filter(a => !a.completed).length === 0}
            className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#177354] hover:bg-[#486596] disabled:opacity-40 disabled:cursor-not-allowed text-white text-[11px] font-semibold transition-colors"
          >
            <span>Send to Apex ↗</span>
          </button>
        </div>
        {apexSyncState && (
          <div className={`text-[11px] px-2.5 py-1.5 rounded-lg border flex items-center justify-between gap-2 ${
            apexSyncState.ok
              ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
              : 'bg-amber-50 text-amber-900 border-amber-200'
          }`}>
            <span>{apexSyncState.msg}</span>
            <a
              href="https://apex-agile.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-medium shrink-0"
            >
              Open Apex
            </a>
          </div>
        )}
      </div>
    </aside>
  );
}
