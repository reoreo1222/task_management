import { useState, useEffect, useCallback } from 'react';
import type { Task, Priority, Status, Project, TeamMember } from '../types/task';

const STORAGE_KEY = 'task_management_tasks';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadFromStorage(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToStorage(tasks: Task[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/** tasks.json (Claude Code管理) とlocalStorage をマージする。
 *  同じIDが存在する場合は tasks.json 側を優先する。 */
function mergeTasks(local: Task[], remote: Task[]): Task[] {
  const map = new Map<string, Task>(local.map(t => [t.id, t]));
  for (const t of remote) {
    map.set(t.id, t);
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export interface CreateTaskInput {
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  category: string;
  project: Project;
  assignee: TeamMember;
  dueDate: string | null;
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(loadFromStorage);
  const [syncing, setSyncing] = useState(false);

  // tasks が変わったら localStorage に保存
  useEffect(() => {
    saveToStorage(tasks);
  }, [tasks]);

  // tasks.json を取得してマージ
  const syncFromFile = useCallback(async () => {
    setSyncing(true);
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}tasks.json`, { cache: 'no-store' });
      if (!res.ok) return;
      const remote: Task[] = await res.json();
      if (!Array.isArray(remote)) return;
      setTasks(prev => {
        const merged = mergeTasks(prev, remote);
        saveToStorage(merged);
        return merged;
      });
    } catch {
      // tasks.json が存在しない or ネットワークエラーは無視
    } finally {
      setSyncing(false);
    }
  }, []);

  // 初回マウント時に同期
  useEffect(() => {
    syncFromFile();
  }, [syncFromFile]);

  const addTask = useCallback((input: CreateTaskInput): Task => {
    const now = new Date().toISOString();
    const task: Task = {
      id: generateId(),
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    setTasks(prev => [task, ...prev]);
    return task;
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => {
    setTasks(prev =>
      prev.map(t =>
        t.id === id
          ? { ...t, ...updates, updatedAt: new Date().toISOString() }
          : t
      )
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  const toggleStatus = useCallback((id: string) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id !== id) return t;
        const next: Status = t.status === 'done' ? 'todo' : t.status === 'todo' ? 'in_progress' : 'done';
        return { ...t, status: next, updatedAt: new Date().toISOString() };
      })
    );
  }, []);

  return { tasks, addTask, updateTask, deleteTask, toggleStatus, syncFromFile, syncing };
}
