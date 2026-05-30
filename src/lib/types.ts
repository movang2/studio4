export interface Task {
  id: string;
  content: string;
  completed: boolean;
  createdAt: number;
  children: Task[];
  image?: string; // Base64 data URI of the image
}

export interface Topic {
  id: string;
  name: string;
  description?: string;
  tasks: Task[];
  color?: string;
}
