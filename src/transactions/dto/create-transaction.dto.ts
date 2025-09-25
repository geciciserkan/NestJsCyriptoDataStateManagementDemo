import { IsString, IsOptional } from 'class-validator';

export class CreateTransactionDto {
  @IsString()
  transactionId!: string;

  @IsString()
  fromAddress!: string;

  @IsString()
  toAddress!: string;

  @IsString()
  tokenName!: string;

  // keep as string to preserve precision
  @IsString()
  amount!: string;

  @IsString()
  status!: string;

  @IsOptional()
  @IsString()
  timestamp?: string;
}