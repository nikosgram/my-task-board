import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Board } from '../models/task-board';
import { environment } from '../tokens/environment';

@Injectable({ providedIn: 'root' })
export class BoardService {
  constructor(private http: HttpClient) {}

  listBoards() {
    return this.http.get<Board[]>(`${environment.apiUrl}/boards`);
  }

  getBoard(boardId: string) {
    return this.http.get<Board>(`${environment.apiUrl}/boards/${boardId}`);
  }

  createBoard(payload: { name: string; description?: string }) {
    return this.http.post<Board>(`${environment.apiUrl}/boards`, payload);
  }

  updateBoard(
    boardId: string,
    payload: { name?: string; description?: string },
  ) {
    return this.http.put<Board>(
      `${environment.apiUrl}/boards/${boardId}`,
      payload,
    );
  }
}
