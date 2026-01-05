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
import { CreateQuizDto, UpdateQuizDto, AnswerQuizDto, AnswerResponseDto, BuyHintResponseDto } from './dto/quiz.dto';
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
}

