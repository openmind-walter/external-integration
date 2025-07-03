import { Injectable } from "@nestjs/common";
import { MockWalletStorageService } from "./mock-wallet-manager.service";

@Injectable()
export class MockDepositService {
  constructor(private readonly storage: MockWalletStorageService) {}

  async deposit(userId: number, payload: DepositPayload): Promise<{ data: DepositTransaction } | TripsyApiErrorResponse> {
    const wallets = this.storage.getWallets();
    const hasWallet = wallets.some(w => w.attributes['user-id'] === userId);

    if (!hasWallet) {
      return {
        errors: [
          {
            status: 404,
            title: 'User Wallet Not Found',
            detail: `User with id ${userId} does not have a wallet.`,
          },
        ],
      };
    }
    const allDeposits = this.storage.getDeposits();
    const deposit: DepositTransaction = {
      id: `${userId}-${allDeposits.length}`,
      type: 'transaction',
      attributes: {
        amount: payload.amount,
        currency: payload.currency,
      },
    };

    this.storage.addDeposit(deposit);
    return { data: deposit };
  }

  
}
