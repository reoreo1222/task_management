import { useState, useEffect } from 'react';
import type { Task, Priority, Status, Project, TeamMember } from '../types/task';
import { PROJECTS, TEAM_MEMBERS } from '../types/task';
import type { CreateTaskInput } from '../hooks/useTasks';

interface TaskFormProps {
  task?: Task;
  defaultStatus?: Status;
  onSubmit: (input: CreateTaskInput) => void;
  onCancel: () => void;
}

const CATEGORIES = ['仕事', '個人', '買い物', '勉強', 'その他'];

export function TaskForm({ task, defaultStatus, onSubmit, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'medium');
  const [status, setStatus] = useState<Status>(task?.status ?? defaultStatus ?? 'todo');
  const [category, setCategory] = useState(task?.category ?? 'その他');
  const [project, setProject] = useState<Project>(task?.project ?? null);
  const [assignee, setAssignee] = useState<TeamMember>(task?.assignee ?? null);
  const [dueDate, setDueDate] = useState(task?.dueDate?.slice(0, 10) ?? '');

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setPriority(task.priority);
      setStatus(task.status);
      setCategory(task.category);
      setProject(task.project ?? null);
      setAssignee(task.assignee ?? null);
      setDueDate(task.dueDate?.slice(0, 10) ?? '');
    }
  }, [task]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      category,
      project,
      assignee,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          タイトル <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="タスクのタイトル"
          required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">説明</label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="タスクの詳細"
          rows={3}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </div>

      {/* Assignee */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">担当者</label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setAssignee(null)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              assignee === null
                ? 'bg-gray-700 text-white border-gray-700'
                : 'border-gray-300 text-gray-500 hover:bg-gray-50'
            }`}
          >
            未割当
          </button>
          {TEAM_MEMBERS.map(m => (
            <button
              type="button"
              key={m}
              onClick={() => setAssignee(m)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                assignee === m
                  ? 'bg-teal-600 text-white border-teal-600'
                  : 'border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Project */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">プロジェクト</label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setProject(null)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              project === null
                ? 'bg-gray-700 text-white border-gray-700'
                : 'border-gray-300 text-gray-500 hover:bg-gray-50'
            }`}
          >
            なし
          </button>
          {PROJECTS.map(p => (
            <button
              type="button"
              key={p}
              onClick={() => setProject(p)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                project === p
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">優先度</label>
          <select
            value={priority}
            onChange={e => setPriority(e.target.value as Priority)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="high">高</option>
            <option value="medium">中</option>
            <option value="low">低</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">ステータス</label>
          <select
            value={status}
            onChange={e => setStatus(e.target.value as Status)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="todo">未着手</option>
            <option value="in_progress">進行中</option>
            <option value="done">完了</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">カテゴリ</label>
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {CATEGORIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">期限</label>
          <input
            type="date"
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
        >
          キャンセル
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700"
        >
          {task ? '更新' : '作成'}
        </button>
      </div>
    </form>
  );
}
