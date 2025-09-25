import { Controller, Post, Body, Get, Param, NotFoundException } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly svc: TransactionsService) {}

  @Post()
  upsert(@Body() dto: CreateTransactionDto) {
    return this.svc.upsertTransaction(dto);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    const rec = this.svc.getTransaction(id);
    if (!rec) throw new NotFoundException('Transaction not found');
    return rec;
  }

  @Get(':id/history')
  history(@Param('id') id: string) {
    const hist = this.svc.getHistory(id);
    if (!hist) throw new NotFoundException('Transaction not found');
    return hist;
  }

  @Get()
  listAll() {
    return this.svc.listAllStatuses();
  }
}
