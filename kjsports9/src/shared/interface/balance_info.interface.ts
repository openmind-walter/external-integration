
interface GetBalanceResponse {
  balance: number;
  currency: string;
  redirect_url?: string;
  user_id?: string;
  session_id?: string;
  auth?: string;
  application_user_id?: string;
  [key: string]: any;
}