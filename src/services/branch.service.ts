import type { IResponse } from "@/types/api";
import type { IBranch } from "@/types/branch";
import https from "@/utils/https";

class BranchService {
  private baseUrl = "/branch";

  async findAll(): Promise<IResponse<IBranch[]>> {
    return await https.get({
      url: this.baseUrl,
    });
  }
}

export default new BranchService();
