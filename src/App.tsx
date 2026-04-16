import { useState, useMemo } from 'react';
import type { Task, TaskFilter, Status } from './types/task';
import { useTasks } from './hooks/useTasks';
import type { CreateTaskInput } from './hooks/useTasks';
import { useNotifications } from './hooks/useNotifications';
import { TaskCard } from './components/TaskCard';
import { TaskForm } from './components/TaskForm';
import { TaskFilters } from './components/TaskFilters';
import { StatsPanel } from './components/StatsPanel';
import { TeamView } from './components/TeamView';
import { KanbanView } from './components/KanbanView';

const DEFAULT_FILTER: TaskFilter = {
  search: '',
  status: 'all',
  priority: 'all',
  category: 'all',
  project: 'all',
};

type Tab = 'kanban' | 'team' | 'list';

export default function App() {
  const { tasks, addTask, updateTask, deleteTask, toggleStatus, syncFromFile, syncing } = useTasks();
  useNotifications(tasks);

  const [tab, setTab] = useState<Tab>('kanban');
  const [filter, setFilter] = useState<TaskFilter>(DEFAULT_FILTER);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<Status>('todo');
  const [showStats, setShowStats] = useState(false);

  const categories = useMemo(() => [...new Set(tasks.map(t => t.category))], [tasks]);

  const filtered = useMemo(() => {
    return tasks.filter(t => {
      if (filter.search && !t.title.toLowerCase().includes(filter.search.toLowerCase()) &&
          !t.description.toLowerCase().includes(filter.search.toLowerCase())) return false;
      if (filter.status !== 'all' && t.status !== filter.status) return false;
      if (filter.priority !== 'all' && t.priority !== filter.priority) return false;
      if (filter.category !== 'all' && t.category !== filter.category) return false;
      if (filter.project !== 'all' && t.project !== filter.project) return false;
      return true;
    });
  }, [tasks, filter]);

  function handleSubmit(input: CreateTaskInput) {
    if (editingTask) {
      updateTask(editingTask.id, input);
    } else {
      addTask(input);
    }
    setModalOpen(false);
    setEditingTask(null);
  }

  function handleEdit(task: Task) {
    setEditingTask(task);
    setModalOpen(true);
  }

  function handleDelete(id: string) {
    if (window.confirm('このタスクを削除しますか？')) {
      deleteTask(id);
    }
  }

  function openCreate(status: Status = 'todo') {
    setEditingTask(null);
    setDefaultStatus(status);
    setModalOpen(true);
  }

  const TABS: Array<{ id: Tab; label: string }> = [
    { id: 'kanban', label: 'カンバン' },
    { id: 'team', label: 'チームビュー' },
    { id: 'list', label: 'リスト' },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xl">✅</span>
              <h1 className="text-base font-bold text-gray-800">タスク管理</h1>
            </div>
            {/* Tabs */}
            <nav className="flex gap-1">
              {TABS.map(t => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`text-sm px-3 py-1.5 rounded-lg transition-colors font-medium ${
                    tab === t.id
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => syncFromFile()}
              disabled={syncing}
              title="Claude Codeで追加されたタスクを同期"
              className="text-sm px-3 py-1.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 flex items-center gap-1.5 transition-colors"
            >
              <svg className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              同期
            </button>
            {tab === 'list' && (
              <button
                onClick={() => setShowStats(s => !s)}
                className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${showStats ? 'bg-blue-50 border-blue-300 text-blue-700' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}
              >
                統計
              </button>
            )}
            <button
              onClick={() => openCreate()}
              className="bg-blue-600 text-white text-sm px-4 py-1.5 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              タスク追加
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-[1400px] mx-auto px-4 py-5">
        {tab === 'kanban' && (
          <KanbanView
            tasks={tasks}
            onUpdateTask={updateTask}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onAddTask={openCreate}
          />
        )}

        {tab === 'team' && (
          <TeamView tasks={tasks} />
        )}

        {tab === 'list' && (
          <div className="flex gap-6">
            <div className="flex-1 min-w-0 space-y-4">
              <TaskFilters filter={filter} onChange={setFilter} categories={categories} />
              <div className="text-sm text-gray-500">{filtered.length} 件</div>
              {filtered.length === 0 ? (
                <div className="text-center py-16 text-gray-400">
                  <div className="text-5xl mb-3">📭</div>
                  <p className="text-sm">タスクがありません</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filtered.map(task => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                      onToggleStatus={toggleStatus}
                    />
                  ))}
                </div>
              )}
            </div>
            {showStats && (
              <div className="w-64 flex-shrink-0">
                <StatsPanel tasks={tasks} />
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
          onClick={e => { if (e.target === e.currentTarget) { setModalOpen(false); setEditingTask(null); }}}
        >
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-base font-semibold text-gray-800 mb-4">
              {editingTask ? 'タスクを編集' : '新しいタスク'}
            </h2>
            <TaskForm
              task={editingTask ?? undefined}
              defaultStatus={defaultStatus}
              onSubmit={handleSubmit}
              onCancel={() => { setModalOpen(false); setEditingTask(null); }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
