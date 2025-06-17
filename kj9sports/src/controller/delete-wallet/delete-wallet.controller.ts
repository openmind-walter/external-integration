import { Controller, Delete, Param, Query, BadRequestException, Req, Res } from '@nestjs/common';
import { DeleteWalletService } from 'src/service/delete-wallet/delete-wallet.service';

@Controller('wallet')
export class DeleteWalletController {
  constructor(private readonly deleteWalletService: DeleteWalletService) {}

  @Delete(':userId')
  async deleteWallet(
    @Param('userId') userIdParam: string,
    @Query('currency') currency: string,
    @Req() req: Request,
  ) {
    const userId = Number(userIdParam);
    if (isNaN(userId)) {
      throw new BadRequestException('userId must be a number');
    }
    if (!currency) {
      throw new BadRequestException('currency is required');
    }

    return this.deleteWalletService.deleteWallet(userId, currency);
  }
}
