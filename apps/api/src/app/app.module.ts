import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AuthModule } from './auth/auth.module';
import { BoardsModule } from './boards/boards.module';
import { PrismaModule } from './prisma/prisma.module';
import { TasksModule } from './tasks/tasks.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'dist', 'apps', 'web', 'browser'),
      exclude: ['/api/{*path}'],
      serveStaticOptions: {
        fallthrough: true,
      },
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    BoardsModule,
    TasksModule,
  ],
})
export class AppModule {}
