import { Injectable, InternalServerErrorException, BadRequestException, HttpException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SignatureService } from 'src/shared/service/signature.service';
import axios from 'axios';
import { MockDepositService } from 'src/mock-service/mock-deposit.service';
import { MockWalletStorageService } from 'src/mock-service/mock-wallet-manager.service';
import { CreateWalletService } from '../create-wallet/create-wallet.service';

interface DepositPayload {
  currency: string;
  amount: number; // in cents
  externalTransactionId?: string;
}

@Injectable()
export class DepositService {
  private readonly clientId: string;
  private readonly secretKey: string;
  private readonly apiUrl: string;

  constructor(
    private readonly signatureService: SignatureService,
    private readonly configService: ConfigService,
  ) {
    this.clientId = this.configService.getOrThrow<string>('CLIENT_ID');
    this.secretKey = this.configService.getOrThrow<string>('SECRET_KEY');
    this.apiUrl = this.configService.getOrThrow<string>('BASE_URL');
  }

  async deposit(userId: string, payload: DepositPayload): Promise<any> {
    payload.amount=payload.amount*100;
    const { currency, amount, externalTransactionId = this.generateTransactionId() } = payload;
    const signPayload = { userId, currency, amount, externalTransactionId };
    const sign = this.signatureService.getSignature(signPayload, this.secretKey);
    const url = `${this.apiUrl}/v2/app/users/${userId}/wallet/deposit`;
    
    try {
      const response = await axios.post(url, null, {
        params: {
          clientId: this.clientId,
          userId,
          currency,
          amount,
          externalTransactionId,
        },
        headers: {
          sign,
        },
      });
console.log('Body:', JSON.stringify(response.data, null, 2));
      return response.data;
    } catch (error: any) {
      console.error('Deposit request failed:', error.response?.data || error.message);
      if (error) {
        throw new HttpException(error.response.data, error.response.status || 500);
      }
      throw new InternalServerErrorException('Failed to deposit money');
    }
  }

  private generateTransactionId(): string {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  }
}
