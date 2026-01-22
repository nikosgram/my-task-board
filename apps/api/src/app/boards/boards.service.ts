import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';

@Injectable()
export class BoardsService {
  constructor(private prisma: PrismaService) {}

  async listBoards(userId: string) {
    return this.prisma.board.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        name: true,
        description: true,
        createdAt: true,
      },
    });
  }

  async getBoard(userId: string, boardId: string) {
    const board = await this.prisma.board.findFirst({
      where: { id: boardId, userId },
      include: {
        tasks: {
          orderBy: [{ status: 'asc' }, { order: 'asc' }, { createdAt: 'asc' }],
        },
      },
    });

    if (!board) {
      throw new ForbiddenException('Board not found');
    }

    return board;
  }

  async createBoard(userId: string, dto: CreateBoardDto) {
    return this.prisma.board.create({
      data: {
        name: dto.name,
        description: dto.description,
        userId,
      },
    });
  }

  async updateBoard(userId: string, boardId: string, dto: UpdateBoardDto) {
    const board = await this.prisma.board.findFirst({
      where: { id: boardId, userId },
    });

    if (!board) {
      throw new ForbiddenException('Board not found');
    }

    return this.prisma.board.update({
      where: { id: boardId },
      data: {
        name: dto.name ?? board.name,
        description: dto.description ?? board.description,
      },
    });
  }
}
