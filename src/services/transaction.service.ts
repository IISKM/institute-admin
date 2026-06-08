import type { IResponse } from "@/types/api";
import type { ITransaction } from "@/types/transaction";
import https from "@/utils/https";

class TransactionService {
  private baseUrl = "/transaction";

  async findAll(): Promise<IResponse<ITransaction[]>> {
    return await https.get({
      url: this.baseUrl,
    });
  }
}

export default new TransactionService();
