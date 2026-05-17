export interface Project {
  id: string;
  name: string;
  description?: string;
  priority: number;
  target_date?: string;
  status: 'active' | 'completed' | 'archived';
  created_at?: string;
  updated_at?: string;
}

export interface Task {
  id: string;
  project_id?: string;
  title: string;
  description?: string;
  status: 'pending' | 'done';
  priority: number;
  has_due_date: boolean;
  due_date?: string;
  critical_paths: string[];
  completed_at?: string;
  created_at: string;
  updated_at?: string;
}