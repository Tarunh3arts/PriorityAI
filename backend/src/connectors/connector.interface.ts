export interface IConnector {
  connect(userId: string, authCode: string, redirectUri: string): Promise<void>;
  disconnect(userId: string): Promise<void>;
  syncData(userId: string): Promise<void>;
  refreshToken(userId: string): Promise<void>;
  handleWebhook(payload: any, headers: Record<string, string>): Promise<void>;
}
