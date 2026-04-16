import type { TaskFilter, Priority, Status, Project } from '../types/task';
import { PROJECTS } from '../types/task';

interface TaskFiltersProps {
  filter: TaskFilter;
  onChange: (filter: TaskFilter) => void;
  categories: string[];
}

export function TaskFilters({ filter, onChange, categories }: TaskFiltersProps) {
  function update(partial: Partial<TaskFilter>) {
    onChange({ ...filter, ...partial });
  }

  return (
    <div className="bg-white rounded-xl border shadow-sm p-4 space-y-3">
      <input
        type="text"
        placeholder="タスクを検索..."
        value={filter.search}
        onChange={e => update({ search: e.target.value })}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {/* Project filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => update({ project: 'all' })}
          className={`text-xs px-3 py-1 rounded-full border transition-colors ${
            filter.project === 'all'
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'border-gray-300 text-gray-600 hover:bg-gray-50'
          }`}
        >
          全PJ
        </button>
        <button
          onClick={() => update({ project: null })}
          className={`text-xs px-3 py-1 rounded-full border transition-colors ${
            filter.project === null
              ? 'bg-gray-600 text-white border-gray-600'
              : 'border-gray-300 text-gray-600 hover:bg-gray-50'
          }`}
        >
          なし
        </button>
        {PROJECTS.map(p => (
          <button
            key={p}
            onClick={() => update({ project: p as Project })}
            className={`text-xs px-3 py-1 rounded-full border transition-colors ${
              filter.project === p
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'border-gray-300 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Status filter */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'todo', 'in_progress', 'done'] as const).map(s => (
          <button
            key={s}
            onClick={() => update({ status: s as Status | 'all' })}
            className={`text-xs px-3 py-1 rounded-full border transition-colors ${
              filter.status === s
                ? 'bg-blue-600 text-white border-blue-600'
                : 'border-gray-300 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {s === 'all' ? '全て' : s === 'todo' ? '未着手' : s === 'in_progress' ? '進行中' : '完了'}
          </button>
        ))}
      </div>

      {/* Priority filter */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'high', 'medium', 'low'] as const).map(p => (
          <button
            key={p}
            onClick={() => update({ priority: p as Priority | 'all' })}
            className={`text-xs px-3 py-1 rounded-full border transition-colors ${
              filter.priority === p
                ? 'bg-blue-600 text-white border-blue-600'
                : 'border-gray-300 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {p === 'all' ? '全優先度' : p === 'high' ? '高' : p === 'medium' ? '中' : '低'}
          </button>
        ))}
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => update({ category: 'all' })}
          className={`text-xs px-3 py-1 rounded-full border transition-colors ${
            filter.category === 'all'
              ? 'bg-purple-600 text-white border-purple-600'
              : 'border-gray-300 text-gray-600 hover:bg-gray-50'
          }`}
        >
          全カテゴリ
        </button>
        {categories.map(c => (
          <button
            key={c}
            onClick={() => update({ category: c })}
            className={`text-xs px-3 py-1 rounded-full border transition-colors ${
              filter.category === c
                ? 'bg-purple-600 text-white border-purple-600'
                : 'border-gray-300 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
