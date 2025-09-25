# NestJS Crypto Transactions Service

A simple in-memory NestJS service to ingest and maintain transaction state and history.  
Transactions follow the lifecycle:

Initiated → InMemPool → Processing → InCompliance → Complete

Multiple events for the same transaction may arrive out of order — this service reorders them by timestamp and keeps both the latest status and the full history.

---

## Endpoints

- POST /transactions – upsert a transaction event (JSON body)  
- GET /transactions/:id – get current state for a transaction  
- GET /transactions/:id/history – get full state history  
- GET /transactions – list all transactions with their current statuses  

---

## Running the Project

1. Install dependencies  
   npm install  

2. Start the NestJS API  
   npm run start:dev  

The API will run at:  
http://localhost:3000  

At this point, the service is running but the in-memory store is empty until you add data.

---

## Processing CSV Data

Your project includes a data.csv file in the root folder. It must follow this structure:

TransactionId,FromAddress,ToAddress,TokenName,Amount,Status

### Example data.csv
TransactionId,FromAddress,ToAddress,TokenName,Amount,Status  
0xc817643232e94aec05b910aaa536dc5718299a089d6ec517a2706715b8f148a8,0xEf6aE5F5108d210CB45fc8d50c07689374B3b2b2,0xaB51d4a8DA4d981dfca0Bf64aEE96054B0D7C23e,USDC,1000.11,Initiated  
0xc817643232e94aec05b910aaa536dc5718299a089d6ec517a2706715b8f148a8,0xEf6aE5F5108d210CB45fc8d50c07689374B3b2b2,0xaB51d4a8DA4d981dfca0Bf64aEE96054B0D7C23e,USDC,1000.11,InMemPool  
0xc817643232e94aec05b910aaa536dc5718299a089d6ec517a2706715b8f148a8,0xEf6aE5F5108d210CB45fc8d50c07689374B3b2b2,0xaB51d4a8DA4d981dfca0Bf64aEE96054B0D7C23e,USDC,1000.11,Processing  
0xc817643232e94aec05b910aaa536dc5718299a089d6ec517a2706715b8f148a8,0xEf6aE5F5108d210CB45fc8d50c07689374B3b2b2,0xaB51d4a8DA4d981dfca0Bf64aEE96054B0D7C23e,USDC,1000.11,InCompliance  
0xc817643232e94aec05b910aaa536dc5718299a089d6ec517a2706715b8f148a8,0xEf6aE5F5108d210CB45fc8d50c07689374B3b2b2,0xaB51d4a8DA4d981dfca0Bf64aEE96054B0D7C23e,USDC,1000.11,Complete  

3. Load data into the service  
   npm run process-data  

This script will:  
- Read data.csv  
- POST each row to the API (/transactions)  
- Build transaction histories in memory  

You should see output like:  
Parsed 23 rows  
Posted 0xc81764... -> 201  
Posted 0x0667ee... -> 201  

---

## Example API Usage

### List all transactions
curl http://localhost:3000/transactions  

### Get a transaction by ID
curl http://localhost:3000/transactions/0xc817643232e94aec05b910aaa536dc5718299a089d6ec517a2706715b8f148a8  

### Get full history
curl http://localhost:3000/transactions/0xc817643232e94aec05b910aaa536dc5718299a089d6ec517a2706715b8f148a8/history  

### Insert manually
curl -X POST http://localhost:3000/transactions -H "Content-Type: application/json" -d '{"transactionId":"tx99","fromAddress":"0x111","toAddress":"0x222","tokenName":"ETH","amount":"2.5","status":"Initiated"}'  

---

## Notes

- This demo uses an in-memory store → all data resets when the server restarts.  
- For production you would:  
  - Use a database (Postgres, Cassandra, or an event store)  
  - Add authentication, validation, and monitoring  
  - Use a decimal library for precise handling of Amount  
  - Document the API with Swagger/OpenAPI  
