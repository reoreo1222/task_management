import { useEffect } from 'react';
import type { Task } from '../types/task';

export function useNotifications(tasks: Task[]) {
  useEffect(() => {
    if (!('Notification' in window)) return;

    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (Notification.permission !== 'granted') return;

    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(23, 59, 59, 999);

    const overdueTasks = tasks.filter(t => {
      if (t.status === 'done' || !t.dueDate) return false;
      return new Date(t.dueDate) < now;
    });

    const dueSoonTasks = tasks.filter(t => {
      if (t.status === 'done' || !t.dueDate) return false;
      const due = new Date(t.dueDate);
      return due >= now && due <= tomorrow;
    });

    const notified = JSON.parse(sessionStorage.getItem('notified_tasks') || '[]') as string[];

    [...overdueTasks, ...dueSoonTasks].forEach(task => {
      if (notified.includes(task.id)) return;
      const isOverdue = new Date(task.dueDate!) < now;
      new Notification(`タスク: ${task.title}`, {
        body: isOverdue ? '期限を過ぎています！' : '明日が期限です',
        icon: '/task_management/favicon.svg',
      });
      notified.push(task.id);
    });

    sessionStorage.setItem('notified_tasks', JSON.stringify(notified));
  }, [tasks]);
}
