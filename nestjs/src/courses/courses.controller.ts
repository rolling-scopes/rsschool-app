import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  InternalServerErrorException,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBody, ApiForbiddenResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CourseRole, CurrentRequest, DefaultGuard, RequiredRoles, Role, RoleGuard } from '../auth';
import { CourseGuard } from '../auth/course.guard';
import { toCourseId, toStudentId } from '../core/types/identifiers';
import { CourseAccessService } from './course-access.service';
import { CoursesService } from './courses.service';
import { CourseDto, LeaveCourseRequestDto, UpdateCourseDto } from './dto';
import { CourseScheduleService } from './course-schedule/course-schedule.service';
import { CreateCourseDto } from './dto/create-course.dto';

@Controller('courses')
@ApiTags('courses')
export class CoursesController {
  constructor(
    private courseService: CoursesService,
    private courseAccessService: CourseAccessService,
    private courseScheduleService: CourseScheduleService,
  ) {}

  @Get('/')
  @ApiOperation({ operationId: 'getCourses' })
  @ApiOkResponse({ type: [CourseDto] })
  @UseGuards(DefaultGuard)
  public async getCourses() {
    const data = await this.courseService.getAll();
    return data.map(it => new CourseDto(it));
  }

  @Post('/')
  @ApiOperation({ operationId: 'createCourse' })
  @UseGuards(DefaultGuard, RoleGuard)
  @RequiredRoles([Role.Admin])
  @ApiBody({ type: CreateCourseDto })
  @ApiOkResponse({ type: CourseDto })
  public async createCourse(@Body() dto: CreateCourseDto) {
    const created = await this.courseService.create(dto);
    return new CourseDto(created);
  }

  @Get('/:courseId')
  @ApiOperation({ operationId: 'getCourse' })
  @ApiForbiddenResponse()
  @ApiOkResponse({ type: CourseDto })
  @UseGuards(DefaultGuard, CourseGuard)
  public async getCourse(@Req() _: CurrentRequest, @Param('courseId', ParseIntPipe) courseId: number) {
    const data = await this.courseService.getById(toCourseId(courseId));
    return new CourseDto(data);
  }

  @Put('/:courseId')
  @ApiOperation({ operationId: 'updateCourse' })
  @ApiForbiddenResponse()
  @ApiOkResponse({ type: CourseDto })
  @UseGuards(DefaultGuard, RoleGuard)
  @RequiredRoles([CourseRole.Manager, Role.Admin])
  public async updateCourse(
    @Req() req: CurrentRequest,
    @Param('courseId', ParseIntPipe) courseId: number,
    @Body() update: UpdateCourseDto,
  ) {
    const validatedCourseId = toCourseId(courseId);
    if (!this.courseAccessService.canAccessCourseAsManager(req.user, validatedCourseId)) {
      throw new ForbiddenException('No access to edit course');
    }
    const data = await this.courseService.update(validatedCourseId, update);
    return new CourseDto(data);
  }

  @Post('/:courseId/leave')
  @ApiOperation({ operationId: 'leaveCourse' })
  @ApiBody({ type: LeaveCourseRequestDto, required: false })
  @UseGuards(DefaultGuard, RoleGuard)
  @RequiredRoles([CourseRole.Student])
  public async leaveCourse(
    @Req() req: CurrentRequest,
    @Param('courseId', ParseIntPipe) courseId: number,
    @Body() leaveCourseDto: LeaveCourseRequestDto,
  ) {
    const validatedCourseId = toCourseId(courseId);
    const studentId = req.user.courses[validatedCourseId]?.studentId;
    if (studentId) {
      await this.courseAccessService.leaveAsStudent(validatedCourseId, toStudentId(studentId), leaveCourseDto);
    }
  }

  @Post('/:courseId/rejoin')
  @ApiOperation({ operationId: 'rejoinCourse' })
  @UseGuards(DefaultGuard, RoleGuard)
  @RequiredRoles([CourseRole.Student])
  public async rejoinCourse(@Req() req: CurrentRequest, @Param('courseId', ParseIntPipe) courseId: number) {
    const validatedCourseId = toCourseId(courseId);
    const studentId = req.user.courses[validatedCourseId]?.studentId;
    if (studentId) {
      await this.courseAccessService.rejoinAsStudent(validatedCourseId, toStudentId(studentId));
    }
  }

  @Post('/:courseId/copy')
  @ApiOkResponse({ type: CourseDto })
  @ApiOperation({ operationId: 'copyCourse' })
  @ApiBody({ type: CreateCourseDto, required: true })
  @UseGuards(DefaultGuard, RoleGuard)
  @RequiredRoles([CourseRole.Manager, Role.Admin])
  public async copyCourse(@Param('courseId', ParseIntPipe) courseId: number, @Body() body: CreateCourseDto) {
    const sourceCourseId = toCourseId(courseId);
    const created = await this.courseService.create(body);
    if (!created.id) {
      throw new InternalServerErrorException('Created course has no ID');
    }
    const createdCourseId = toCourseId(created.id);
    await this.courseScheduleService.copyFromTo(sourceCourseId, createdCourseId);
    const course = await this.courseService.getById(createdCourseId);
    return new CourseDto(course);
  }
}
