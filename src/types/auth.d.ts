import { IUser } from "./user";

export interface ILoginPayLoad {
  email: string;
  password: string;
}

export interface ILoginResponse {
  accessToken: string;
  user: IUser;
}
