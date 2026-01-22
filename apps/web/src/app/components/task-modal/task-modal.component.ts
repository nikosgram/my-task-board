import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Task, TaskStatus } from '../../core/models/task-board';
import { TaskService } from '../../core/services/task.service';

@Component({
  selector: 'app-task-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-modal.component.html',
  styleUrl: './task-modal.component.scss',
})
export class TaskModalComponent {
  private taskService = inject(TaskService);

  @Input({ required: true }) task!: Task;
  @Input({ required: true }) titleControl!: FormControl;
  @Input({ required: true }) descriptionControl!: FormControl;
  @Input({ required: true }) statusControl!: FormControl;
  @Input({ required: true }) iconControl!: FormControl;
  @Input() icons: string[] = [];

  @Output() close = new EventEmitter<void>();
  @Output() saved = new EventEmitter<Task>();
  @Output() deleted = new EventEmitter<string>();

  saving = false;
  deleting = false;

  setStatus(status: TaskStatus) {
    this.statusControl.setValue(status);
  }

  save() {
    if (!this.task || this.saving) {
      return;
    }

    this.saving = true;

    const title = this.titleControl.value || 'Untitled task';
    const description = this.descriptionControl.value || '';
    const icon = this.iconControl.value || '📝';
    const status = (this.statusControl.value as TaskStatus) || this.task.status;

    this.taskService
      .updateTask(this.task.id, { title, description, icon, status })
      .subscribe({
        next: (updated) => {
          this.saved.emit(updated);
        },
        complete: () => {
          this.saving = false;
        },
        error: () => {
          this.saving = false;
        },
      });
  }

  delete() {
    if (!this.task || this.deleting) {
      return;
    }

    const confirmed = confirm('Delete this task?');

    if (!confirmed) {
      return;
    }

    this.deleting = true;

    this.taskService.deleteTask(this.task.id).subscribe({
      next: () => {
        this.deleted.emit(this.task.id);
      },
      complete: () => {
        this.deleting = false;
      },
      error: () => {
        this.deleting = false;
      },
    });
  }
}
