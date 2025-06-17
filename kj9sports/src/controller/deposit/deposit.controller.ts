import { Controller, Post, Param, Body, Req, Res } from '@nestjs/common';
import { DepositService } from 'src/service/deposit/deposit.service';

interface DepositPayload {
  currency: string;
  amount: number;
}

@Controller('users/:userId/wallet')
export class DepositController {
  constructor(private readonly depositService: DepositService) {}

  @Post('deposit')
  async deposit(
    @Param('userId') userId: string,
    @Body() payload: DepositPayload,
    @Req() req: Request,
  ) {
     
    return this.depositService.deposit(userId, payload);
  }
}
