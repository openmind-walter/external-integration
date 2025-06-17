import { GameHistoryResponse } from "src/shared/interface/game-history-response.interface";
import { GameRoundSampleData } from "./data/game-history.interface";
import { Injectable } from "@nestjs/common";


@Injectable()
export class MockGameHistoryService {
  async getUserGameHistory(userId: number): Promise<GameHistoryResponse> {
    return {
      data: GameRoundSampleData.getSampleRounds().filter(
        round => round.attributes['user-id'] === userId.toString(),
      ),
    };
  }
}
