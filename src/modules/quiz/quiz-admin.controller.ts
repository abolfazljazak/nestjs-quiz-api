import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { QuizService } from './quiz.service';
import {
  CreateQuizDto,
  UpdateQuizDto,
  CreateHintDto,
  UpdateHintDto,
  HintResponseDto,
} from './dto/quiz.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RoleGuard } from '../auth/guards/role.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserEntity } from '../users/entities/user.entity';
import { UserRole } from '../users/enums/user-role.enum';

@ApiTags('Quiz Admin')
@Controller('admin/quiz')
@UseGuards(JwtAuthGuard, RoleGuard)
@Roles(UserRole.ADMIN)
@ApiBearerAuth('Authorization')
export class QuizAdminController {
  constructor(private readonly quizService: QuizService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create quiz' })
  @ApiBody({ type: CreateQuizDto })
  async create(
    @Body() createQuizDto: CreateQuizDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.quizService.create(createQuizDto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all quizzes (Admin view)' })
  findAll() {
    return this.quizService.findAllForAdmin();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get quiz by ID (Admin view)' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  findOne(@Param('id') id: string) {
    return this.quizService.findOneForAdmin(id);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update quiz' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiBody({ type: UpdateQuizDto })
  async update(
    @Param('id') id: string,
    @Body() updateQuizDto: UpdateQuizDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.quizService.update(id, updateQuizDto, user.id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete quiz' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async remove(@Param('id') id: string, @CurrentUser() user: UserEntity) {
    return this.quizService.remove(id, user.id);
  }

  @Post(':id/hints')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create hint' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiBody({ type: CreateHintDto })
  async createHint(
    @Param('id') id: string,
    @Body() createHintDto: CreateHintDto,
  ): Promise<HintResponseDto> {
    return this.quizService.createHint(id, createHintDto);
  }

  @Get(':id/hints')
  @ApiOperation({ summary: 'Get all hints for a quiz' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async findAllHints(@Param('id') id: string): Promise<HintResponseDto[]> {
    return this.quizService.findAllHints(id);
  }

  @Get(':id/hints/:hintId')
  @ApiOperation({ summary: 'Get hint by ID' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiParam({ name: 'hintId', type: 'string', format: 'uuid' })
  async findOneHint(
    @Param('id') id: string,
    @Param('hintId') hintId: string,
  ): Promise<HintResponseDto> {
    return this.quizService.findOneHint(id, hintId);
  }

  @Put(':id/hints/:hintId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update hint' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiParam({ name: 'hintId', type: 'string', format: 'uuid' })
  @ApiBody({ type: UpdateHintDto })
  async updateHint(
    @Param('id') id: string,
    @Param('hintId') hintId: string,
    @Body() updateHintDto: UpdateHintDto,
  ): Promise<HintResponseDto> {
    return this.quizService.updateHint(id, hintId, updateHintDto);
  }

  @Delete(':id/hints/:hintId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete hint' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiParam({ name: 'hintId', type: 'string', format: 'uuid' })
  async removeHint(@Param('id') id: string, @Param('hintId') hintId: string): Promise<void> {
    return this.quizService.removeHint(id, hintId);
  }
}

