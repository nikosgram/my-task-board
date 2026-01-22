import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import {
  CdkDragDrop,
  DragDropModule,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import { Task, TaskStatus } from '../../core/models/task-board';
import { TaskService } from '../../core/services/task.service';
import { TaskCardComponent } from '../task-card/task-card.component';

@Component({
  selector: 'app-task-column',
  standalone: true,
  imports: [CommonModule, DragDropModule, TaskCardComponent],
  templateUrl: './task-column.component.html',
  styleUrl: './task-column.component.scss',
})
export class TaskColumnComponent {
  private taskService = inject(TaskService);

  @Input() label = '';
  @Input() status!: TaskStatus;
  @Input() tone = '';
  @Input() tasks: Task[] = [];
  @Input() allColumns: Record<TaskStatus, Task[]> = {
    TODO: [],
    IN_PROGRESS: [],
    COMPLETED: [],
    WONT_DO: [],
  };

  @Output() taskSelected = new EventEmitter<Task>();
  @Output() tasksChanged = new EventEmitter<void>();

  onDrop(event: CdkDragDrop<Task[]>) {
    if (!event.container?.data || !event.previousContainer?.data) {
      return;
    }

    const movedAcross = event.previousContainer !== event.container;

    let movedTaskId: string | null = null;

    if (event.previousContainer === event.container) {
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );

      const movedTask = event.container.data[event.currentIndex];

      movedTask.status = this.status;
      movedTaskId = movedTask.id;
    }

    this.syncOrders(this.status, movedTaskId);

    if (movedAcross) {
      const prevStatus = this.findStatusForList(event.previousContainer.data);

      if (prevStatus) {
        this.syncOrders(prevStatus);
      }
    }

    this.tasksChanged.emit();
  }

  private syncOrders(status: TaskStatus, forceTaskId?: string | null) {
    const list = this.allColumns[status];

    list.forEach((task, index) => {
      const newOrder = index + 1;

      if (
        task.order !== newOrder ||
        task.status !== status ||
        task.id === forceTaskId
      ) {
        task.order = newOrder;

        this.taskService
          .updateTask(task.id, { order: newOrder, status })
          .subscribe();
      }
    });
  }

  private findStatusForList(list: Task[]): TaskStatus | null {
    const entry = (
      Object.entries(this.allColumns) as [TaskStatus, Task[]][]
    ).find(([, value]) => value === list);

    return entry ? entry[0] : null;
  }
}
