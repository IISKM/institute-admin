import type { IResponse } from "@/types/api";
import type { ILoginPayLoad, ILoginResponse } from "@/types/auth";
import https from "@/utils/https";

class AuthService {
  private baseUrl = "/auth";

  async login(payload: ILoginPayLoad): Promise<IResponse<ILoginResponse>> {
    return await https.post({
      url: `${this.baseUrl}/admin-login`,
      body: payload,
    });
  }

  async refreshToken(): Promise<IResponse<ILoginResponse>> {
    return await https.get({
      url: `${this.baseUrl}/refresh-token`,
    });
  }

  async logout(payload: { userId: string }): Promise<IResponse> {
    return await https.delete({
      url: `${this.baseUrl}/logout/${payload.userId}`,
    });
  }
}

export default new AuthService();
