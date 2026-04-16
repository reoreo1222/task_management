import { useState } from 'react';
import type { Task, Status } from '../types/task';

interface KanbanViewProps {
  tasks: Task[];
  onUpdateTask: (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onAddTask: (defaultStatus: Status) => void;
}

const COLUMNS: Array<{
  status: Status;
  label: string;
  color: string;
  bg: string;
  textColor: string;
  addHover: string;
}> = [
  { status: 'todo', label: '未着手', color: '#3B82F6', bg: 'bg-blue-500', textColor: 'text-blue-600', addHover: 'hover:bg-blue-50 text-blue-500' },
  { status: 'in_progress', label: '進行中', color: '#F97316', bg: 'bg-orange-400', textColor: 'text-orange-500', addHover: 'hover:bg-orange-50 text-orange-500' },
  { status: 'done', label: '完了', color: '#10B981', bg: 'bg-emerald-500', textColor: 'text-emerald-600', addHover: 'hover:bg-emerald-50 text-emerald-500' },
];

const PRIORITY_BORDER: Record<string, string> = {
  high: 'border-l-[3px] border-l-red-400',
  medium: 'border-l-[3px] border-l-yellow-400',
  low: 'border-l-[3px] border-l-gray-300',
};

const PRIORITY_LABEL: Record<string, string> = { high: '高', medium: '中', low: '低' };
const PRIORITY_TAG: Record<string, string> = {
  high: 'bg-red-100 text-red-600',
  medium: 'bg-yellow-100 text-yellow-600',
  low: 'bg-gray-100 text-gray-500',
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' });
}

function getDueDateColor(dueDate: string | null, status: Status): string {
  if (!dueDate || status === 'done') return 'text-gray-400';
  const diff = new Date(dueDate).getTime() - Date.now();
  if (diff < 0) return 'text-red-500 font-medium';
  if (diff < 2 * 86400000) return 'text-orange-500 font-medium';
  return 'text-gray-400';
}

function StatusIcon({ status }: { status: Status }) {
  if (status === 'done') {
    return (
      <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
        <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
        </svg>
      </div>
    );
  }
  if (status === 'in_progress') {
    return (
      <div className="w-4 h-4 rounded-full border-2 border-orange-400 flex items-center justify-center flex-shrink-0">
        <div className="w-1.5 h-1.5 rounded-full bg-orange-400" />
      </div>
    );
  }
  return <div className="w-4 h-4 rounded-full border-2 border-gray-300 flex-shrink-0" />;
}

let taskCounter = 0;
const taskNumbers = new Map<string, number>();
function getTaskNumber(id: string): number {
  if (!taskNumbers.has(id)) {
    taskNumbers.set(id, ++taskCounter);
  }
  return taskNumbers.get(id)!;
}

interface KanbanCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onDragStart: (id: string) => void;
}

