interface Wallet {
    id: string;
    type: string;
    attributes: {
      'user-id': number;
      currency: string;
    };
  }
  