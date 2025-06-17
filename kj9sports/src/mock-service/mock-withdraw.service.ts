import { Injectable } from '@nestjs/common';
import { MockWalletStorageService } from './mock-wallet-manager.service';
import { WithdrawTransaction } from 'src/shared/interface/withdraw-transaction.interface';

@Injectable()
export class MockWithdrawService {
  constructor(private readonly storage: MockWalletStorageService) {}

  async withdraw(
    userId: number,
    payload: { currency: string; amount: number },
  ): Promise<{ data: WithdrawTransaction } | TripsyApiErrorResponse> {
    const wallets = this.storage.getWallets();
    const userWallet = wallets.find(
      (w) =>
        w.id.startsWith(`${userId}-`) &&
        w.attributes.currency.toUpperCase() === payload.currency.toUpperCase(),
    );
    console.log("this is the payload"+JSON.stringify(payload))
    
    console.log("this is user wallet"+JSON.stringify(wallets) +" this is userwallet"+ JSON.stringify(userWallet))
    if (!userWallet) {
      return {
        errors: [
          {
            status: 404,
            title: 'User Wallet Not Found',
            detail: `User with id ${userId} does not have a wallet for currency ${payload.currency}.`,
          },
        ],
      };
    }

    const allDeposits = this.storage.getDeposits();

    // Filter deposits by userId (string startsWith) and matching currency
    const deposits = allDeposits.filter(
      (d) =>
        typeof d.id === 'string' &&
        d.id.startsWith(`${userId}-`) &&
        d.attributes.currency === payload.currency,
    );

    const currentBalance = deposits.reduce((sum, d) => sum + d.attributes.amount, 0);

    if (payload.amount > currentBalance) {
      return {
        errors: [
          {
            status: 500,
            title: 'Insufficient Balance',
            detail: `User with id ${userId} has insufficient balance for currency ${payload.currency}.`,
          },
        ],
      };
    }

    let remainingAmount = payload.amount;

    // Update deposits with deducted amounts
    const updatedDeposits = deposits.map(deposit => {
      const available = deposit.attributes.amount;
      if (available <= remainingAmount) {
        remainingAmount -= available;
        return { ...deposit, attributes: { ...deposit.attributes, amount: 0 } };
      } else {
        const updatedAmount = available - remainingAmount;
        remainingAmount = 0;
        return { ...deposit, attributes: { ...deposit.attributes, amount: updatedAmount } };
      }
    });

    console.log("this is user deposit"+JSON.stringify(allDeposits) )
    // Merge updated deposits with all deposits
    const mergedDeposits = allDeposits.map(d => {
      const updated = updatedDeposits.find(ud => ud.id === d.id);
      return updated ?? d;
    });

    console.log("this is user merged deposit"+JSON.stringify(mergedDeposits) )
    this.storage.updateDeposits(mergedDeposits);

    const transaction: WithdrawTransaction = {
      id: `${userId}-${Date.now()}`, // optional unique string ID
      type: 'transaction',
      attributes: {
        currency: payload.currency,
        amount: payload.amount,
      },
    };

    return { data: transaction };
  }
}
