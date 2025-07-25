import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';
import { WithdrawPayload } from 'src/shared/interface/withdraw-transaction.interface';
import { SignatureService } from 'src/shared/service/signature.service';
import { UserBalanceService } from '../user-balance/user-balance.service';
import { UpdateVendorTransactionDto, UserBalanceResponseDto } from 'src/shared/interface/validation-payload.interface';



@Injectable()
export class WithdrawService {
  private readonly BASE_URL: string;
  private readonly SECRET_KEY: string;
  private readonly CLIENT_ID: string;
  private readonly axiosInstance: AxiosInstance;
  private readonly API_SERVER_URL: string

  constructor(
    private readonly signatureService: SignatureService,
    private readonly configService: ConfigService,
    private readonly userBalanceService: UserBalanceService,
  ) {
    this.BASE_URL = this.configService.getOrThrow<string>('BASE_URL');
    this.SECRET_KEY = this.configService.getOrThrow<string>('SECRET_KEY');
    this.CLIENT_ID = this.configService.getOrThrow<string>('CLIENT_ID');
    this.API_SERVER_URL = this.configService.getOrThrow<string>('API_SERVER_URL');
    this.axiosInstance = axios.create();
  }

  async withdraw(payload: WithdrawPayload): Promise<any> {
   console.log("withdraw request recieved")
   const externalTransactionId=this.generateTransactionId()
    try {
      const balanceResponse = await this.userBalanceService.getUserBalance(payload.userId,'PLAY')

      const balances = balanceResponse.data;

      const currencyBalance = balances.find(
        (entry: any) => entry.attributes.currency === 'PLAY',
      );
 
      const availableAmount = Number(currencyBalance?.attributes?.available.toFixed(2))?? 0;
      console.log("this is the requested amount to be withdrawed"+availableAmount)
      if (availableAmount === 0) {
      console.log(`Skipping withdraw for user ${payload.userId}: balance is zero.`);
      return {
        data: {
          id: "", 
          type: 'transaction',
          attributes: {
            currency: 'PLAY',
            amount: 0,
          },
        },
      };
    }
   
    const signatureParams = {
      userId: payload.userId,
      currency: 'PLAY',
      amount: availableAmount,
      externalTransactionId: externalTransactionId,
    };

    const sign = this.signatureService.getSignature(signatureParams, this.SECRET_KEY);
    const url = `${this.BASE_URL}/v2/app/users/${payload.userId}/wallet/withdraw`;

   
      const withdrawResponse = await this.axiosInstance.post(url, null, {
        params: {
          clientId: this.CLIENT_ID,
          userId: payload.userId,
          currency: 'PLAY',
          amount: availableAmount,
          externalTransactionId: externalTransactionId,
        },
        headers: {
          sign,
        },
      });
      const withdrawResult= withdrawResponse.data.data
      const amount = (withdrawResult.attributes['amount'])/100;
      const updateUserBalanceRequest: UpdateVendorTransactionDto = {
          USER_ID: payload.userId,
          APPLICATION_USER_ID: payload.userId,
          APPLICATION_NAME: 'kjsport9',
          AMOUNT:amount ,
          TRANSACTION_ID: withdrawResult.id,
          CURRENCY: 'PLAY',
          SESSION_ID: payload.sessionId,
        };
      const userBalanceUpdateUrl = `${this.API_SERVER_URL}/v1/api/kjsports9/update_balance`;

      const userBalanceUpdateResponse = await axios.post(userBalanceUpdateUrl, updateUserBalanceRequest, {
                          headers: { 'Content-Type': 'application/json' },
                      });
      
      const userBalanceUpdateresult: UserBalanceResponseDto = userBalanceUpdateResponse.data
      if(userBalanceUpdateresult.status!='ok'){
        throw new HttpException("The balance withdraw is Not Updated",555);
      }
      return withdrawResponse.data;
    } catch (error: any) {
      console.error('Withdraw failed:', error.response?.data || error.message);
      if (error) {
        throw new HttpException(error.response.data, error.response.status || 555);
      }
      throw new InternalServerErrorException('Failed to withdraw money');
    }
  }

  private generateTransactionId(): string {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  }
}