'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import FieldSelect from '@/components/FieldSelect';
import { UserPlus } from 'lucide-react';

export default function NewTaskModal({ currentUser, users, onClose, onCreated }) {
  const isOwner = currentUser.role === 'Owner';

  // Owner assigns to the EA (or whoever isn't themselves).
  // EA doesn't assign upward to Owner — she owns the task and optionally
  // hands it straight to a doer, so no people-picker is shown for her.
  const assignableUsers = users.filter((u) => u.id !== currentUser.id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState(
    isOwner ? assignableUsers[0]?.id || '' : currentUser.id
  );
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Doer picking — only relevant when EA creates the task
  const [doers, setDoers] = useState([]);
  const [doerId, setDoerId] = useState('');
  const [addingDoer, setAddingDoer] = useState(false);
  const [newDoerName, setNewDoerName] = useState('');
  const [newDoerPhone, setNewDoerPhone] = useState('');

  useEffect(() => {
    if (isOwner) return;
    async function loadDoers() {
      const { data } = await supabase
        .from('doers')
        .select('id, name')
        .eq('active', true)
        .order('name');
      setDoers(data || []);
    }
    loadDoers();
  }, [isOwner]);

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
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    if (isOwner && !assignedTo) {
      setError('Choose who this is assigned to');
      return;
    }
    setSaving(true);
    setError('');

    const { error: insertError } = await supabase.from('tasks').insert({
      title: title.trim(),
      description: description.trim(),
      assigned_by: currentUser.id,
      assigned_to: isOwner ? assignedTo : currentUser.id,
      priority,
      due_date: dueDate || null,
      doer_id: isOwner ? null : doerId || null,
    });

    setSaving(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    onCreated();
  }

  return (
    <div className="fixed inset-0 z-20 flex items-end bg-black/50" onClick={onClose}>
      <div
        className="w-full bg-panel rounded-t-2xl px-5 pt-3 pb-8 max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-9 h-1 bg-line rounded-full mx-auto mb-4" />
        <h2 className="text-lg font-semibold mb-4">New task</h2>

        <label className="block text-[11px] text-textDim font-semibold mb-1.5 uppercase tracking-wide">
          Title
        </label>
        <input
          placeholder="e.g. Follow up with vendor"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-lg px-3.5 py-3 mb-3 text-[15px]"
        />

        <label className="block text-[11px] text-textDim font-semibold mb-1.5 uppercase tracking-wide">
          Description
        </label>
        <textarea
          placeholder="Optional details"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-lg px-3.5 py-3 mb-3 text-[15px] min-h-[72px]"
        />

        {isOwner ? (
          <FieldSelect label="Assign to" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
            {assignableUsers.length === 0 && <option value="">No one else to assign to</option>}
            {assignableUsers.map((u) => (
              <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
            ))}
          </FieldSelect>
        ) : (
          <>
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
          </>
        )}

        <FieldSelect label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </FieldSelect>

        <label className="block text-[11px] text-textDim font-semibold mb-1.5 uppercase tracking-wide">
          Due date
        </label>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="w-full rounded-lg px-3.5 py-3 mb-3 text-[15px]"
        />

        {error && <p className="text-red text-sm mb-2">{error}</p>}

        <button
          onClick={onClose}
          className="w-full rounded-lg py-3 font-semibold text-textDim bg-panelRaised border border-line mb-2.5"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full rounded-lg py-3 font-semibold bg-gradient-to-br from-brass to-brassDim text-bg disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save task'}
        </button>
      </div>
    </div>
  );
}