import {
  Entity,
  Column,
  OneToMany,
  ManyToOne,
  JoinColumn,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { AnswerEntity } from './answer.entity';
import { HintEntity } from './hint.entity';
import { UserEntity } from '../../users/entities/user.entity';

@Entity('quizzes')
export class QuizEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text' })
  question: string;

  @Column({ name: 'owner_id' })
  ownerId: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'owner_id' })
  owner: UserEntity;

  @Column({ type: 'integer', nullable: true })
  time: number | null;

  @Column({ name: 'difficulty_level', type: 'integer', nullable: true })
  difficultyLevel: number | null;

  @Column({ name: 'max_try_count', type: 'integer', nullable: true })
  maxTryCount: number | null;

  @OneToMany(() => AnswerEntity, (answer) => answer.quiz, {
    cascade: true,
  })
  answers: AnswerEntity[];

  @OneToMany(() => HintEntity, (hint) => hint.quiz, {
    cascade: true,
  })
  hints: HintEntity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

