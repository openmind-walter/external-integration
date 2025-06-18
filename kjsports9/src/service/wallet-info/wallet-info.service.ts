import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SignatureService } from 'src/shared/service/signature.service';
import axios from 'axios';

@Injectable()
export class WalletInfoService {
  private readonly clientId: string;
  private readonly secretKey: string;
  private readonly apiUrl: string;

  constructor(
    private readonly signatureService: SignatureService,
    private readonly configService: ConfigService,
  ) {
    this.clientId = this.configService.getOrThrow<string>('CLIENT_ID');
    this.secretKey = this.configService.getOrThrow<string>('SECRET_KEY');
    this.apiUrl = this.configService.getOrThrow<string>('API_URL');
  }

  async getUserWallets(): Promise<any> {
    const signatureParams = { clientId: this.clientId };
    const auth = this.signatureService.getSignature(signatureParams, this.secretKey);
    const url = `${this.apiUrl}/v2/users/me/wallets`;

    try {
      const response = await axios.get(url, {
        params: {
          clientId: this.clientId,
          auth,
        },
        headers: {
          Accept: 'application/vnd.api+json',
        },
      });

      return response.data;
    } catch (error: any) {
      console.error('Failed to fetch user wallets:', error.response?.data || error.message);
      throw new InternalServerErrorException('Could not fetch user wallet information.');
    }
  }
}
