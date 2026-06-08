import type { IResponse } from "@/types/api";
import type { IMembership, IMembershipApplication } from "@/types/membership";
import https from "@/utils/https";

class MembershipService {
  private baseUrl = "/membership";

  async findAll(): Promise<IResponse<IMembership[]>> {
    return await https.get({
      url: this.baseUrl,
    });
  }

  async findAllApplications(): Promise<IResponse<IMembershipApplication[]>> {
    return await https.get({
      url: `${this.baseUrl}/application`,
    });
  }

  async updateApplicationStatus(payload: {
    id: string;
    status: "approved" | "rejected";
    reason?: string;
  }): Promise<IResponse<IMembershipApplication>> {
    return await https.patch({
      url: `${this.baseUrl}/application/${payload.id}/status`,
      body: {
        status: payload.status,
        reason: payload.reason,
      },
    });
  }
}

export default new MembershipService();
