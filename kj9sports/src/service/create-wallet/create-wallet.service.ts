import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { SignatureService } from 'src/shared/service/signature.service';

@Injectable()
export class CreateWalletService {
  private readonly BASE_URL: string;
  private readonly SECRET_KEY: string;
  private readonly CLIENT_ID: string;
  private readonly axiosInstance: AxiosInstance;

  constructor(
    private readonly signatureService: SignatureService,
    private readonly configService: ConfigService,
  ) {
    this.BASE_URL = this.configService.getOrThrow<string>('BASE_URL');
    this.SECRET_KEY = this.configService.getOrThrow<string>('SECRET_KEY');
    this.CLIENT_ID = this.configService.getOrThrow<string>('CLIENT_ID');

    this.axiosInstance = axios.create();
  }

  async createWallet(userId: number, currency: string): Promise<any> {
    const signatureParams = { currency };
    const signature = this.signatureService.getSignature(signatureParams, this.SECRET_KEY);

    const url = `${this.BASE_URL}/v2/users/me/wallet`;

    const headers = {
      'Accept': 'application/vnd.api+json',
      'Content-Type': 'application/json; charset=UTF-8',
    };

    const params = {
      clientId: this.CLIENT_ID,
      auth: signature,
      currency,
    };

    try {
      const response = await this.axiosInstance.post(url, {}, { headers, params });
      return response.data;
    } catch (error: any) {
      console.error('Create wallet failed:', error.response?.data || error.message);
      throw new InternalServerErrorException('Failed to create wallet');
    }
  }
}
