import type { Task } from '../types/task';
import { TEAM_MEMBERS } from '../types/task';

interface TeamViewProps {
  tasks: Task[];
}

const STATUS_STYLES = {
  todo: 'bg-gray-100 text-gray-600',
  in_progress: 'bg-blue-100 text-blue-700',
  done: 'bg-emerald-100 text-emerald-700',
};
const STATUS_LABELS = { todo: '未着手', in_progress: '進行中', done: '完了' };

const PRIORITY_DOT = {
  high: 'bg-red-400',
  medium: 'bg-yellow-400',
  low: 'bg-green-400',
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' });
}

function getDueDateStyle(dueDate: string | null, status: string): string {
  if (!dueDate || status === 'done') return 'text-gray-400';
  const now = new Date();
  const due = new Date(dueDate);
  const diff = due.getTime() - now.getTime();
  if (diff < 0) return 'text-red-600 font-semibold';
  if (diff < 2 * 24 * 60 * 60 * 1000) return 'text-orange-500 font-semibold';
  return 'text-gray-500';
}

function MemberCard({ member, tasks }: { member: string; tasks: Task[] }) {
  const sorted = [...tasks].sort((a, b) => {
    if (!a.dueDate && !b.dueDate) return 0;
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });

  const active = sorted.filter(t => t.status !== 'done');
  const done = sorted.filter(t => t.status === 'done');

  return (
    <div className="bg-white rounded-xl border shadow-sm flex flex-col min-w-0">
      {/* Header */}
      <div className="px-4 py-3 border-b flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center text-sm font-bold">
            {member[0]}
          </div>
          <span className="font-semibold text-gray-800 text-sm">{member}</span>
        </div>
        <div className="flex gap-1.5 text-xs">
          <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{active.length}件</span>
          {done.length > 0 && (
            <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">完了{done.length}</span>
          )}
        </div>
      </div>

      {/* Tasks */}
      <div className="p-3 space-y-2 flex-1">
        {sorted.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-4">タスクなし</p>
        ) : (
          sorted.map(task => (
            <div
              key={task.id}
              className={`rounded-lg p-2.5 border text-xs space-y-1.5 ${task.status === 'done' ? 'opacity-50 bg-gray-50' : 'bg-white'}`}
            >
              <div className="flex items-start gap-1.5">
                <span className={`w-2 h-2 rounded-full mt-0.5 flex-shrink-0 ${PRIORITY_DOT[task.priority]}`} />
                <span className={`leading-tight ${task.status === 'done' ? 'line-through text-gray-400' : 'text-gray-800 font-medium'}`}>
                  {task.title}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pl-3.5">
                <span className={`px-1.5 py-0.5 rounded-full ${STATUS_STYLES[task.status]}`}>
                  {STATUS_LABELS[task.status]}
                </span>
                <div className="flex items-center gap-1.5">
                  {task.project && (
                    <span className="text-indigo-500">{task.project}</span>
                  )}
                  {task.dueDate && (
                    <span className={getDueDateStyle(task.dueDate, task.status)}>
                      {formatDate(task.dueDate)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function TeamView({ tasks }: TeamViewProps) {
  const unassigned = tasks.filter(t => !t.assignee);

  return (
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-gray-500 bg-white rounded-xl border shadow-sm px-4 py-2.5">
        <span className="font-medium text-gray-600">優先度：</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400 inline-block" />高</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />中</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-400 inline-block" />低</span>
        <span className="ml-4 font-medium text-gray-600">期限：</span>
        <span className="text-red-600 font-semibold">赤=期限切れ</span>
        <span className="text-orange-500 font-semibold">橙=2日以内</span>
      </div>

      {/* Member grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {TEAM_MEMBERS.map(member => (
          <MemberCard
            key={member}
            member={member}
            tasks={tasks.filter(t => t.assignee === member)}
          />
        ))}
        {unassigned.length > 0 && (
          <MemberCard
            member="未割当"
            tasks={unassigned}
          />
        )}
      </div>
    </div>
  );
}