function KanbanCard({ task, onEdit, onDelete, onDragStart }: KanbanCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const num = getTaskNumber(task.id);

  return (
    <div
      draggable
      onDragStart={() => onDragStart(task.id)}
      className={`bg-white rounded-lg border border-gray-200 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow ${PRIORITY_BORDER[task.priority]} select-none`}
    >
      {/* Card header */}
      <div className="px-3 pt-2.5 pb-1 flex items-center justify-between">
        <span className="text-xs text-gray-400">#{num}</span>
        <div className="relative">
          <button
            onClick={() => setMenuOpen(o => !o)}
            className="text-gray-400 hover:text-gray-600 p-0.5 rounded"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <circle cx="5" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="19" cy="12" r="1.5" />
            </svg>
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-6 z-20 bg-white border border-gray-200 rounded-lg shadow-lg py-1 w-28">
              <button
                onClick={() => { onEdit(task); setMenuOpen(false); }}
                className="w-full text-left px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50"
              >
                編集
              </button>
              <button
                onClick={() => { onDelete(task.id); setMenuOpen(false); }}
                className="w-full text-left px-3 py-1.5 text-xs text-red-500 hover:bg-red-50"
              >
                削除
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Title */}
      <div className="px-3 pb-2 flex items-start gap-2">
        <StatusIcon status={task.status} />
        <span className={`text-sm leading-snug font-medium ${task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-800'}`}>
          {task.title}
        </span>
      </div>

      {/* Description */}
      {task.description && (
        <div className="px-3 pb-2">
          <p className="text-xs text-gray-400 line-clamp-2 pl-6">{task.description}</p>
        </div>
      )}

      {/* Tags */}
      <div className="px-3 pb-2 flex flex-wrap gap-1">
        {task.assignee && (
          <span className="text-xs px-1.5 py-0.5 rounded-full bg-teal-100 text-teal-700 font-medium">
            {task.assignee}
          </span>
        )}
        {task.project && (
          <span className="text-xs px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
            {task.project}
          </span>
        )}
        <span className={`text-xs px-1.5 py-0.5 rounded-full ${PRIORITY_TAG[task.priority]}`}>
          {PRIORITY_LABEL[task.priority]}優先
        </span>
      </div>

      {/* Due date */}
      {task.dueDate && (
        <div className={`px-3 pb-2.5 flex items-center gap-1 text-xs ${getDueDateColor(task.dueDate, task.status)}`}>
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {formatDate(task.dueDate)}
          {new Date(task.dueDate) < new Date() && task.status !== 'done' && ' (期限切れ)'}
        </div>
      )}
    </div>
  );
}

export function KanbanView({ tasks, onUpdateTask, onEdit, onDelete, onAddTask }: KanbanViewProps) {
  const [dragTaskId, setDragTaskId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<Status | null>(null);

  function handleDrop(status: Status) {
    if (dragTaskId) {
      onUpdateTask(dragTaskId, { status });
    }
    setDragTaskId(null);
    setDragOverStatus(null);
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 min-h-[calc(100vh-120px)]">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter(t => t.status === col.status);
        const isDragOver = dragOverStatus === col.status;

        return (
          <div
            key={col.status}
            className="flex-shrink-0 w-72 flex flex-col"
            onDragOver={e => { e.preventDefault(); setDragOverStatus(col.status); }}
            onDragLeave={() => setDragOverStatus(null)}
            onDrop={() => handleDrop(col.status)}
          >
            {/* Column card */}
            <div className={`bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col overflow-hidden transition-all ${isDragOver ? 'ring-2 ring-offset-1' : ''}`}
              style={{ ...(isDragOver ? { '--tw-ring-color': col.color } as React.CSSProperties : {}) }}
            >
              {/* Colored top border */}
              <div className={`h-1 ${col.bg}`} />

              {/* Header */}
              <div className="px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-gray-800">{col.label}</span>
                  <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${col.bg} text-white`}>
                    {colTasks.length}
                  </span>
                </div>
              </div>

              {/* Add button */}
              <div className="px-3 pb-2">
                <button
                  onClick={() => onAddTask(col.status)}
                  className={`w-full py-1.5 rounded-lg text-xs font-medium border border-dashed border-gray-300 transition-colors flex items-center justify-center gap-1 ${col.addHover}`}
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  タスクを追加
                </button>
              </div>

              {/* Cards */}
              <div className={`px-3 pb-3 flex flex-col gap-2 overflow-y-auto max-h-[calc(100vh-220px)] ${isDragOver ? 'bg-gray-50' : ''}`}>
                {colTasks.length === 0 && !isDragOver && (
                  <div className="py-6 text-center text-xs text-gray-300">
                    タスクなし
                  </div>
                )}
                {isDragOver && (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg h-16 flex items-center justify-center">
                    <span className="text-xs text-gray-400">ここにドロップ</span>
                  </div>
                )}
                {colTasks.map((task) => (
                  <KanbanCard
                    key={task.id}
                    task={task}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onDragStart={setDragTaskId}
                  />
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
