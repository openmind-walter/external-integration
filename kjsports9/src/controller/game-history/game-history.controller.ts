import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { GameHistoryService } from 'src/service/game-history/game-history.service';
import { GameHistoryResponse } from 'src/shared/interface/game-history-response.interface';
import { VendorTransactionPayload } from 'src/shared/interface/vendor-transaction.interface';

@Controller('game-history')
export class GameHistoryController {
  constructor(private readonly gameHistoryService: GameHistoryService) {}

  @Get()
  async getHistory(
    @Query('userId') userId: string,
    @Query() query: any,
  ): Promise<GameHistoryResponse> {
    
    return this.gameHistoryService.getUserGameHistory(userId, query);
  }

}
