import { ForbiddenException, Injectable } from '@nestjs/common';
import { TaskStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

const DEFAULT_ICON = '📝';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  private async ensureBoard(userId: string, boardId: string) {
    const board = await this.prisma.board.findFirst({
      where: { id: boardId, userId },
    });

    if (!board) {
      throw new ForbiddenException('Board not found');
    }

    return board;
  }

  async createTask(userId: string, boardId: string, dto: CreateTaskDto) {
    await this.ensureBoard(userId, boardId);

    const status = dto.status ?? TaskStatus.TODO;
    const lastTask = await this.prisma.task.findFirst({
      where: { boardId, status },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const order = dto.order ?? (lastTask?.order ?? 0) + 1;

    return this.prisma.task.create({
      data: {
        title: dto.title?.trim() || 'New task',
        description: dto.description?.trim() || '',
        icon: dto.icon?.trim() || DEFAULT_ICON,
        status,
        order,
        boardId,
      },
    });
  }

  async updateTask(userId: string, taskId: string, dto: UpdateTaskDto) {
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });

    if (!task) {
      throw new ForbiddenException('Task not found');
    }

    await this.ensureBoard(userId, task.boardId);

    return this.prisma.task.update({
      where: { id: taskId },
      data: {
        title: dto.title ?? task.title,
        description: dto.description ?? task.description,
        icon: dto.icon ?? task.icon,
        status: dto.status ?? task.status,
        order: dto.order ?? task.order,
      },
    });
  }

  async deleteTask(userId: string, taskId: string) {
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });

    if (!task) {
      throw new ForbiddenException('Task not found');
    }

    await this.ensureBoard(userId, task.boardId);

    await this.prisma.task.delete({ where: { id: taskId } });

    return { success: true };
  }
}
