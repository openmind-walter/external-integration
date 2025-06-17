import { Test, TestingModule } from '@nestjs/testing';
import { DeleteWalletService } from './delete-wallet.service';

describe('DeleteWalletService', () => {
  let service: DeleteWalletService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DeleteWalletService],
    }).compile();

    service = module.get<DeleteWalletService>(DeleteWalletService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
