import { Controller, Get } from '@nestjs/common';
import { WalletInfoService } from 'src/service/wallet-info/wallet-info.service';

@Controller('wallets')
export class WalletInfoController {
  constructor(private readonly walletInfoService: WalletInfoService) {}

  @Get()
  async getUserWallets() {
    return this.walletInfoService.getUserWallets();
  }
}
