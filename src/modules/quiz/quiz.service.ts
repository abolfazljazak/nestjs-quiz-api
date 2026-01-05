import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { QuizEntity } from './entities/quiz.entity';
import { AnswerEntity } from './entities/answer.entity';
import { UserQuizEntity } from './entities/user-quiz.entity';
import { CreateQuizDto, UpdateQuizDto, AnswerQuizDto } from './dto/quiz.dto';

@Injectable()
export class QuizService {
  constructor(
    @InjectRepository(QuizEntity)
    private readonly quizRepository: Repository<QuizEntity>,
    @InjectRepository(AnswerEntity)
    private readonly answerRepository: Repository<AnswerEntity>,
    @InjectRepository(UserQuizEntity)
    private readonly userQuizRepository: Repository<UserQuizEntity>,
    private readonly dataSource: DataSource,
  ) {}

  async create(createQuizDto: CreateQuizDto, ownerId: string): Promise<QuizEntity> {
    if (!createQuizDto.answers || createQuizDto.answers.length < 2) {
      throw new BadRequestException('At least 2 answers are required');
    }

    const hasCorrectAnswer = createQuizDto.answers.some((answer) => answer.isCorrect);
    if (!hasCorrectAnswer) {
      throw new BadRequestException('At least one answer must be correct');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const quiz = this.quizRepository.create({
        name: createQuizDto.name,
        question: createQuizDto.question,
        ownerId,
        time: createQuizDto.time,
        difficultyLevel: createQuizDto.difficultyLevel,
        maxTryCount: createQuizDto.maxTryCount,
      });

      const savedQuiz = await queryRunner.manager.save(quiz);

      const answers = createQuizDto.answers.map((answerDto) =>
        this.answerRepository.create({
          text: answerDto.text,
          isCorrect: answerDto.isCorrect,
          quizId: savedQuiz.id,
        }),
      );

      await queryRunner.manager.save(answers);

      await queryRunner.commitTransaction();

      const result = await this.quizRepository.findOne({
        where: { id: savedQuiz.id },
        relations: ['answers'],
      });

      if (!result) {
        throw new NotFoundException('Quiz not found');
      }

      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(): Promise<QuizEntity[]> {
    const quizzes = await this.quizRepository.find({
      relations: ['answers', 'owner'],
      order: { createdAt: 'DESC' },
    });

    return quizzes.map((quiz) => {
      quiz.answers = quiz.answers.map((answer) => {
        const { isCorrect, ...answerWithoutCorrect } = answer;
        return answerWithoutCorrect as AnswerEntity;
      });
      return quiz;
    });
  }

  async findOne(id: string, userId?: string): Promise<QuizEntity> {
    const quiz = await this.quizRepository.findOne({
      where: { id },
      relations: ['answers', 'owner'],
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    if (userId) {
      quiz.answers = quiz.answers.map((answer) => {
        const { isCorrect, ...answerWithoutCorrect } = answer;
        return answerWithoutCorrect as AnswerEntity;
      });
    }

    return quiz;
  }

  async update(id: string, updateQuizDto: UpdateQuizDto, ownerId: string): Promise<QuizEntity> {
    const quiz = await this.quizRepository.findOne({
      where: { id, ownerId },
      relations: ['answers'],
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    if (updateQuizDto.answers) {
      if (updateQuizDto.answers.length < 2) {
        throw new BadRequestException('At least 2 answers are required');
      }

      const hasCorrectAnswer = updateQuizDto.answers.some((answer) => answer.isCorrect);
      if (!hasCorrectAnswer) {
        throw new BadRequestException('At least one answer must be correct');
      }
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      if (updateQuizDto.name) quiz.name = updateQuizDto.name;
      if (updateQuizDto.question) quiz.question = updateQuizDto.question;
      if (updateQuizDto.time !== undefined) quiz.time = updateQuizDto.time;
      if (updateQuizDto.difficultyLevel !== undefined)
        quiz.difficultyLevel = updateQuizDto.difficultyLevel;
      if (updateQuizDto.maxTryCount !== undefined) quiz.maxTryCount = updateQuizDto.maxTryCount;

      await queryRunner.manager.save(quiz);

      if (updateQuizDto.answers) {
        await queryRunner.manager.delete(AnswerEntity, { quizId: id });

        const answers = updateQuizDto.answers.map((answerDto) =>
          this.answerRepository.create({
            text: answerDto.text,
            isCorrect: answerDto.isCorrect,
            quizId: id,
          }),
        );

        await queryRunner.manager.save(answers);
      }

      await queryRunner.commitTransaction();

      const result = await this.quizRepository.findOne({
        where: { id },
        relations: ['answers'],
      });

      if (!result) {
        throw new NotFoundException('Quiz not found');
      }

      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async remove(id: string, ownerId: string): Promise<void> {
    const quiz = await this.quizRepository.findOne({
      where: { id, ownerId },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    await this.userQuizRepository.delete({ quizId: id });

    await this.quizRepository.remove(quiz);
  }

  async answerQuiz(
    quizId: string,
    answerDto: AnswerQuizDto,
    userId: string,
  ): Promise<{ result: boolean; message: string }> {
    const quiz = await this.quizRepository.findOne({
      where: { id: quizId },
      relations: ['answers'],
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    let userQuiz = await this.userQuizRepository.findOne({
      where: { userId, quizId },
    });

    if (!userQuiz) {
      userQuiz = this.userQuizRepository.create({
        userId,
        quizId,
        tryCount: 0,
        isCorrect: false,
      });
    }

    if (userQuiz.isCorrect) {
      throw new ConflictException('You have already answered this quiz correctly');
    }

    if (quiz.maxTryCount && userQuiz.tryCount >= quiz.maxTryCount) {
      throw new ConflictException('Maximum try count reached');
    }

    const selectedAnswer = quiz.answers.find((answer) => answer.id === answerDto.answerId);
    if (!selectedAnswer) {
      throw new NotFoundException('Answer not found');
    }

    const isCorrect = selectedAnswer.isCorrect;

    userQuiz.tryCount += 1;
    if (isCorrect) {
      userQuiz.isCorrect = true;
    }

    await this.userQuizRepository.save(userQuiz);

    return {
      result: isCorrect,
      message: isCorrect ? 'Your answer is correct' : 'Your answer is incorrect',
    };
  }
}

