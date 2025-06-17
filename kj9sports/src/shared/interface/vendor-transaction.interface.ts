export interface VendorTransactionPayload {
    SESSION_ID: string;
    USER_ID: string;
    APPLICATION_USER_ID: number;
    APPLICATION: string;
    DEPOSITED: number;
    DEPOSITED_ON: string; 
    WITHDRAWN: number;
    WITHDRAWN_ON: string;
    GAME_HISTORY: any[] | Record<string, any>;
  }
  