import {
  Controller,
  Get,
  Query,
  HttpException,
  HttpStatus,
  Post,
  Body,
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


  @Post("/auto")
  async withdrawOnTabClosed(@Body() body: WithdrawPayload) {
    const { userId, sessionId } = body;
    console.log(`request from closed tab recieved with sessionId ${sessionId} and userID ${userId}`)
    if (!userId || !sessionId) {
      throw new HttpException('Missing required parameters', HttpStatus.BAD_REQUEST);
    }

    return this.withdrawService.withdraw({ userId, sessionId });
  }
}
