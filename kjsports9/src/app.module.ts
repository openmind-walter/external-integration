import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { UserBalanceController } from './controller/user-balance/user-balance.controller';
import { UserBalanceService } from './service/user-balance/user-balance.service';
import { SignatureService } from './shared/service/signature.service';
import { DepositController } from './controller/deposit/deposit.controller';
import { DepositService } from './service/deposit/deposit.service';
import { DeleteMockWalletService } from './mock-service/delete-mock-wallet.service';
import { MockDepositService } from './mock-service/mock-deposit.service';
import { MockWalletApiService } from './mock-service/mock-wallet.service';
import { MockUserBalanceService } from './mock-service/mock-user-balance.service';
import { MockWalletStorageService } from './mock-service/mock-wallet-manager.service';
import { WithdrawController } from './controller/withdraw/withdraw.controller';
import { WithdrawService } from './service/withdraw/withdraw.service';
import { MockWithdrawService } from './mock-service/mock-withdraw.service';
import { UserSessionController } from './controller/create-user/create-user.controller';
import { UserSessionService } from './service/create-user/create-user.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, 
    }),
    
  ],
  controllers: [AppController,WithdrawController, UserBalanceController,DepositController,UserSessionController],
  providers: [
    AppService,
    UserSessionService,
    UserBalanceService,
    WithdrawService,
    MockWithdrawService,
    SignatureService,
    DepositService,
    DeleteMockWalletService,
    MockDepositService,
    MockWalletApiService,
    MockUserBalanceService,
    MockWalletStorageService,
  ],
})
export default class AppModule{
	
}
