import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import axios from 'axios';
import * as qs from 'qs';
import { ConfigService } from '@nestjs/config';
import { SignatureService } from 'src/shared/service/signature.service';
import {UpdateVendorTransactionDto, ValidationPayload} from 'src/shared/interface/validation-payload.interface';
import { DepositService } from '../deposit/deposit.service';
import { UserBalanceService } from '../user-balance/user-balance.service';
import * as http from 'http';

interface DepositPayload {
  amount: number;
  currency: string;
}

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
    private readonly userBalanceService: UserBalanceService
  ) {
    this.BASE_URL = this.configService.getOrThrow<string>('BASE_URL');
    this.CLIENT_ID = this.configService.getOrThrow<string>('CLIENT_ID');
    this.SECRET_KEY = this.configService.getOrThrow<string>('SECRET_KEY');
    this.API_SERVER_URL = this.configService.getOrThrow<string>('API_SERVER_URL');
  }

  async createUserSession(validationPayload: ValidationPayload): Promise<any> {
    try {
      console.log("user login validatio request sent")
      const userData = await this.validateUser(validationPayload);
      console.log("user login validatio response recieved"+ JSON.stringify(userData))
      console.log("user session creation request sent")
      const sessionData = await this.createSession(userData.USERID);
      console.log("user session creation response recieved"+JSON.stringify(sessionData))
      if (userData.USER_BALANCE == 0) {
        console.log("tripsy balance check for 0 balance user request sent")
        const shouldSkipDeposit = await this.checkTripsyBalance(userData.USERID);
        console.log("tripsy balance check for 0 balance user response recieved"+JSON.stringify(shouldSkipDeposit) )
        if (shouldSkipDeposit) return this.buildSessionResponse(userData.USERID, sessionData);
      }
      console.log("user deposit balance  request sent with this balance"+userData.USER_BALANCE)
      const deposit = await this.depositUserBalance(userData.USERID, userData.USER_BALANCE);
      console.log("user deposit balance  response recieved"+ JSON.stringify(deposit))
      console.log("user balance update on our db")
      await this.updateVendorBalance(userData.USERID, userData.USER_BALANCE, deposit.id, sessionData);
      console.log("user update balance on our db finished")

      return this.buildSessionResponse(userData.USERID, sessionData);
    } catch (error: any) {
      if (error instanceof HttpException) {
        const status = error.getStatus();
        const response = error.getResponse();
        const message = typeof response === 'string' ? response : (response as any)?.message || 'Unauthorized User';

       throw new HttpException(message, status);

      }
     
      if (error?.response) {
        console.error("this is the error response recieved"+ JSON.stringify(error.response.data));
        throw new HttpException(error.response.data, error.response.status || 555);
      }
      console.error(error.message);
      throw new InternalServerErrorException('Failed to create user');
    }
  }

  private async validateUser(payload: ValidationPayload) {
  try {
    const url = `${this.API_SERVER_URL}/v1/api/kjsports9/validate_user`;

    const { data } = await axios.post(url, payload, {
      headers: { 'Content-Type': 'application/json' },
    });

    if (data.status !== 'ok' || data.result[0].CODE === 555) {
      throw new HttpException(data.result[0].MESSAGE || 'Unauthorized User', 403);
    }

    return data.result[0];
  } catch (error: any) {
    const message =
      error?.response?.data?.result?.[0]?.MESSAGE ||
      error?.message ||
      'Internal Server Error';

    throw new HttpException(message, error?.response?.status || 400);
  }
}


  // private async createSession(userId: string) {
  //   const url = `${this.BASE_URL}/v2/app/users/${userId}/session`;
  //   console.log("this is the session url"+url)
  //   const signatureParams = {
  //     userId,
  //     authType: 'external',
  //     currency: 'PLAY',
  //     verified: 'true',
  //   };

  //   const payload = {
  //     clientId: this.CLIENT_ID,
  //     ...signatureParams,
  //   };

  //   const sign = this.signatureService.getSignature(signatureParams, this.SECRET_KEY);

  //   const headers = {
  //     'content-type': 'application/x-www-form-urlencoded',
  //     accept: 'application/vnd.api+json',
  //     sign,
  //   };

  //   const { data } = await axios.post(url, qs.stringify(payload), { headers });

  //   return data?.data?.attributes;
  // }


  private async createSession(userId: string) {
    const clientId = this.CLIENT_ID;
    const signatureParams = {
      userId,
      authType: 'external',
      currency: 'PLAY',
    };

    const sign = this.signatureService.getSignature(signatureParams, this.SECRET_KEY);

    const url = `${this.BASE_URL}/v2/app/users/${userId}/session?clientId=${clientId}`;
   
    const payload = qs.stringify({
      clientId,
      userId,
      authType: 'external',
      currency: 'PLAY',
    });

    const headers = {
      'content-type': 'application/x-www-form-urlencoded',
      accept: 'application/vnd.api+json',
      sign
    };

    console.log('\n========== AXIOS REQUEST ==========');
    console.log('URL:     ', url);
    console.log('METHOD:  POST');
    console.log('HEADERS: ', headers);
    console.log('BODY:    ', payload);
    console.log('===================================\n');

    const { data } = await axios.post(url, payload, { headers });
    return data?.data?.attributes;
  }
  private async checkTripsyBalance(userId: string): Promise<boolean> {
    const tripsyBalance = await this.userBalanceService.getUserBalance(userId, 'PLAY');
    const currencyBalance = tripsyBalance.data.find(
      (entry: any) => entry.attributes.currency == 'PLAY',
    );
    const availableAmount = currencyBalance?.attributes?.available ?? 0;
    return availableAmount > 0;
  }

  private async depositUserBalance(userId: string, amount: number) {
    const depositRequest: DepositPayload = {
      amount,
      currency: 'PLAY',
    };
    const { data } = await this.depositeService.deposit(userId, depositRequest);
    return data;
  }

  private async updateVendorBalance(
    userId: string,
    balance: number,
    transactionId: string,
    sessionData: any,
  ) {
    const payload: UpdateVendorTransactionDto = {
      USER_ID: userId,
      APPLICATION_USER_ID: sessionData['user-id'],
      APPLICATION_NAME: 'kjsport9',
      AMOUNT: -balance,
      TRANSACTION_ID: transactionId,
      CURRENCY: 'PLAY',
      SESSION_ID: sessionData['session-id'],
    };

    const url = `${this.API_SERVER_URL}/v1/api/kjsports9/update_balance`;

    const { data } = await axios.post(url, payload, {
      headers: { 'Content-Type': 'application/json' },
    });

    if (data.status != 'ok') {
      throw new HttpException('Balance Not Updated', 555);
    }
  }

  private buildSessionResponse(userId: string, sessionData: any) {
    return {
      redirect_url: sessionData['redirect-url'] ?? null,
      user_id: userId,
      session_id: sessionData['session-id'] ?? null,
      auth: sessionData['auth'] ?? null,
      application_user_id: sessionData['user-id'] ?? null,
    };
  }
}
