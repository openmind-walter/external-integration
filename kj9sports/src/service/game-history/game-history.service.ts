// src/game-history/game-history.service.ts
import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { SignatureService } from 'src/shared/service/signature.service';
import { MockGameHistoryService } from 'src/mock-service/mock-game-history.service';
import { GameHistoryResponse } from 'src/shared/interface/game-history-response.interface';
import { VendorTransactionPayload } from 'src/shared/interface/vendor-transaction.interface';
import { UUID } from 'typeorm/driver/mongodb/bson.typings';

@Injectable()
export class GameHistoryService {
  private readonly BASE_URL: string;
  private readonly SECRET_KEY: string;
  private readonly CLIENT_ID: string;
  private readonly axiosInstance: AxiosInstance;

  constructor(
    private readonly configService: ConfigService,
    private readonly signatureService: SignatureService,
  ) {
    this.BASE_URL = this.configService.getOrThrow<string>('BASE_URL');
    this.SECRET_KEY = this.configService.getOrThrow<string>('SECRET_KEY');
    this.CLIENT_ID = this.configService.getOrThrow<string>('CLIENT_ID');
    this.axiosInstance = axios.create();
  }

  async getUserGameHistory(userId: String, query: Record<string, any>): Promise<GameHistoryResponse> {
    const signPayload = {
      ...query,
    };
  console.log("this is game payload"+JSON.stringify(signPayload))
    const sign = this.signatureService.getSignature(signPayload, this.SECRET_KEY);
    try {
      const response = await axios.get(`${this.BASE_URL}/v2/app/users/${userId}/games/history`, {
        params: {
          clientId: this.CLIENT_ID,
          ...query,
          sign,
        }
      });
      return response.data;
    } catch (error: any) {
      console.error('Failed to fetch game history:', error.response?.data || error.message);
      if (error) {
        throw new HttpException(error.response.data, error.response.status || 500);
      }
      throw new InternalServerErrorException('Failed to fetch user game history');
    }
  }
  
}
