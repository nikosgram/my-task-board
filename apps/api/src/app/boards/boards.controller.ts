import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { BoardsService } from './boards.service';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';

@UseGuards(JwtAuthGuard)
@Controller('boards')
export class BoardsController {
  constructor(private boardsService: BoardsService) {}

  @Get()
  listBoards(@GetCurrentUserId() userId: string) {
    return this.boardsService.listBoards(userId);
  }

  @Post()
  createBoard(@GetCurrentUserId() userId: string, @Body() dto: CreateBoardDto) {
    return this.boardsService.createBoard(userId, dto);
  }

  @Get(':id')
  getBoard(@GetCurrentUserId() userId: string, @Param('id') boardId: string) {
    return this.boardsService.getBoard(userId, boardId);
  }

  @Put(':id')
  updateBoard(
    @GetCurrentUserId() userId: string,
    @Param('id') boardId: string,
    @Body() dto: UpdateBoardDto,
  ) {
    return this.boardsService.updateBoard(userId, boardId, dto);
  }
}
