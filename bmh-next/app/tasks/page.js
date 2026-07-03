'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import TaskCard from '@/components/TaskCard';
import NewTaskModal from '@/components/NewTaskModal';
import TaskDetailModal from '@/components/TaskDetailModal';
import { Plus, ListTodo, CircleCheck } from 'lucide-react';

export default function TasksPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [openTask, setOpenTask] = useState(null);

  const loadTasks = useCallback(async () => {
    const { data, error } = await supabase
      .from('tasks')
      .select(
        '*, assigned_by_profile:profiles!tasks_assigned_by_fkey(name), assigned_to_profile:profiles!tasks_assigned_to_fkey(name)'
      )
      .order('created_at', { ascending: false });

    if (!error) setTasks(data || []);
    else console.error('Error fetching tasks:', error);
  }, []);

  useEffect(() => {
    async function init() {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        router.replace('/login');
        return;
      }

      const authUser = sessionData.session.user;
      const { data: profile } = await supabase
        .from('profiles')
        .select('id, name, role')
        .eq('id', authUser.id)
        .single();

      setCurrentUser(profile);

      const { data: allUsers } = await supabase.from('profiles').select('id, name, role');
      setUsers(allUsers || []);

      await loadTasks();
      setLoading(false);
    }
    init();
  }, [router, loadTasks]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace('/login');
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-textDim text-sm">
        Loading…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col relative">
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @media (prefers-reduced-motion: no-preference) {
          .animate-list-item { animation: slideFadeIn 200ms ease-out both; }
          @keyframes slideFadeIn {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
          }
        }
      `,
        }}
      />

      <header className="sticky top-0 z-10 flex items-center justify-between bg-bg/90 backdrop-blur-md border-b border-line px-5 py-4">
        <div>
          <div className="text-[11px] uppercase tracking-widest text-brass">Delegation</div>
          <div className="text-lg font-bold mt-0.5">{currentUser?.name}</div>
        </div>
        <button
          onClick={handleLogout}
          className="text-textDim border border-line rounded-full px-3.5 py-1.5 text-[13px]"
        >
          Sign out
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-4 pt-4 pb-28 space-y-2.5">
        {tasks.length === 0 ? (
          <div className="text-textDim text-sm text-center py-16 bg-panel border border-line rounded-xl">
            No tasks yet. Tap + to assign the first one.
          </div>
        ) : (
          tasks.map((task, index) => (
            <div
              key={task.id}
              className="animate-list-item"
              style={{ animationDelay: `${index * 35}ms` }}
            >
              <TaskCard task={task} onOpen={setOpenTask} />
            </div>
          ))
        )}
      </main>

      <button
        onClick={() => setShowNew(true)}
        aria-label="Create new task"
        className="fixed bottom-24 right-5 z-20 flex items-center justify-center w-14 h-14
                   bg-gradient-to-br from-brass to-brassDim text-bg rounded-full shadow-lg
                   transition-transform duration-200 ease-out
                   motion-safe:active:scale-[0.92] motion-safe:hover:scale-105"
      >
        <Plus size={28} strokeWidth={2.5} />
      </button>

      <nav className="fixed bottom-0 left-0 right-0 z-10 flex border-t border-line bg-panel py-2.5 pb-[calc(10px+env(safe-area-inset-bottom))]">
        <button className="flex-1 flex flex-col items-center gap-1 text-brass">
          <ListTodo size={20} />
          <span className="text-[11px] font-bold uppercase tracking-wide">Tasks</span>
        </button>
        <button disabled className="flex-1 flex flex-col items-center gap-1 text-textDim opacity-35">
          <CircleCheck size={20} />
          <span className="text-[11px] uppercase tracking-wide">Approvals</span>
        </button>
      </nav>

      {showNew && (
        <NewTaskModal
          currentUser={currentUser}
          users={users}
          onClose={() => setShowNew(false)}
          onCreated={async () => {
            setShowNew(false);
            await loadTasks();
          }}
        />
      )}

      {openTask && (
        <TaskDetailModal
          task={openTask}
          currentUser={currentUser}
          onClose={() => setOpenTask(null)}
          onUpdated={async () => {
            setOpenTask(null);
            await loadTasks();
          }}
        />
      )}
    </div>
  );
}
