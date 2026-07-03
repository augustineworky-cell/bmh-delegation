'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import FieldSelect from '@/components/FieldSelect';
import { UserPlus } from 'lucide-react';

const STATUSES = ['Pending', 'In Progress', 'Done', 'Rejected'];

export default function TaskDetailModal({ task, currentUser, onClose, onUpdated }) {
  const [status, setStatus] = useState(task.status);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [doers, setDoers] = useState([]);
  const [doerId, setDoerId] = useState(task.doer_id || '');
  const [addingDoer, setAddingDoer] = useState(false);
  const [newDoerName, setNewDoerName] = useState('');
  const [newDoerPhone, setNewDoerPhone] = useState('');

  useEffect(() => {
    async function loadDoers() {
      const { data } = await supabase
        .from('doers')
        .select('id, name')
        .eq('active', true)
        .order('name');
      setDoers(data || []);
    }
    loadDoers();
  }, []);

  async function handleAddDoer() {
    if (!newDoerName.trim()) return;

    const { data, error: insertError } = await supabase
      .from('doers')
      .insert({
        name: newDoerName.trim(),
        phone: newDoerPhone.trim() || null,
        added_by: currentUser.id,
      })
      .select()
      .single();

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setDoers((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
    setDoerId(data.id);
    setNewDoerName('');
    setNewDoerPhone('');
    setAddingDoer(false);
  }

  async function handleSave() {
    setSaving(true);
    setError('');

    const newComments = comment.trim()
      ? [
          ...(task.comments || []),
          { at: new Date().toISOString(), by: currentUser.name, text: comment.trim() },
        ]
      : task.comments;

    const { error: updateError } = await supabase
      .from('tasks')
      .update({ status, comments: newComments, doer_id: doerId || null })
      .eq('id', task.id);

    setSaving(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    onUpdated();
  }

  return (
    <div className="fixed inset-0 z-20 flex items-end bg-black/50" onClick={onClose}>
      <div
        className="w-full bg-panel rounded-t-2xl px-5 pt-3 pb-8 max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-9 h-1 bg-line rounded-full mx-auto mb-4" />
        <h2 className="text-lg font-semibold mb-1">{task.title}</h2>
        <p className="text-textDim text-[13px] font-mono mb-4">
          Assigned by {task.assigned_by_profile?.name} to {task.assigned_to_profile?.name}
        </p>

        {task.description && (
          <p className="text-[14px] text-text mb-4">{task.description}</p>
        )}

        <label className="block text-[11px] text-textDim font-semibold mb-1.5 uppercase tracking-wide">
          Status
        </label>
        <div className="flex gap-2 flex-wrap mb-4">
          {STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`flex-1 min-w-[80px] rounded-lg py-2.5 text-[13px] font-semibold border ${
                status === s ? 'border-brass text-brass' : 'border-line text-textDim bg-bg'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <FieldSelect
          label="Transfer to a doer (optional)"
          value={doerId}
          onChange={(e) => setDoerId(e.target.value)}
        >
          <option value="">Not transferred — I'll do it</option>
          {doers.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </FieldSelect>

        {!addingDoer ? (
          <button
            onClick={() => setAddingDoer(true)}
            className="flex items-center gap-1.5 text-brass text-[13px] font-semibold mb-4"
          >
            <UserPlus size={15} /> Add a new doer
          </button>
        ) : (
          <div className="bg-bg border border-line rounded-lg p-3 mb-4">
            <input
              placeholder="Doer's name"
              value={newDoerName}
              onChange={(e) => setNewDoerName(e.target.value)}
              className="w-full rounded-lg px-3.5 py-2.5 mb-2 text-[14px]"
            />
            <input
              placeholder="Phone (optional)"
              value={newDoerPhone}
              onChange={(e) => setNewDoerPhone(e.target.value)}
              className="w-full rounded-lg px-3.5 py-2.5 mb-2 text-[14px]"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setAddingDoer(false)}
                className="flex-1 rounded-lg py-2 text-[13px] font-semibold text-textDim bg-panelRaised border border-line"
              >
                Cancel
              </button>
              <button
                onClick={handleAddDoer}
                className="flex-1 rounded-lg py-2 text-[13px] font-semibold bg-brass text-bg"
              >
                Add
              </button>
            </div>
          </div>
        )}

        <textarea
          placeholder="Add a comment (optional)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full rounded-lg px-3.5 py-3 mb-3 text-[15px] min-h-[64px]"
        />

        {task.comments && task.comments.length > 0 && (
          <div className="text-[13px] text-textDim border-t border-line mt-1 mb-4 pt-3">
            {task.comments.map((c, i) => (
              <div key={i} className="mb-2">
                <span className="text-text font-semibold">{c.by}: </span>
                {c.text}
              </div>
            ))}
          </div>
        )}

        {error && <p className="text-red text-sm mb-2">{error}</p>}

        <button
          onClick={onClose}
          className="w-full rounded-lg py-3 font-semibold text-textDim bg-panelRaised border border-line mb-2.5"
        >
          Close
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full rounded-lg py-3 font-semibold bg-gradient-to-br from-brass to-brassDim text-bg disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </div>
  );
}
