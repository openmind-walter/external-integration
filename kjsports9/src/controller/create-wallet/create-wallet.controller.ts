import { Controller, Post, Body, Param, BadRequestException, Req, Res } from '@nestjs/common';
import { CreateWalletService } from 'src/service/create-wallet/create-wallet.service';

@Controller('wallet')
export class CreateWalletController {
  constructor(private readonly createWalletService: CreateWalletService) {}

  @Post(':userId')
  async create(
    @Param('userId') userId: string,
    @Body('currency') currency: string,
    @Req() req: Request,
  ) {
    if (!currency) {
      throw new BadRequestException('currency is required');
    }

    try {
      const result = await this.createWalletService.createWallet(Number(userId), currency);
      
      return result;
    } catch (error) {
      console.error('Error creating wallet:', error?.response?.data || error.message);
      throw new BadRequestException('Failed to create wallet');
    }
  }
}
