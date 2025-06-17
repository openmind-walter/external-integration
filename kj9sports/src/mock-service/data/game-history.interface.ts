import { GameRound } from 'src/shared/interface/game-history-response.interface';

export class GameRoundSampleData {
  static getSampleRounds(): GameRound[] {
    return [
      {
        id: 'evenbet-123-USD',
        type: 'round',
        attributes: {
          'user-id': '123',
          'round-id': '123',
          'round-start-time': '2024-05-01 12:00:00',
          'round-end-time': '2024-05-01 12:02:00',
          'sum-of-bets': '10',
          'sum-of-wins': '25',
          currency: 'USD',
          provider: 'evenbet',
          'game-type': 'poker',
        },
      }
     
    ];
  }
}
