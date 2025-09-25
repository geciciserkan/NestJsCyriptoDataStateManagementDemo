import { Injectable } from '@nestjs/common';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionRecord, TransactionEvent } from './interfaces';

@Injectable()
export class TransactionsService {
  private store: Map<string, TransactionRecord> = new Map();

  upsertTransaction(dto: CreateTransactionDto) {
    const id = dto.transactionId;
    const ts = dto.timestamp ? new Date(dto.timestamp).toISOString() : new Date().toISOString();

    const event: TransactionEvent = {
      status: dto.status,
      timestamp: ts,
      payload: {
        fromAddress: dto.fromAddress,
        toAddress: dto.toAddress,
        tokenName: dto.tokenName,
        amount: dto.amount
      }
    };

    const existing = this.store.get(id);
    if (!existing) {
      const record: TransactionRecord = {
        transactionId: id,
        latestStatus: dto.status,
        history: [event],
        lastUpdated: ts,
        payload: event.payload
      };
      this.store.set(id, record);
      return record;
    }

    existing.history.push(event);
    existing.history.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    const latest = existing.history[existing.history.length - 1];
    existing.latestStatus = latest.status;
    existing.lastUpdated = latest.timestamp;
    existing.payload = event.payload;

    this.store.set(id, existing);
    return existing;
  }

  getTransaction(id: string): TransactionRecord | undefined {
    const rec = this.store.get(id);
    if (!rec) return undefined;
    rec.history.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    const latest = rec.history[rec.history.length - 1];
    rec.latestStatus = latest.status;
    rec.lastUpdated = latest.timestamp;
    return rec;
  }

  getHistory(id: string) {
    const rec = this.getTransaction(id);
    return rec ? rec.history : undefined;
  }

  listAllStatuses() {
    const arr: { transactionId: string; status: string; lastUpdated: string }[] = [];
    for (const [id, rec] of this.store.entries()) {
      arr.push({ transactionId: id, status: rec.latestStatus, lastUpdated: rec.lastUpdated });
    }
    return arr;
  }

  bulkIngest(dtos: CreateTransactionDto[]) {
    return dtos.map(d => this.upsertTransaction(d));
  }
}
