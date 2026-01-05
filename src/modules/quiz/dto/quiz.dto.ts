import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsArray,
  ValidateNested,
  IsOptional,
  IsNumber,
  Min,
  IsBoolean,
  IsUUID,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAnswerDto {
  @ApiProperty({ example: 'Option 1' })
  @IsString()
  @IsNotEmpty()
  text: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  isCorrect: boolean;
}

export class CreateQuizDto {
  @ApiProperty({ example: 'Basic Math Quiz' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'What is 2 + 2?' })
  @IsString()
  @IsNotEmpty()
  question: string;

  @ApiPropertyOptional({ example: 60 })
  @IsNumber()
  @IsOptional()
  @Min(0)
  time?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsNumber()
  @IsOptional()
  @Min(-1)
  difficultyLevel?: number;

  @ApiPropertyOptional({ example: 3 })
  @IsNumber()
  @IsOptional()
  @Min(1)
  maxTryCount?: number;

  @ApiProperty({ type: [CreateAnswerDto], description: 'At least 2 answers required, one must be correct' })
  @IsArray()
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => CreateAnswerDto)
  answers: CreateAnswerDto[];
}

export class UpdateQuizDto {
  @ApiPropertyOptional({ example: 'Basic Math Quiz' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ example: 'What is 2 + 2?' })
  @IsString()
  @IsOptional()
  question?: string;

  @ApiPropertyOptional({ example: 60 })
  @IsNumber()
  @IsOptional()
  @Min(0)
  time?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsNumber()
  @IsOptional()
  @Min(-1)
  difficultyLevel?: number;

  @ApiPropertyOptional({ example: 3 })
  @IsNumber()
  @IsOptional()
  @Min(1)
  maxTryCount?: number;

  @ApiPropertyOptional({ type: [CreateAnswerDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateAnswerDto)
  @IsOptional()
  answers?: CreateAnswerDto[];
}

export class AnswerQuizDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000', description: 'Answer ID' })
  @IsUUID()
  @IsNotEmpty()
  answerId: string;
}

export class AnswerResponseDto {
  @ApiProperty({ example: true })
  result: boolean;

  @ApiProperty({ example: 'Your answer is correct' })
  message: string;
}

export class BuyHintResponseDto {
  @ApiProperty({ example: 'Hint purchased successfully' })
  message: string;

  @ApiProperty({ example: 'This is the hint text' })
  hintText: string;

  @ApiProperty({ example: 50 })
  remainingAmount: number;
}

