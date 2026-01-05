import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuizService } from './quiz.service';
import { QuizController } from './quiz.controller';
import { QuizAdminController } from './quiz-admin.controller';
import { QuizEntity } from './entities/quiz.entity';
import { AnswerEntity } from './entities/answer.entity';
import { UserQuizEntity } from './entities/user-quiz.entity';
import { HintEntity } from './entities/hint.entity';
import { UserResourceEntity } from './entities/user-resource.entity';
import { UsersModule } from '../users/users.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      QuizEntity,
      AnswerEntity,
      UserQuizEntity,
      HintEntity,
      UserResourceEntity,
    ]),
    UsersModule,
    AuthModule,
  ],
  controllers: [QuizController, QuizAdminController],
  providers: [QuizService],
  exports: [QuizService],
})
export class QuizModule {}

