import { Injectable } from "@nestjs/common";
import { MockWalletStorageService } from "./mock-wallet-manager.service";

@Injectable()
export class MockWalletApiService {
  constructor(private readonly storage: MockWalletStorageService) {}

  async createWallet(params: { clientId: string; userId: number; currency: string }): Promise<{ data: Wallet[] }> {
    const existingWallet = this.storage.getWallets().find(
      wallet =>
        wallet.attributes['user-id'] === params.userId &&
        wallet.attributes.currency === params.currency,
    );

    if (existingWallet) {
      return { data: [existingWallet] };
    }

    const wallet: Wallet = {
      id: `${params.userId}-${this.storage.getWallets().length}`,
      type: 'user-wallet',
      attributes: {
        'user-id': params.userId,
        currency: params.currency,
      },
    };

    this.storage.addWallet(wallet);

    return { data: [wallet] };
  }

  getWallets(): Wallet[] {
    return this.storage.getWallets();
  }

  setWallets(wallets: Wallet[]) {
    wallets.forEach(w => this.storage.addWallet(w));
  }
}
