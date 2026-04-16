import type { Task } from '../types/task';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
}

const PRIORITY_STYLES = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low: 'bg-green-100 text-green-700',
};

const PRIORITY_LABELS = { high: '高', medium: '中', low: '低' };

const STATUS_STYLES = {
  todo: 'bg-gray-100 text-gray-600',
  in_progress: 'bg-blue-100 text-blue-700',
  done: 'bg-emerald-100 text-emerald-700',
};

const STATUS_LABELS = { todo: '未着手', in_progress: '進行中', done: '完了' };

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('ja-JP', { year: 'numeric', month: 'short', day: 'numeric' });
}

function isDueSoon(dueDate: string): boolean {
  const due = new Date(dueDate);
  const now = new Date();
  const diff = due.getTime() - now.getTime();
  return diff >= 0 && diff < 24 * 60 * 60 * 1000;
}

function isOverdue(dueDate: string): boolean {
  return new Date(dueDate) < new Date();
}

export function TaskCard({ task, onEdit, onDelete, onToggleStatus }: TaskCardProps) {
  const overdue = task.dueDate && task.status !== 'done' && isOverdue(task.dueDate);
  const dueSoon = task.dueDate && task.status !== 'done' && !overdue && isDueSoon(task.dueDate);

  return (
    <div className={`bg-white rounded-xl border shadow-sm p-4 flex flex-col gap-2 transition-opacity ${task.status === 'done' ? 'opacity-60' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <button
            onClick={() => onToggleStatus(task.id)}
            className={`w-5 h-5 rounded-full border-2 flex-shrink-0 transition-colors ${
              task.status === 'done'
                ? 'bg-emerald-500 border-emerald-500'
                : task.status === 'in_progress'
                ? 'bg-blue-500 border-blue-500'
                : 'border-gray-300 hover:border-blue-400'
            }`}
            title="ステータスを変更"
          />
          <span className={`font-medium text-sm truncate ${task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-800'}`}>
            {task.title}
          </span>
        </div>
        <div className="flex gap-1 flex-shrink-0">
          <button
            onClick={() => onEdit(task)}
            className="text-gray-400 hover:text-blue-500 p-1 rounded"
            title="編集"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="text-gray-400 hover:text-red-500 p-1 rounded"
            title="削除"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {task.description && (
        <p className="text-xs text-gray-500 line-clamp-2">{task.description}</p>
      )}

      <div className="flex flex-wrap gap-1.5 items-center mt-1">
        {task.assignee && (
          <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-teal-100 text-teal-700">
            👤 {task.assignee}
          </span>
        )}
        {task.project && (
          <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-indigo-100 text-indigo-700">
            {task.project}
          </span>
        )}
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[task.status]}`}>
          {STATUS_LABELS[task.status]}
        </span>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_STYLES[task.priority]}`}>
          {PRIORITY_LABELS[task.priority]}
        </span>
        <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
          {task.category}
        </span>
        {task.dueDate && (
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            overdue ? 'bg-red-100 text-red-600' : dueSoon ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-500'
          }`}>
            {overdue ? '期限切れ: ' : dueSoon ? '明日期限: ' : '期限: '}{formatDate(task.dueDate)}
          </span>
        )}
      </div>
    </div>
  );
}
