import {
  Body,
  Controller,
  Delete,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';

@UseGuards(JwtAuthGuard)
@Controller()
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Post('boards/:boardId/tasks')
  createTask(
    @GetCurrentUserId() userId: string,
    @Param('boardId') boardId: string,
    @Body() dto: CreateTaskDto,
  ) {
    return this.tasksService.createTask(userId, boardId, dto);
  }

  @Put('tasks/:id')
  updateTask(
    @GetCurrentUserId() userId: string,
    @Param('id') taskId: string,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasksService.updateTask(userId, taskId, dto);
  }

  @Delete('tasks/:id')
  deleteTask(@GetCurrentUserId() userId: string, @Param('id') taskId: string) {
    return this.tasksService.deleteTask(userId, taskId);
  }
}
