import type { IResponse } from "@/types/api";
import type { IEvent } from "@/types/event";
import https from "@/utils/https";

class EventService {
  private baseUrl = "/event";

  async findAll(): Promise<IResponse<IEvent[]>> {
    return await https.get({
      url: this.baseUrl,
    });
  }

  async getUpcoming(days?: number): Promise<IResponse<IEvent[]>> {
    return await https.get({
      url: `${this.baseUrl}/upcoming`,
      query: days ? { days } : {},
    });
  }

  async create(payload: Partial<IEvent>): Promise<IResponse<IEvent>> {
    return await https.post({
      url: this.baseUrl,
      body: payload,
    });
  }
}

export default new EventService();
