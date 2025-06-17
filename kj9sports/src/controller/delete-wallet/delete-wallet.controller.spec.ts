import { Test, TestingModule } from '@nestjs/testing';
import { DeleteWalletController } from './delete-wallet.controller';

describe('DeleteWalletController', () => {
  let controller: DeleteWalletController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeleteWalletController],
    }).compile();

    controller = module.get<DeleteWalletController>(DeleteWalletController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
