export interface ValidationPayload {
  USERNAME: string,
  PASSWORD: string,
  COUNTRY_CODE: string,
  DOMAIN_NAME: string
}

export interface UserBalanceResult {
  CODE: number;
  COUNTRY_CODE: string;
  MESSAGE: string;
  USERID: string;
  USER_BALANCE: number; 
}

export interface UserBalanceResponseDto {
  status: string;
  result: UserBalanceResult[];
}

export interface UpdateVendorTransactionDto {
  USER_ID: string;
  APPLICATION_USER_ID: string;
  APPLICATION_NAME: string;
  AMOUNT: number;
  TRANSACTION_ID: string;
  CURRENCY: string;
  SESSION_ID: string;
}

