import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { GetCurrentUserId } from '../common/decorators/get-current-user-id.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { UpdateDefaultBoardDto } from './dto/update-default-board.dto';
import { UsersService } from './users.service';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  getMe(@GetCurrentUserId() userId: string) {
    return this.usersService.getMe(userId);
  }

  @Put('default-board')
  setDefaultBoard(
    @GetCurrentUserId() userId: string,
    @Body() dto: UpdateDefaultBoardDto,
  ) {
    return this.usersService.setDefaultBoard(userId, dto.boardId);
  }
}
