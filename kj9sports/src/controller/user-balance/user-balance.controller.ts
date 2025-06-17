import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { UserBalanceService } from 'src/service/user-balance/user-balance.service';

@Controller('balance')
export class UserBalanceController {
  constructor(private readonly userBalanceService: UserBalanceService) {}

  @Get()
  async getBalance(
    @Query('userId') userId: string,
    @Query('is-first-login') isFirstLogin: string, 
    @Query('currency') currency?: string
  
  ): Promise<any> {
    if (!userId) {
      throw new BadRequestException('userId is required');
    }
    if(!currency){
      currency="PLAY"
    }
    const balance = await this.userBalanceService.getUserBalance(userId, currency, isFirstLogin);
    return balance;
  }
}
