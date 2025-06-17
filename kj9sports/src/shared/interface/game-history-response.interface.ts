export interface GameRound {
    id: string;
    type: 'round';
    attributes: {
      'user-id': string;
      'round-id': string;
      'round-start-time': string;
      'round-end-time': string;
      'sum-of-bets': string;
      'sum-of-wins': string;
      'currency': string;
      'provider': string;
      'game-type': string;
    };
  }
  
  export interface GameHistoryResponse {
    data: GameRound[];
  }
  