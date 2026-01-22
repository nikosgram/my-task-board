import { IsString, IsUUID } from 'class-validator';

export class UpdateDefaultBoardDto {
  @IsString()
  @IsUUID()
  boardId: string;
}
