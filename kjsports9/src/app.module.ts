import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { UserBalanceController } from './controller/user-balance/user-balance.controller';
import { UserBalanceService } from './service/user-balance/user-balance.service';
import { SignatureService } from './shared/service/signature.service';
import { CreateWalletController } from './controller/create-wallet/create-wallet.controller';
import { CreateWalletService } from './service/create-wallet/create-wallet.service';
import { DepositController } from './controller/deposit/deposit.controller';
import { DepositService } from './service/deposit/deposit.service';
import { DeleteMockWalletService } from './mock-service/delete-mock-wallet.service';
import { MockDepositService } from './mock-service/mock-deposit.service';
import { MockWalletApiService } from './mock-service/mock-wallet.service';
import { MockUserBalanceService } from './mock-service/mock-user-balance.service';
import { DeleteWalletController } from './controller/delete-wallet/delete-wallet.controller';
import { DeleteWalletService } from './service/delete-wallet/delete-wallet.service';
import { AuthMiddleware } from './shared/middlewares/forward.middleware';
import { MockWalletStorageService } from './mock-service/mock-wallet-manager.service';
import { WithdrawController } from './controller/withdraw/withdraw.controller';
import { WithdrawService } from './service/withdraw/withdraw.service';
import { MockWithdrawService } from './mock-service/mock-withdraw.service';
import { GameHistoryController } from './controller/game-history/game-history.controller';
import { GameHistoryService } from './service/game-history/game-history.service';
import { MockGameHistoryService } from './mock-service/mock-game-history.service';
import { UserSessionController } from './controller/create-user/create-user.controller';
import { UserSessionService } from './service/create-user/create-user.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, 
    }),
    
  ],
  controllers: [AppController,GameHistoryController,WithdrawController, UserBalanceController, CreateWalletController,DepositController,DeleteWalletController,UserSessionController],
  providers: [
    AppService,
    UserSessionService,
    UserBalanceService,
    WithdrawService,
    MockWithdrawService,
    SignatureService,
    CreateWalletService,
    DeleteWalletService,
    DepositService,
    DeleteMockWalletService,
    MockDepositService,
    MockWalletApiService,
    MockUserBalanceService,
    MockWalletStorageService,
    GameHistoryService,
    MockGameHistoryService
  ],
})
export default class AppModule implements NestModule {
	configure(consumer: MiddlewareConsumer) {
		consumer.apply(AuthMiddleware).forRoutes({  path: '*', method: RequestMethod.ALL })
	}
}
