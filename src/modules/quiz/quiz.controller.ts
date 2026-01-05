import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { QuizService } from './quiz.service';
import { AnswerQuizDto, AnswerResponseDto, BuyHintResponseDto } from './dto/quiz.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserEntity } from '../users/entities/user.entity';

@ApiTags('Quiz')
@Controller('quiz')
export class QuizController {
  constructor(private readonly quizService: QuizService) {}

  @Get()
  @ApiOperation({ summary: 'Get all quizzes (Public)' })
  findAll() {
    return this.quizService.findAllForUser();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('Authorization')
  @ApiOperation({ summary: 'Get quiz by ID (User view)' })
  @ApiParam({ name: 'id', type: 'string', format: 'uuid' })
  findOne(@Param('id') id: string, @CurrentUser() user: UserEntity) {
    return this.quizService.findOneForUser(id, user.id);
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
