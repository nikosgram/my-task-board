import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Task, TaskStatus } from '../models/task-board';
import { environment } from '../tokens/environment';

@Injectable({ providedIn: 'root' })
export class TaskService {
  constructor(private http: HttpClient) {}

  createTask(boardId: string, payload?: Partial<Task>) {
    return this.http.post<Task>(
      `${environment.apiUrl}/boards/${boardId}/tasks`,
      {
        title: payload?.title,
        description: payload?.description,
        icon: payload?.icon,
        status: payload?.status as TaskStatus,
        order: payload?.order,
      },
    );
  }

  updateTask(taskId: string, payload: Partial<Task>) {
    return this.http.put<Task>(`${environment.apiUrl}/tasks/${taskId}`, {
      title: payload.title,
      description: payload.description,
      icon: payload.icon,
      status: payload.status as TaskStatus,
      order: payload.order,
    });
  }

  deleteTask(taskId: string) {
    return this.http.delete<{ success: boolean }>(
      `${environment.apiUrl}/tasks/${taskId}`,
    );
  }
}
