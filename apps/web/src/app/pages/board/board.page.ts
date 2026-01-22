import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { BoardViewComponent } from '../../components/board-view/board-view.component';
import { Board } from '../../core/models/task-board';
import { AuthService } from '../../core/services/auth.service';
import { BoardService } from '../../core/services/board.service';

@Component({
  selector: 'app-board-page',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, BoardViewComponent],
  templateUrl: './board.page.html',
  styleUrl: './board.page.scss',
})
export class BoardPage implements OnInit, OnDestroy {
  private cdr = inject(ChangeDetectorRef);

  boards: Board[] = [];
  activeBoardId: string | null = null;
  addBoardName = '';
  errorMessage = '';

  private routeSub?: Subscription;

  constructor(
    private boardService: BoardService,
    public authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit() {
    this.loadBoards();

    this.routeSub = this.route.paramMap.subscribe((params) => {
      this.activeBoardId = params.get('id');
    });
  }

  ngOnDestroy() {
    this.routeSub?.unsubscribe();
  }

  loadBoards() {
    this.boardService.listBoards().subscribe({
      next: (boards) => {
        this.boards = boards;

        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Unable to load boards.';

        this.cdr.detectChanges();
      },
    });
  }

  openBoard(boardId: string) {
    this.router.navigate(['/board', boardId]);
  }

  addBoard() {
    const name = this.addBoardName.trim();

    if (!name) {
      return;
    }

    this.boardService
      .createBoard({ name, description: '' })
      .subscribe((board) => {
        this.addBoardName = '';
        this.boards = [...this.boards, board];

        this.openBoard(board.id);

        this.cdr.detectChanges();
      });
  }

  signOut() {
    this.authService.logout();
    this.router.navigate(['/auth']);
  }
}
