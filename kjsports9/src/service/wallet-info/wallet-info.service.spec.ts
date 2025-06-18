import { Test, TestingModule } from '@nestjs/testing';
import { WalletInfoService } from './wallet-info.service';

describe('WalletInfoService', () => {
  let service: WalletInfoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [WalletInfoService],
    }).compile();

    service = module.get<WalletInfoService>(WalletInfoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
