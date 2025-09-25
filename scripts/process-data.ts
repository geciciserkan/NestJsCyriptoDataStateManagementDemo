import fs from 'fs';
import path from 'path';
import axios from 'axios';

const CSV_PATH = path.resolve(process.cwd(), 'data.csv');
const BASE = 'http://localhost:3000/transactions';

function parseCsv(content: string) {
  const lines = content.split(/\r?\n/).filter(l => l.trim().length > 0);
  const header = lines.shift()!.split(',').map(h => h.trim());
  return lines.map(line => {
    const parts = line.split(',');
    const obj: any = {};
    for (let i = 0; i < header.length; i++) {
      obj[header[i]] = (parts[i] || '').trim();
    }
    return obj;
  });
}

async function main() {
  if (!fs.existsSync(CSV_PATH)) {
    console.error('CSV not found at', CSV_PATH);
    process.exit(1);
  }
  const raw = fs.readFileSync(CSV_PATH, 'utf8');
  const rows = parseCsv(raw);
  console.log(`Parsed ${rows.length} rows`);

  for (const row of rows) {
    const dto = {
      transactionId: row.TransactionId || row.transactionId || row.txid || row.id,
      fromAddress: row.FromAddress || row.from || row.fromAddress,
      toAddress: row.ToAddress || row.to || row.toAddress,
      tokenName: row.TokenName || row.token || row.symbol,
      amount: row.Amount || row.amount || '0',
      status: row.Status || row.status || 'Initiated',
      timestamp: row.Timestamp || row.timestamp || undefined
    };

    try {
      const r = await axios.post(BASE, dto);
      console.log('Posted', dto.transactionId, '->', r.status);
    } catch (err: any) {
      console.error('Failed to post', dto.transactionId, err?.message || err);
    }
  }
}

main().catch(err => console.error(err));
