import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import axios from 'axios';
import * as qs from 'qs';
import { ConfigService } from '@nestjs/config';
import { SignatureService } from 'src/shared/service/signature.service';
import { UpdateVendorTransactionDto, UserBalanceResponseDto } from 'src/shared/interface/validation-payload.interface';
import { ValidationPayload } from 'src/shared/interface/validation-payload.interface';
import { DepositService } from '../deposit/deposit.service';
import { UserBalanceService } from '../user-balance/user-balance.service';


@Injectable()
export class UserSessionService {
  private readonly BASE_URL: string;
  private readonly CLIENT_ID: string;
  private readonly SECRET_KEY: string;
  private readonly API_SERVER_URL: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly signatureService: SignatureService,
    private readonly depositeService: DepositService,
    private readonly userBalanceService:UserBalanceService
  ) {
    this.BASE_URL = this.configService.getOrThrow<string>('BASE_URL');
    this.CLIENT_ID = this.configService.getOrThrow<string>('CLIENT_ID');
    this.SECRET_KEY = this.configService.getOrThrow<string>('SECRET_KEY');
    this.API_SERVER_URL = this.configService.getOrThrow<string>('API_SERVER_URL');
  }

  async createUserSession(validationPayload: ValidationPayload): Promise<any> {
    
    try{

      const userValidationUrl = `${this.API_SERVER_URL}/v1/api/kjsports9/validate_user`;

      const userDataResponse = await axios.post(userValidationUrl, validationPayload, {
                          headers: { 'Content-Type': 'application/json' },
                      });
      console.log("get authentication demo",JSON.stringify(userDataResponse.data))
      const UserBalanceResponseResult: UserBalanceResponseDto = userDataResponse.data
      if(UserBalanceResponseResult.status!='ok'){
        throw new HttpException("Unauthorized User",403);
      }
      const createUserSessionUrl = `${this.BASE_URL}/v2/app/users/${UserBalanceResponseResult.result[0].USERID}/session`;
      const signatureParams = { 
          userId: UserBalanceResponseResult.result[0].USERID,
          authType: 'external',
          currency: 'PLAY',
          verified: 'true'
        }
        const payload = {
          clientId: this.CLIENT_ID,
          userId: UserBalanceResponseResult.result[0].USERID,
          authType: 'external',
          currency: 'PLAY',
          verified: 'true',
        };

      const sign = this.signatureService.getSignature(signatureParams, this.SECRET_KEY);

      const headers = {
        'content-type': 'application/x-www-form-urlencoded',
        accept: 'application/vnd.api+json',
        sign,
      };
      const createUserSessionresponse = await axios.post(createUserSessionUrl, qs.stringify(payload), { headers });
      console.log("create user session response", JSON.stringify(createUserSessionresponse.data))
      const sessionData = createUserSessionresponse.data?.data.attributes;
      const depositRequest: DepositPayload ={
        amount: UserBalanceResponseResult.result[0].USER_BALANCE,
        currency: 'PLAY'
      } 

      if(UserBalanceResponseResult.result[0].USER_BALANCE==0){
         const tripsyBalance = await this.userBalanceService.getUserBalance(UserBalanceResponseResult.result[0].USERID, 'PLAY');

          const currencyBalance = tripsyBalance.data.find(
            (entry: any) => entry.attributes.currency === 'PLAY',
          );

          const availableAmount = currencyBalance?.attributes?.available ?? 0;
          if (availableAmount > 0) {
               return {
                  redirect_url: sessionData['redirect-url'] ?? null,
                  user_id: UserBalanceResponseResult.result[0].USERID,
                  session_id: sessionData['session-id'] ?? null,
                  auth: sessionData['auth'] ?? null,
                  application_user_id: sessionData['user-id'] ?? null,
              };
          }

      }

      const depositResponse= await this.depositeService.deposit(UserBalanceResponseResult.result[0].USERID,depositRequest)
      const depositResult=  depositResponse.data;
      console.log("user deposit response", JSON.stringify(depositResponse.data))
      console.log('Transaction ID:', depositResult.id, typeof depositResult.id);
      console.log('Transaction ID (string):', depositResult.id.toString(), typeof depositResult.id.toString());
      const amount=-(UserBalanceResponseResult.result[0].USER_BALANCE);
      const updateUserBalanceRequest: UpdateVendorTransactionDto = {
          USER_ID: UserBalanceResponseResult.result[0].USERID,
          APPLICATION_USER_ID: sessionData['user-id'],
          APPLICATION_NAME: 'kjsport9',
          AMOUNT: amount,
          TRANSACTION_ID: depositResult.id,
          CURRENCY: 'PLAY',
          SESSION_ID: sessionData['session-id'],
        };
      const userBalanceUpdateUrl = `${this.API_SERVER_URL}/v1/api/kjsports9/update_balance`;

      const userBalanceUpdateResponse = await axios.post(userBalanceUpdateUrl, updateUserBalanceRequest, {
                          headers: { 'Content-Type': 'application/json' },
      });
     console.log("User balance update",JSON.stringify(userBalanceUpdateResponse.data))
      const userBalanceUpdateresult: UserBalanceResponseDto = userBalanceUpdateResponse.data
      if(userBalanceUpdateresult.status!='ok'){
        throw new HttpException("Balance Not Updated",555);
      }
      return {
          redirect_url: sessionData['redirect-url'] ?? null,
          user_id: UserBalanceResponseResult.result[0].USERID,
          session_id: sessionData['session-id'] ?? null,
          auth: sessionData['auth'] ?? null,
          application_user_id: sessionData['user-id'] ?? null,
        };
    }catch (error: any) {
        if (error) {
        throw new HttpException(error.response.data, error.response.status || 555);
        }
        console.log(error.message)
        throw new InternalServerErrorException('Failed to create user');
        }
    }
}
