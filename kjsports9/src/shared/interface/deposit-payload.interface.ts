interface DepositPayload {
  currency: string;
  amount: number;
  externalTransactionId?: string;
}