export interface TransactionEvent {
  status: string;
  timestamp: string; // ISO
  payload?: any;
}

export interface TransactionRecord {
  transactionId: string;
  latestStatus: string;
  history: TransactionEvent[];
  lastUpdated: string;
  payload?: any;
}
