import { HttpException, Injectable, InternalServerErrorException } from '@nestjs/common';
import axios from 'axios';
import * as qs from 'qs';
import { ConfigService } from '@nestjs/config';
import { SignatureService } from 'src/shared/service/signature.service';

@Injectable()
export class UserSessionService {
  private readonly BASE_URL: string;
  private readonly CLIENT_ID: string;
  private readonly SECRET_KEY: string;
  private readonly API_SERVER_URL: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly signatureService: SignatureService,
  ) {
    this.BASE_URL = this.configService.getOrThrow<string>('BASE_URL');
    this.CLIENT_ID = this.configService.getOrThrow<string>('CLIENT_ID');
    this.SECRET_KEY = this.configService.getOrThrow<string>('SECRET_KEY');
    this.API_SERVER_URL = this.configService.getOrThrow<string>('API_SERVER_URL');
  }

  async createUserSession(userId: string): Promise<any> {
    
    try{

      const signatureParams = { 
        userId,
        authType: 'external',
        currency: 'PLAY',
        verified: 'true'
      }
      const payload = {
      clientId: this.CLIENT_ID,
      userId,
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

    const url = `${this.BASE_URL}/v2/app/users/${userId}/session`;
    const response = await axios.post(url, qs.stringify(payload), { headers });
    const sessionData = response.data?.data?.attributes;
    const externalPayload = {
      REDIRECT_URL: sessionData['redirect-url'],
      USER_ID: userId,
      SESSION_ID: sessionData['session-id'],
      AUTH: sessionData['auth'],
      APPLICATION_USER_ID: sessionData['user-id'],
    };

    // const externalUrl = `${this.API_SERVER_URL}/v1/api/external_integration/user_sessions`;

    // await axios.post(externalUrl, externalPayload, {
    //   headers: { 'Content-Type': 'application/json' },
    // });


    return response.data;
    }catch (error: any) {
        if (error) {
        throw new HttpException(error.response.data, error.response.status || 500);
        }
        console.log(error.message)
        throw new InternalServerErrorException('Failed to create user');
        }
    }
}
