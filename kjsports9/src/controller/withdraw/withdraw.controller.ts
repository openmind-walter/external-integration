import {
  Controller,
  Get,
  Query,
  HttpException,
  HttpStatus,
  Post,
} from '@nestjs/common';

import { WithdrawService } from 'src/service/withdraw/withdraw.service';
import { WithdrawPayload } from 'src/shared/interface/withdraw-transaction.interface';

@Controller('withdraw')
export class WithdrawController {
  constructor(private readonly withdrawService: WithdrawService) {}

  @Post()
  async withdraw(
    @Query('userId') userId: string,
    @Query('sessionId') sessionId: string,
  ) {
    if (!userId || !sessionId ) {
      throw new HttpException('Missing required parameters', HttpStatus.BAD_REQUEST);
    }

    const payload:WithdrawPayload = {
      userId,
      sessionId,
    };

    return this.withdrawService.withdraw(payload);
  }
}
