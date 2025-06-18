import { Test, TestingModule } from '@nestjs/testing';
import { WalletInfoController } from './wallet-info.controller';

describe('WalletInfoController', () => {
  let controller: WalletInfoController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WalletInfoController],
    }).compile();

    controller = module.get<WalletInfoController>(WalletInfoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
