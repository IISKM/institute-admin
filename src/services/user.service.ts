import type { IResponse } from "@/types/api";
import type { IUser } from "@/types/user";
import https from "@/utils/https";

class UserService {
  async getLoggedInUser(): Promise<IResponse<IUser>> {
    return await https.get({
      url: `/user/me`,
    });
  }

  async findAll(): Promise<IResponse<IUser[]>> {
    return await https.get({
      url: `/user`,
    });
  }

  async findOne(id: string): Promise<IResponse<IUser>> {
    return await https.get({
      url: `/user/${id}`,
    });
  }

  async update(id: string, payload: Partial<any>): Promise<IResponse<IUser>> {
    return await https.patch({
      url: `/user/${id}`,
      body: payload,
    });
  }

  async remove(id: string): Promise<IResponse<any>> {
    return await https.delete({
      url: `/user/${id}`,
    });
  }
}

export default new UserService();
