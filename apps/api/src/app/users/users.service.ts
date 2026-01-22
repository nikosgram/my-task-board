import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getMe(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        defaultBoardId: true,
        createdAt: true,
      },
    });
  }

  async setDefaultBoard(userId: string, boardId: string) {
    const board = await this.prisma.board.findFirst({
      where: { id: boardId, userId },
    });

    if (!board) {
      throw new ForbiddenException('Board not found');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { defaultBoardId: boardId },
      select: { id: true, defaultBoardId: true },
    });
  }
}
