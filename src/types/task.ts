export type Priority = 'high' | 'medium' | 'low';
export type Status = 'todo' | 'in_progress' | 'done';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  category: string;
  dueDate: string | null; // ISO date string
  createdAt: string;
  updatedAt: string;
}

export interface TaskFilter {
  search: string;
  status: Status | 'all';
  priority: Priority | 'all';
  category: string | 'all';
}
