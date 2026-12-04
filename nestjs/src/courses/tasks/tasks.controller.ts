import { Body, Controller, Logger, Post, UseGuards } from '@nestjs/common';
import { ApiForbiddenResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserNotificationsService } from 'src/users-notifications/users.notifications.service';
import { CourseGuard, DefaultGuard, RequiredRoles, Role } from '../../auth';
import { CheckTasksDeadlineDto } from './dto/check-tasks-deadline';
import { TasksService } from './tasks.service';

@Controller('tasks')
@ApiTags('courses tasks')
@UseGuards(DefaultGuard, CourseGuard)
export class TasksController {
  private readonly logger = new Logger('tasks');

  constructor(
    private tasksService: TasksService,
    private notificationService: UserNotificationsService,
  ) {}

  @Post('/notify/changes')
  @ApiOperation({ operationId: 'notifyTasksDeadlines' })
  @ApiForbiddenResponse()
  @RequiredRoles([Role.Admin])
  public async notifyTasksDeadlines(@Body() dto: CheckTasksDeadlineDto) {
    const students = await this.tasksService.getPendingTasksDeadline(dto.deadlineInHours);

    Promise.resolve().then(
      () =>
        // eslint-disable-next-line no-async-promise-executor
        new Promise(async () => {
          this.logger.log({ message: 'processing students notifications...' });

          for (const [userId, tasks] of students) {
            try {
              await this.notificationService.sendEventNotification({
                data: { tasks },
                notificationId: 'taskDeadline',
                userId,
              });
            } catch (error) {
              this.logger.log({ message: (error as Error).message, userId });
            }
          }
        }),
    );
  }

  @Post('/notify/cross-check')
  @ApiOperation({ operationId: 'notifyCrossCheckDeadlines' })
  @ApiForbiddenResponse()
  @RequiredRoles([Role.Admin])
  public async notifyCrossCheckDeadlines(@Body() dto: CheckTasksDeadlineDto) {
    const students = await this.tasksService.getPendingCrossCheckDeadline(dto.deadlineInHours);

    Promise.resolve().then(
      () =>
        // eslint-disable-next-line no-async-promise-executor
        new Promise(async () => {
          this.logger.log({ message: 'processing cross-check deadline notifications...' });

          for (const [userId, tasks] of students) {
            try {
              await this.notificationService.sendEventNotification({
                data: { tasks },
                notificationId: 'crossCheckDeadline',
                userId,
              });
            } catch (error) {
              this.logger.log({ message: (error as Error).message, userId });
            }
          }
        }),
    );
  }
}
