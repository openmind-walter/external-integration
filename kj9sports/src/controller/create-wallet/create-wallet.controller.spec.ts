import { Test, TestingModule } from '@nestjs/testing';
import { CreateWalletController } from './create-wallet.controller';

describe('CreateWalletController', () => {
  let controller: CreateWalletController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CreateWalletController],
    }).compile();

    controller = module.get<CreateWalletController>(CreateWalletController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
