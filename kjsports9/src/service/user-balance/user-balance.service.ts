import {
  HttpException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { SignatureService } from 'src/shared/service/signature.service';
import { UserSessionService } from '../create-user/create-user.service';

interface GetBalanceResponse {
  balance: number;
  currency: string;
  redirect_url?: string | null;
  user_id?: string | null;
  session_id?: string | null;
  auth?: string | null;
  application_user_id?: string | null;
  [key: string]: any;
}


@Injectable()
export class UserBalanceService {
  private readonly BASE_URL: string;
  private readonly SECRET_KEY: string;
  private readonly CLIENT_ID: string;
  private readonly API_SERVER_URL: string;
  private readonly logger = new Logger(UserBalanceService.name);

  constructor(
    private readonly signatureService: SignatureService,
    private readonly configService: ConfigService,
    private readonly userSessionService: UserSessionService,
  ) {
    this.BASE_URL = this.configService.getOrThrow<string>('BASE_URL');
    this.SECRET_KEY = this.configService.getOrThrow<string>('SECRET_KEY');
    this.CLIENT_ID = this.configService.getOrThrow<string>('CLIENT_ID');
    this.API_SERVER_URL = this.configService.getOrThrow<string>('API_SERVER_URL');
  }

 async getUserBalance(
  userId: string,
  currency: string,
  isFirstLogin: string
): Promise<GetBalanceResponse> {
  const signatureParams = { userId, currency };
  const signature = this.signatureService.getSignature(signatureParams, this.SECRET_KEY);
  const url = `${this.BASE_URL}/v2/app/users/${userId}/balance`;
    try {
      const balanceResponse = await axios.get<GetBalanceResponse>(url, {
        params: {
          ...signatureParams,
          clientId: this.CLIENT_ID,
          sign: signature,
        },
      });

      return balanceResponse.data
       
    } catch (error) {
      this.logger.error(`Balance fetch failed for user ${userId}`, error);
      throw new HttpException(
        error?.response?.data || 'Balance fetch failed',
        error?.response?.status || 500
      );
    }
  }

}
