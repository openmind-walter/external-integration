import { Test, TestingModule } from '@nestjs/testing';
import { CreateWalletService } from './create-wallet.service';

describe('CreateWalletService', () => {
  let service: CreateWalletService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CreateWalletService],
    }).compile();

    service = module.get<CreateWalletService>(CreateWalletService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
