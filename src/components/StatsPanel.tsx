import type { Task } from '../types/task';

interface StatsPanelProps {
  tasks: Task[];
}

export function StatsPanel({ tasks }: StatsPanelProps) {
  const total = tasks.length;
  const done = tasks.filter(t => t.status === 'done').length;
  const inProgress = tasks.filter(t => t.status === 'in_progress').length;
  const todo = tasks.filter(t => t.status === 'todo').length;
  const overdue = tasks.filter(t => {
    if (t.status === 'done' || !t.dueDate) return false;
    return new Date(t.dueDate) < new Date();
  }).length;
  const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

  const byCategory = tasks.reduce<Record<string, number>>((acc, t) => {
    acc[t.category] = (acc[t.category] ?? 0) + 1;
    return acc;
  }, {});

  const byPriority = {
    high: tasks.filter(t => t.priority === 'high').length,
    medium: tasks.filter(t => t.priority === 'medium').length,
    low: tasks.filter(t => t.priority === 'low').length,
  };

  return (
    <div className="space-y-4">
      <h2 className="font-semibold text-gray-700 text-sm">統計</h2>

      {/* Completion rate */}
      <div className="bg-white rounded-xl border shadow-sm p-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">完了率</span>
          <span className="font-bold text-blue-600">{completionRate}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all"
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="text-center">
            <div className="text-lg font-bold text-gray-400">{todo}</div>
            <div className="text-xs text-gray-400">未着手</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-blue-500">{inProgress}</div>
            <div className="text-xs text-gray-400">進行中</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-emerald-500">{done}</div>
            <div className="text-xs text-gray-400">完了</div>
          </div>
        </div>
      </div>

      {/* Overdue alert */}
      {overdue > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-center gap-2">
          <span className="text-red-500 text-lg">⚠️</span>
          <span className="text-sm text-red-700 font-medium">期限切れ: {overdue}件</span>
        </div>
      )}

      {/* By priority */}
      <div className="bg-white rounded-xl border shadow-sm p-4 space-y-2">
        <div className="text-xs font-medium text-gray-500 mb-2">優先度別</div>
        {[
          { label: '高', value: byPriority.high, color: 'bg-red-400' },
          { label: '中', value: byPriority.medium, color: 'bg-yellow-400' },
          { label: '低', value: byPriority.low, color: 'bg-green-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className="flex items-center gap-2">
            <span className="text-xs text-gray-600 w-4">{label}</span>
            <div className="flex-1 bg-gray-100 rounded-full h-2">
              <div
                className={`${color} h-2 rounded-full transition-all`}
                style={{ width: total > 0 ? `${(value / total) * 100}%` : '0%' }}
              />
            </div>
            <span className="text-xs text-gray-500 w-4 text-right">{value}</span>
          </div>
        ))}
      </div>

      {/* By category */}
      {Object.keys(byCategory).length > 0 && (
        <div className="bg-white rounded-xl border shadow-sm p-4 space-y-2">
          <div className="text-xs font-medium text-gray-500 mb-2">カテゴリ別</div>
          {Object.entries(byCategory).sort((a, b) => b[1] - a[1]).map(([cat, count]) => (
            <div key={cat} className="flex items-center justify-between text-sm">
              <span className="text-gray-600">{cat}</span>
              <span className="font-medium text-gray-800">{count}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
