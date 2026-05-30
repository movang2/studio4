export interface Task {
  id: string;
  content: string;
  createdAt: number;
  children: Task[];
}

export interface Topic {
  id: string;
  name: string;
  description?: string;
  tasks: Task[];
  color?: string;
}
