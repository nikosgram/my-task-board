import { PrismaClient, TaskStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'demo@taskboard.dev';
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    return;
  }

  const passwordHash = await bcrypt.hash('Password123!', 10);

  const user = await prisma.user.create({
    data: {
      email,
      name: 'Demo User',
      passwordHash,
    },
  });

  const board = await prisma.board.create({
    data: {
      name: 'Default Board',
      description: 'Tasks to keep organised',
      userId: user.id,
    },
  });

  const tasks = [
    {
      title: 'Task in Progress',
      description: 'Draft the project summary.',
      icon: '⏳',
      status: TaskStatus.IN_PROGRESS,
      order: 1,
    },
    {
      title: 'Task Completed',
      description: 'Review requirements.',
      icon: '✅',
      status: TaskStatus.COMPLETED,
      order: 1,
    },
    {
      title: "Task Won't Do",
      description: 'Defer the optional report.',
      icon: '🚫',
      status: TaskStatus.WONT_DO,
      order: 1,
    },
    {
      title: 'Task To Do',
      description: 'Work on a dev challenge and learn TypeScript.',
      icon: '🧠',
      status: TaskStatus.TODO,
      order: 1,
    },
  ];

  await prisma.task.createMany({
    data: tasks.map((task) => ({ ...task, boardId: board.id })),
  });

  await prisma.user.update({
    where: { id: user.id },
    data: { defaultBoardId: board.id },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
