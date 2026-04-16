import { useState, useEffect, useCallback } from 'react';
import type { Task, Priority, Status, Project } from '../types/task';

const STORAGE_KEY = 'task_management_tasks';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTasks(tasks: Task[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export interface CreateTaskInput {
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  category: string;
  project: Project;
  dueDate: string | null;
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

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

  return { tasks, addTask, updateTask, deleteTask, toggleStatus };
}
