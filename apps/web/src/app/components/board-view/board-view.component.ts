import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  Output,
  inject,
} from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Board, Task, TaskStatus } from '../../core/models/task-board';
import { AuthService } from '../../core/services/auth.service';
import { BoardService } from '../../core/services/board.service';
import { TaskService } from '../../core/services/task.service';
import { TaskColumnComponent } from '../task-column/task-column.component';
import { TaskModalComponent } from '../task-modal/task-modal.component';

export interface BoardColumnConfig {
  label: string;
  status: TaskStatus;
  tone: string;
}

@Component({
  selector: 'app-board-view',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DragDropModule,
    TaskColumnComponent,
    TaskModalComponent,
  ],
  templateUrl: './board-view.component.html',
  styleUrl: './board-view.component.scss',
})
export class BoardViewComponent {
  private fb = inject(FormBuilder);
  private boardService = inject(BoardService);
  private taskService = inject(TaskService);
  public authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  @Input() boardId: string | null = null;
  @Output() boardChanged = new EventEmitter<void>();

  readonly user$ = this.authService.user$;

  board: Board | null = null;
  loading = true;
  editingBoard = false;
  selectedTask: Task | null = null;
  errorMessage = '';

  columnTasks: Record<TaskStatus, Task[]> = {
    TODO: [],
    IN_PROGRESS: [],
    COMPLETED: [],
    WONT_DO: [],
  };

  readonly columns: BoardColumnConfig[] = [
    { label: 'To Do', status: 'TODO', tone: 'slate' },
    { label: 'In Progress', status: 'IN_PROGRESS', tone: 'amber' },
    { label: 'Completed', status: 'COMPLETED', tone: 'mint' },
    { label: "Won't Do", status: 'WONT_DO', tone: 'rose' },
  ];

  readonly icons = ['🧠', '✅', '🚫', '⏳', '📌', '📝', '💡', '🧭'];

  boardForm = this.fb.group({
    name: [''],
    description: [''],
  });

  taskForm = this.fb.group({
    title: [''],
    description: [''],
    icon: [''],
    status: ['TODO' as TaskStatus],
  });

  get nameControl(): FormControl {
    return this.boardForm.get('name') as FormControl;
  }

  get descriptionControl(): FormControl {
    return this.boardForm.get('description') as FormControl;
  }

  get taskTitleControl(): FormControl {
    return this.taskForm.get('title') as FormControl;
  }

  get taskDescriptionControl(): FormControl {
    return this.taskForm.get('description') as FormControl;
  }

  get taskStatusControl(): FormControl {
    return this.taskForm.get('status') as FormControl;
  }

  get taskIconControl(): FormControl {
    return this.taskForm.get('icon') as FormControl;
  }

  ngOnChanges() {
    if (!this.boardId) {
      this.board = null;
      this.loading = false;

      return;
    }

    this.loadBoard(this.boardId);
  }

  toggleBoardEdit() {
    this.editingBoard = !this.editingBoard;

    if (this.board) {
      this.boardForm.patchValue({
        name: this.board.name,
        description: this.board.description ?? '',
      });
    }
  }

  saveBoard() {
    if (!this.board) {
      return;
    }

    const { name, description } = this.boardForm.value;

    if (!name) {
      return;
    }

    this.boardService
      .updateBoard(this.board.id, {
        name,
        description: description || undefined,
      })
      .subscribe({
        next: (board) => {
          this.board = { ...this.board, ...board };
          this.editingBoard = false;
          this.boardChanged.emit();
        },
      });
  }

  setDefaultBoard() {
    if (!this.board) {
      return;
    }

    this.authService.setDefaultBoard(this.board.id).subscribe();
  }

  addTask() {
    if (!this.board) {
      return;
    }

    this.taskService
      .createTask(this.board.id, {
        title: 'New task',
        status: 'TODO',
        icon: '📝',
      })
      .subscribe((task) => {
        this.columnTasks.TODO = [...this.columnTasks.TODO, task];

        this.mergeColumns();
        this.cdr.detectChanges();
      });
  }

  openTask(task: Task) {
    this.selectedTask = { ...task };

    this.taskForm.patchValue({
      title: task.title,
      description: task.description ?? '',
      icon: task.icon,
      status: task.status,
    });
  }

  closeTask() {
    this.selectedTask = null;
  }

  handleTaskSaved(updated: Task) {
    this.replaceTask(updated);
    this.closeTask();

    this.cdr.detectChanges();
  }

  handleTaskDeleted(taskId: string) {
    this.removeTask(taskId);
    this.closeTask();

    this.cdr.detectChanges();
  }

  private loadBoard(boardId: string) {
    this.loading = true;

    this.boardService.getBoard(boardId).subscribe({
      next: (board) => {
        this.board = board;

        this.boardForm.patchValue({
          name: board.name,
          description: board.description ?? '',
        });

        this.buildColumns(board.tasks ?? []);

        this.loading = false;

        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Board not found.';

        this.cdr.detectChanges();
      },
    });
  }

  mergeColumns() {
    if (!this.board) {
      return;
    }

    this.board.tasks = [
      ...this.columnTasks.TODO,
      ...this.columnTasks.IN_PROGRESS,
      ...this.columnTasks.COMPLETED,
      ...this.columnTasks.WONT_DO,
    ];
  }

  private replaceTask(updated: Task) {
    const list = this.columnTasks[updated.status];
    const idx = list.findIndex((task) => task.id === updated.id);

    if (idx >= 0) {
      list[idx] = { ...updated };
    } else {
      this.removeTask(updated.id);

      this.columnTasks[updated.status] = [...list, updated];
    }

    this.mergeColumns();
  }

  private removeTask(taskId: string) {
    (Object.keys(this.columnTasks) as TaskStatus[]).forEach((status) => {
      this.columnTasks[status] = this.columnTasks[status].filter(
        (task) => task.id !== taskId,
      );
    });

    this.mergeColumns();
  }

  private buildColumns(tasks: Task[]) {
    const sorted = [...tasks].sort((a, b) => a.order - b.order);

    this.columnTasks = {
      TODO: sorted.filter((task) => task.status === 'TODO'),
      IN_PROGRESS: sorted.filter((task) => task.status === 'IN_PROGRESS'),
      COMPLETED: sorted.filter((task) => task.status === 'COMPLETED'),
      WONT_DO: sorted.filter((task) => task.status === 'WONT_DO'),
    };
  }
}
