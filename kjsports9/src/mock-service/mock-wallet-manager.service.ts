import { Injectable } from '@nestjs/common';

@Injectable()
export class MockWalletStorageService {
  private wallets: Wallet[] = [];
  private deposits: DepositTransaction[] = [];

  getWallets(): Wallet[] {
    return this.wallets;
  }

  addWallet(wallet: Wallet): void {
    this.wallets.push(wallet);
  }

  setWallet(wallet: Wallet[]): void {
    this.wallets = wallet;
  }

  getDeposits(): DepositTransaction[] {
    return this.deposits;
  }

  addDeposit(deposit: DepositTransaction): void {
    this.deposits.push(deposit);
  }

  updateDeposits(updatedDeposits: DepositTransaction[]): void {
    this.deposits = updatedDeposits;
  }

  clearDepositsByUserId(userId: number): void {
    
    this.deposits = this.deposits.filter(d => {
      if (typeof d.id === 'string') {
        return !d.id.startsWith(`${userId}-`);
      }
      return d.id !== userId;
    });
  }
}
