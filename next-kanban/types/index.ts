export interface SubTask {
  title: string;
  isCompleted: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: string;
  subtasks: SubTask[];
}

export interface Column {
  id: string;
  name: string;
  tasks: Task[];
}

export interface Board {
  id: string;
  name: string;
  columns: Column[];
}

export interface AppState {
  boards: Board[];
  activeBoardId: string | null;
  darkMode: boolean;
  sidebarOpen: boolean;
}
