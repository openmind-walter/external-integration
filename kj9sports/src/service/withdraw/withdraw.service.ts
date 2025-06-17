import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { WithdrawPayload } from 'src/shared/interface/withdraw-transaction.interface';
import { SignatureService } from 'src/shared/service/signature.service';
import { UserBalanceService } from '../user-balance/user-balance.service';



@Injectable()
export class WithdrawService {
  private readonly BASE_URL: string;
  private readonly SECRET_KEY: string;
  private readonly CLIENT_ID: string;
  private readonly axiosInstance: AxiosInstance;

  constructor(
    private readonly signatureService: SignatureService,
    private readonly configService: ConfigService,
    private readonly userBalanceService: UserBalanceService,
  ) {
    this.BASE_URL = this.configService.getOrThrow<string>('BASE_URL');
    this.SECRET_KEY = this.configService.getOrThrow<string>('SECRET_KEY');
    this.CLIENT_ID = this.configService.getOrThrow<string>('CLIENT_ID');
    this.axiosInstance = axios.create();
  }

  async withdraw(payload: WithdrawPayload): Promise<any> {
    //  return {
    //     data: {
    //       id: "", 
    //       type: 'transaction',
    //       attributes: {
    //         currency: payload.currency,
    //         amount: 0,
    //       },
    //     },
    //   };
   const externalTransactionId=this.generateTransactionId()
    try {
      const balanceResponse = await this.userBalanceService.getUserBalance(payload.userId,payload.currency,'false')

      const balances = balanceResponse.data;

      const currencyBalance = balances.find(
        (entry: any) => entry.attributes.currency === payload.currency,
      );

      const availableAmount = currencyBalance?.attributes?.available ?? 0;
       if (availableAmount === 0) {
      console.log(`Skipping withdraw for user ${payload.userId}: balance is zero.`);
      return {
        data: {
          id: "", 
          type: 'transaction',
          attributes: {
            currency: payload.currency,
            amount: 0,
          },
        },
      };
    }
   
    const signatureParams = {
      userId: payload.userId,
      currency: payload.currency,
      amount: availableAmount,
      externalTransactionId: externalTransactionId,
    };

    const sign = this.signatureService.getSignature(signatureParams, this.SECRET_KEY);
    const url = `${this.BASE_URL}/v2/app/users/${payload.userId}/wallet/withdraw`;

   
      const response = await this.axiosInstance.post(url, null, {
        params: {
          clientId: this.CLIENT_ID,
          userId: payload.userId,
          currency: payload.currency,
          amount: availableAmount,
          externalTransactionId: externalTransactionId,
        },
        headers: {
          sign,
        },
      });

      return response.data;
    } catch (error: any) {
      console.error('Withdraw failed:', error.response?.data || error.message);
      if (error) {
        throw new HttpException(error.response.data, error.response.status || 500);
      }
      throw new InternalServerErrorException('Failed to withdraw money');
    }
  }

  private generateTransactionId(): string {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  }
}