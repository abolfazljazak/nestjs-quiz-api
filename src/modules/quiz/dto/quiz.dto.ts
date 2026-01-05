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
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ResourceType } from '../enums/resource-type.enum';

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

export class CreateHintDto {
  @ApiProperty({ example: 'Hint 1' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Think about basic addition' })
  @IsString()
  @IsNotEmpty()
  text: string;

  @ApiPropertyOptional({ example: 10 })
  @IsNumber()
  @IsOptional()
  @Min(0)
  price?: number;

  @ApiProperty({ enum: ResourceType, example: ResourceType.COIN })
  @IsEnum(ResourceType)
  @IsNotEmpty()
  resourceType: ResourceType;

  @ApiProperty({ example: 10 })
  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  amount: number;
}

export class UpdateHintDto {
  @ApiPropertyOptional({ example: 'Hint 1' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ example: 'Think about basic addition' })
  @IsString()
  @IsOptional()
  text?: string;

  @ApiPropertyOptional({ example: 10 })
  @IsNumber()
  @IsOptional()
  @Min(0)
  price?: number;

  @ApiPropertyOptional({ enum: ResourceType, example: ResourceType.COIN })
  @IsEnum(ResourceType)
  @IsOptional()
  resourceType?: ResourceType;

  @ApiPropertyOptional({ example: 10 })
  @IsNumber()
  @IsOptional()
  @Min(0)
  amount?: number;
}

export class HintResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ example: 'Hint 1' })
  name: string;

  @ApiProperty({ example: 'Think about basic addition' })
  text: string;

  @ApiPropertyOptional({ example: 10 })
  price?: number | null;

  @ApiProperty({ enum: ResourceType, example: ResourceType.COIN })
  resourceType: ResourceType;

  @ApiProperty({ example: 10 })
  amount: number;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  quizId: string;
}

