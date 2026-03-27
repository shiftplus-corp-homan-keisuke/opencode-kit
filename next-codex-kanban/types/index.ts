// Task entity matching ng-kanban structure
export interface SubTask {
  title: string;
  isCompleted: boolean;
}

export interface Task {
  title: string;
  description: string;
  status: string;
  subtasks: SubTask[];
}

export interface Column {
  name: string;
  tasks: Task[];
}

export interface Board {
  name: string;
  columns: Column[];
}

export interface BoardData {
  boards: Board[];
}

// Modal and UI types
export enum TaskOption {
  Edit = 'Edit',
  Delete = 'Delete',
}

export type ModalType = 'view' | 'edit' | 'create' | 'delete' | 'board' | null;

export interface ModalState {
  type: ModalType;
  task?: Task;
  columnName?: string;
  board?: Board;
}
