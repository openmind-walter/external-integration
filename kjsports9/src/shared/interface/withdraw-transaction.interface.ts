export interface WithdrawTransaction {
    id: string;
    type: 'transaction';
    attributes: {
      currency: string;
      amount: number;
    };
  }

  export interface WithdrawPayload {
    userId: string;
    currency: string;
   
  }