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
import { HintEntity } from './entities/hint.entity';
import { UserResourceEntity } from './entities/user-resource.entity';
import {
  CreateQuizDto,
  UpdateQuizDto,
  AnswerQuizDto,
  BuyHintResponseDto,
  CreateHintDto,
  UpdateHintDto,
  HintResponseDto,
} from './dto/quiz.dto';

@Injectable()
export class QuizService {
  constructor(
    @InjectRepository(QuizEntity)
    private readonly quizRepository: Repository<QuizEntity>,
    @InjectRepository(AnswerEntity)
    private readonly answerRepository: Repository<AnswerEntity>,
    @InjectRepository(UserQuizEntity)
    private readonly userQuizRepository: Repository<UserQuizEntity>,
    @InjectRepository(HintEntity)
    private readonly hintRepository: Repository<HintEntity>,
    @InjectRepository(UserResourceEntity)
    private readonly userResourceRepository: Repository<UserResourceEntity>,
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
        relations: ['answers', 'hints', 'owner'],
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

  async findAllForAdmin(): Promise<QuizEntity[]> {
    return await this.quizRepository.find({
      relations: ['answers', 'hints', 'owner'],
      order: { createdAt: 'DESC' },
    });
  }

  async findAllForUser(): Promise<QuizEntity[]> {
    const quizzes = await this.quizRepository.find({
      relations: ['answers', 'hints', 'owner'],
      order: { createdAt: 'DESC' },
    });

    return quizzes.map((quiz) => {
      quiz.answers = quiz.answers.map((answer) => {
        const { isCorrect, quizId, ...answerWithoutCorrect } = answer;
        return answerWithoutCorrect as AnswerEntity;
      });

      if (quiz.hints && quiz.hints.length > 0) {
        quiz.hints = quiz.hints.map((hint) => {
          const { text, ...hintWithoutText } = hint;
          return { ...hintWithoutText, text: null } as any;
        });
      }

      return quiz;
    });
  }

  async findOneForAdmin(id: string): Promise<QuizEntity> {
    const quiz = await this.quizRepository.findOne({
      where: { id },
      relations: ['answers', 'hints', 'owner'],
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    return quiz;
  }

  async findOneForUser(id: string, userId: string): Promise<QuizEntity> {
    const quiz = await this.quizRepository.findOne({
      where: { id },
      relations: ['answers', 'hints', 'owner'],
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    quiz.answers = quiz.answers.map((answer) => {
      const { isCorrect, quizId, ...answerWithoutCorrect } = answer;
      return answerWithoutCorrect as AnswerEntity;
    });

    let userQuiz = await this.userQuizRepository.findOne({
      where: { userId, quizId: id },
    });

    if (!userQuiz) {
      userQuiz = this.userQuizRepository.create({
        userId,
        quizId: id,
        tryCount: 0,
        isCorrect: false,
        startedAt: new Date(),
      });
      await this.userQuizRepository.save(userQuiz);
    } else if (!userQuiz.startedAt) {
      userQuiz.startedAt = new Date();
      await this.userQuizRepository.save(userQuiz);
    }

    if (quiz.hints && quiz.hints.length > 0) {
      if (userQuiz?.purchasedHintIds && userQuiz.purchasedHintIds.length > 0) {
        quiz.hints = quiz.hints.map((hint) => {
          const isPurchased = userQuiz.purchasedHintIds?.includes(hint.id);
          if (!isPurchased) {
            const { text, ...hintWithoutText } = hint;
            return { ...hintWithoutText, text: null } as any;
          }
          return hint;
        });
      } else {
        quiz.hints = quiz.hints.map((hint) => {
          const { text, ...hintWithoutText } = hint;
          return { ...hintWithoutText, text: null } as any;
        });
      }
    }

    return quiz;
  }

  async findOne(id: string, userId?: string): Promise<QuizEntity> {
    if (userId) {
      return this.findOneForUser(id, userId);
    }
    return this.findOneForAdmin(id);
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
        relations: ['answers', 'hints', 'owner'],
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
        startedAt: new Date(),
      });
    }

    if (userQuiz.isCorrect) {
      throw new ConflictException('You have already answered this quiz correctly');
    }

    if (quiz.maxTryCount && userQuiz.tryCount >= quiz.maxTryCount) {
      throw new ConflictException('Maximum try count reached');
    }

    if (quiz.time && userQuiz.startedAt) {
      const elapsedTime = Math.floor((new Date().getTime() - userQuiz.startedAt.getTime()) / 1000);
      if (elapsedTime > quiz.time) {
        throw new ConflictException('Time limit exceeded');
      }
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

  async buyHint(quizId: string, hintId: string, userId: string): Promise<BuyHintResponseDto> {
    const quiz = await this.quizRepository.findOne({
      where: { id: quizId },
      relations: ['hints'],
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    if (!quiz.hints || quiz.hints.length === 0) {
      throw new NotFoundException('No hints available for this quiz');
    }

    const hint = quiz.hints.find((h) => h.id === hintId);
    if (!hint) {
      throw new NotFoundException('Hint not found');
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
        purchasedHintIds: [],
      });
    }

    if (userQuiz.purchasedHintIds?.includes(hintId)) {
      throw new ConflictException('Hint already purchased');
    }

    if (hint.amount <= 0) {
      throw new BadRequestException('Invalid hint price');
    }

    let userResource = await this.userResourceRepository.findOne({
      where: { userId, resourceType: hint.resourceType },
    });

    if (!userResource) {
      userResource = this.userResourceRepository.create({
        userId,
        resourceType: hint.resourceType,
        amount: 0,
      });
    }

    if (userResource.amount < hint.amount) {
      throw new BadRequestException('Insufficient resources');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      userResource.amount -= hint.amount;
      await queryRunner.manager.save(userResource);

      if (!userQuiz.purchasedHintIds) {
        userQuiz.purchasedHintIds = [];
      }
      userQuiz.purchasedHintIds.push(hintId);
      await queryRunner.manager.save(userQuiz);

      await queryRunner.commitTransaction();

      return {
        message: 'Hint purchased successfully',
        hintText: hint.text,
        remainingAmount: userResource.amount,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async createHint(quizId: string, createHintDto: CreateHintDto): Promise<HintResponseDto> {
    const quiz = await this.quizRepository.findOne({
      where: { id: quizId },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    const hint = this.hintRepository.create({
      name: createHintDto.name,
      text: createHintDto.text,
      price: createHintDto.price ?? null,
      resourceType: createHintDto.resourceType,
      amount: createHintDto.amount,
      quizId,
    });

    const savedHint = await this.hintRepository.save(hint);

    return {
      id: savedHint.id,
      name: savedHint.name,
      text: savedHint.text,
      price: savedHint.price,
      resourceType: savedHint.resourceType,
      amount: savedHint.amount,
      quizId: savedHint.quizId,
    };
  }

  async findAllHints(quizId: string): Promise<HintResponseDto[]> {
    const quiz = await this.quizRepository.findOne({
      where: { id: quizId },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    const hints = await this.hintRepository.find({
      where: { quizId },
      order: { createdAt: 'ASC' },
    });

    return hints.map((hint) => ({
      id: hint.id,
      name: hint.name,
      text: hint.text,
      price: hint.price,
      resourceType: hint.resourceType,
      amount: hint.amount,
      quizId: hint.quizId,
    }));
  }

  async findOneHint(quizId: string, hintId: string): Promise<HintResponseDto> {
    const quiz = await this.quizRepository.findOne({
      where: { id: quizId },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    const hint = await this.hintRepository.findOne({
      where: { id: hintId, quizId },
    });

    if (!hint) {
      throw new NotFoundException('Hint not found');
    }

    return {
      id: hint.id,
      name: hint.name,
      text: hint.text,
      price: hint.price,
      resourceType: hint.resourceType,
      amount: hint.amount,
      quizId: hint.quizId,
    };
  }

  async updateHint(quizId: string, hintId: string, updateHintDto: UpdateHintDto): Promise<HintResponseDto> {
    const quiz = await this.quizRepository.findOne({
      where: { id: quizId },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    const hint = await this.hintRepository.findOne({
      where: { id: hintId, quizId },
    });

    if (!hint) {
      throw new NotFoundException('Hint not found');
    }

    Object.assign(hint, updateHintDto);
    const updatedHint = await this.hintRepository.save(hint);

    return {
      id: updatedHint.id,
      name: updatedHint.name,
      text: updatedHint.text,
      price: updatedHint.price,
      resourceType: updatedHint.resourceType,
      amount: updatedHint.amount,
      quizId: updatedHint.quizId,
    };
  }

  async removeHint(quizId: string, hintId: string): Promise<void> {
    const quiz = await this.quizRepository.findOne({
      where: { id: quizId },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    const hint = await this.hintRepository.findOne({
      where: { id: hintId, quizId },
    });

    if (!hint) {
      throw new NotFoundException('Hint not found');
    }

    await this.hintRepository.remove(hint);
  }
}

