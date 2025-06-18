interface DepositTransaction {
  id: string; 
  type: 'transaction';
  attributes: {
    currency: string;
    amount: number;
  };
}