import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';
import { QuizEntity } from './quiz.entity';
import { ResourceType } from '../enums/resource-type.enum';

@Entity('hints')
export class HintEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text' })
  text: string;

  @Column({ type: 'integer', nullable: true })
  price: number | null;

  @Column({
    type: 'enum',
    enum: ResourceType,
    name: 'resource_type',
  })
  resourceType: ResourceType;

  @Column({ type: 'integer' })
  amount: number;

  @Column({ name: 'quiz_id' })
  quizId: string;

  @ManyToOne(() => QuizEntity, (quiz) => quiz.hints, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'quiz_id' })
  quiz: QuizEntity;

  @CreateDateColumn()
  createdAt: Date;
}

