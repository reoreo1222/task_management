export type Priority = 'high' | 'medium' | 'low';
export type Status = 'todo' | 'in_progress' | 'done';

export const PROJECTS = ['正翔会', 'SAI', '日本投資助言', '防衛省', '薬科GPT', '情シス'] as const;
export type Project = typeof PROJECTS[number] | null;

export const TEAM_MEMBERS = ['長富', '大矢', '森', '大戸', '矢野', '末永', '前田'] as const;
export type TeamMember = typeof TEAM_MEMBERS[number] | null;

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  category: string;
  project: Project;
  assignee: TeamMember;
  dueDate: string | null; // ISO date string
  createdAt: string;
  updatedAt: string;
}

export interface TaskFilter {
  search: string;
  status: Status | 'all';
  priority: Priority | 'all';
  category: string | 'all';
  project: Project | 'all';
}
