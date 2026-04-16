import { useState, useMemo } from 'react';
import type { Task, TaskFilter } from './types/task';
import { useTasks } from './hooks/useTasks';
import type { CreateTaskInput } from './hooks/useTasks';
import { useNotifications } from './hooks/useNotifications';
import { TaskCard } from './components/TaskCard';
import { TaskForm } from './components/TaskForm';
import { TaskFilters } from './components/TaskFilters';
import { StatsPanel } from './components/StatsPanel';

const DEFAULT_FILTER: TaskFilter = {
  search: '',
  status: 'all',
  priority: 'all',
  category: 'all',
  project: 'all',
};

export default function App() {
  const { tasks, addTask, updateTask, deleteTask, toggleStatus } = useTasks();
  useNotifications(tasks);

  const [filter, setFilter] = useState<TaskFilter>(DEFAULT_FILTER);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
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

  function openCreate() {
    setEditingTask(null);
    setModalOpen(true);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">✅</span>
            <h1 className="text-lg font-bold text-gray-800">タスク管理</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowStats(s => !s)}
              className={`text-sm px-3 py-1.5 rounded-lg border transition-colors ${showStats ? 'bg-blue-50 border-blue-300 text-blue-700' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}
            >
              統計
            </button>
            <button
              onClick={openCreate}
              className="bg-blue-600 text-white text-sm px-4 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
            >
              + タスク追加
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Left: filters + task list */}
          <div className="flex-1 min-w-0 space-y-4">
            <TaskFilters filter={filter} onChange={setFilter} categories={categories} />

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">{filtered.length} 件</span>
            </div>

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

          {/* Right: stats panel */}
          {showStats && (
            <div className="w-64 flex-shrink-0">
              <StatsPanel tasks={tasks} />
            </div>
          )}
        </div>
      </main>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-base font-semibold text-gray-800 mb-4">
              {editingTask ? 'タスクを編集' : '新しいタスク'}
            </h2>
            <TaskForm
              task={editingTask ?? undefined}
              onSubmit={handleSubmit}
              onCancel={() => { setModalOpen(false); setEditingTask(null); }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
