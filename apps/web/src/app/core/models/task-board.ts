export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED' | 'WONT_DO';

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  icon: string;
  status: TaskStatus;
  order: number;
  boardId: string;
}

export interface Board {
  id: string;
  name: string;
  description?: string | null;
  tasks?: Task[];
  createdAt?: string;
}

export interface User {
  id: string;
  email: string;
  name?: string | null;
  defaultBoardId?: string | null;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}
