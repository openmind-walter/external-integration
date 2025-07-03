import { Injectable } from '@nestjs/common';// adjust import path as needed
import { MockWalletApiService } from './mock-wallet.service';
import { MockDepositService } from './mock-deposit.service';
import { MockWalletStorageService } from './mock-wallet-manager.service';

@Injectable()
export class DeleteMockWalletService {
  constructor(private readonly mockWalletStorageService: MockWalletStorageService) {}

  async deleteWallet(params: { userId: number }): Promise<any> {
    const wallets = this.mockWalletStorageService.getWallets();
    const filteredWallets = wallets.filter(wallet => wallet.attributes['user-id'] !== params.userId);
    this.mockWalletStorageService.setWallet(filteredWallets);
    this.mockWalletStorageService.clearDepositsByUserId(params.userId);
    return {};
  }
}
