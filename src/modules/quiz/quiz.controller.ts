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
  AnswerQuizDto,
  AnswerResponseDto,
  BuyHintResponseDto,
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

@ApiTags('Quiz')
@Controller('quiz')
export class QuizController {
  constructor(private readonly quizService: QuizService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('Authorization')
  @ApiOperation({ summary: 'Create quiz (Admin only)' })
  @ApiBody({ type: CreateQuizDto })
  async create(
    @Body() createQuizDto: CreateQuizDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.quizService.create(createQuizDto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all quizzes' })
  findAll() {
    return this.quizService.findAll();
  }

  @Post(':id/answer')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('Authorization')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Answer quiz' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiBody({ type: AnswerQuizDto })
  async answerQuiz(
    @Param('id') id: string,
    @Body() answerDto: AnswerQuizDto,
    @CurrentUser() user: UserEntity,
  ): Promise<AnswerResponseDto> {
    return this.quizService.answerQuiz(id, answerDto, user.id);
  }

  @Post(':id/buy-hint/:hintId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('Authorization')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Buy hint' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiParam({ name: 'hintId', type: 'string', format: 'uuid' })
  async buyHint(
    @Param('id') id: string,
    @Param('hintId') hintId: string,
    @CurrentUser() user: UserEntity,
  ): Promise<BuyHintResponseDto> {
    return this.quizService.buyHint(id, hintId, user.id);
  }

  @Post(':id/hints')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('Authorization')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create hint (Admin only)' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiBody({ type: CreateHintDto })
  async createHint(
    @Param('id') id: string,
    @Body() createHintDto: CreateHintDto,
  ): Promise<HintResponseDto> {
    return this.quizService.createHint(id, createHintDto);
  }

  @Get(':id/hints')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('Authorization')
  @ApiOperation({ summary: 'Get all hints for a quiz (Admin only)' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async findAllHints(@Param('id') id: string): Promise<HintResponseDto[]> {
    return this.quizService.findAllHints(id);
  }

  @Get(':id/hints/:hintId')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('Authorization')
  @ApiOperation({ summary: 'Get hint by ID (Admin only)' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiParam({ name: 'hintId', type: 'string', format: 'uuid' })
  async findOneHint(
    @Param('id') id: string,
    @Param('hintId') hintId: string,
  ): Promise<HintResponseDto> {
    return this.quizService.findOneHint(id, hintId);
  }

  @Put(':id/hints/:hintId')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('Authorization')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update hint (Admin only)' })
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
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('Authorization')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete hint (Admin only)' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  @ApiParam({ name: 'hintId', type: 'string', format: 'uuid' })
  async removeHint(@Param('id') id: string, @Param('hintId') hintId: string): Promise<void> {
    return this.quizService.removeHint(id, hintId);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('Authorization')
  @ApiOperation({ summary: 'Get quiz by ID' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  findOne(@Param('id') id: string, @CurrentUser() user: UserEntity) {
    return this.quizService.findOne(id, user.id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('Authorization')
  @ApiOperation({ summary: 'Update quiz (Admin only)' })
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
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('Authorization')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete quiz (Admin only)' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  async remove(@Param('id') id: string, @CurrentUser() user: UserEntity) {
    return this.quizService.remove(id, user.id);
  }
}

