export interface UpsAuthRequest {
  grant_type: string;
}

export interface UpsAuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  issued_at: string;
  client_id: string;
}

export interface UpsAuthError {
  response: {
    errors: Array<{
      code: string;
      message: string;
    }>;
  };
}
