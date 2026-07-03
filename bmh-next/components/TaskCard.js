'use client';

import { User, Clock, Flag, CornerDownRight } from 'lucide-react';

const BADGE_STYLES = {
  Pending: 'bg-amber/10 text-amber',
  'In Progress': 'bg-blue/10 text-blue',
  Done: 'bg-green/10 text-green',
  Rejected: 'bg-red/10 text-red',
};

export default function TaskCard({ task, onOpen }) {
  const assignedToName = task.assigned_to_profile?.name || 'Unassigned';
  const dueLabel = task.due_date
    ? new Date(task.due_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    : null;

  function handleKeyDown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpen(task);
    }
  }

  return (
    <div
      onClick={() => onOpen(task)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      className="group flex flex-col gap-2 p-4 bg-panel border border-line rounded-xl cursor-pointer
                 transition-all duration-200 ease-out
                 motion-safe:active:scale-[0.98] motion-safe:active:bg-panelRaised"
    >
      <div className="flex justify-between items-start gap-3">
        <h3 className="text-text font-semibold text-[15px] leading-tight">{task.title}</h3>
        <span
          className={`text-[11px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full shrink-0 ${
            BADGE_STYLES[task.status] || 'bg-line text-textDim'
          }`}
        >
          {task.status}
        </span>
      </div>

      {task.description && (
        <p className="text-textDim text-sm line-clamp-2">{task.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-4 mt-1">
        <div className="flex items-center gap-1.5 text-textDim">
          <User size={14} className="text-brassDim" />
          <span className="text-xs font-medium">{assignedToName}</span>
        </div>
        <div className="flex items-center gap-1.5 text-textDim">
          <Flag size={14} className="text-brassDim" />
          <span className="text-xs font-medium">{task.priority}</span>
        </div>
        {dueLabel && (
          <div className="flex items-center gap-1.5 text-textDim">
            <Clock size={14} className="text-brassDim" />
            <span className="text-xs font-medium">{dueLabel}</span>
          </div>
        )}
      </div>

      {task.doer?.name && (
        <div className="flex items-center gap-1.5 text-brass mt-1">
          <CornerDownRight size={14} />
          <span className="text-xs font-medium">Transferred to {task.doer.name}</span>
        </div>
      )}
    </div>
  );
}
