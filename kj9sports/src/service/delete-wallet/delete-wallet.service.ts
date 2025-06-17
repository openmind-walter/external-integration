import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { DeleteMockWalletService } from 'src/mock-service/delete-mock-wallet.service';
import { SignatureService } from 'src/shared/service/signature.service';

@Injectable()
export class DeleteWalletService {
  private readonly BASE_URL: string;
  private readonly SECRET_KEY: string;
  private readonly CLIENT_ID: string;

  constructor(
    private readonly signatureService: SignatureService,
    private readonly configService: ConfigService,
    private readonly deleteMockWalletService: DeleteMockWalletService,
  ) {
    this.BASE_URL = this.configService.getOrThrow<string>('BASE_URL');
    this.SECRET_KEY = this.configService.getOrThrow<string>('SECRET_KEY');
    this.CLIENT_ID = this.configService.getOrThrow<string>('CLIENT_ID');
  }

  async deleteWallet(userId: number, currency: string): Promise<any> {
    const signatureParams = {
      clientId: this.CLIENT_ID,
      currency,
    };

    const auth = this.signatureService.getSignature(signatureParams, this.SECRET_KEY);

    const url = `${this.BASE_URL}/v2/users/me/wallet`;

    const headers = {
      'Accept': 'application/vnd.api+json',
      'Content-Type': 'application/json; charset=UTF-8',
    };

    const params = {
      clientId: this.CLIENT_ID,
      auth,
      currency,
    };

    try {
      const response = await axios.delete(url, { headers, params });
      return response.data;
    } catch (error: any) {
      console.error('Delete wallet failed:', error.response?.data || error.message);
      throw new InternalServerErrorException('Failed to delete wallet');
    }
  }
}
