import { Injectable } from '@nestjs/common';
import { MockWalletStorageService } from './mock-wallet-manager.service';

@Injectable()
export class MockUserBalanceService {
  constructor(private readonly storage: MockWalletStorageService) {}

  async getUserBalance(userId: number, currency?: string): Promise<any> {
    const deposits = this.storage.getDeposits();
console.log("this storage from deposit"+JSON.stringify(deposits))
    const userDeposits = deposits.filter(deposit => deposit.id.startsWith(`${userId}-`));

    if (userDeposits.length === 0) {
      const errorResponse: TripsyApiErrorResponse = {
        errors: [
          {
            status: 404,
            title: 'User Not Found',
            detail: `No User found with this userId: ${userId}`,
          },
        ],
      };
      return errorResponse;
    }

    const filteredDeposits = currency
      ? userDeposits.filter(deposit => deposit.attributes.currency === currency)
      : userDeposits;

    const balanceByCurrency: Record<string, number> = {};

    for (const deposit of filteredDeposits) {
      const { currency: curr, amount } = deposit.attributes;
      if (!balanceByCurrency[curr]) {
        balanceByCurrency[curr] = 0;
      }
      balanceByCurrency[curr] += amount;
    }

    const result = Object.entries(balanceByCurrency).map(([curr, totalAmount]) => ({
      id: userId,
      type: 'balance',
      attributes: {
        currency: curr,
        available: totalAmount,
        'in-play': 0,
      },
    }));

    return { data: result };
  }
}
