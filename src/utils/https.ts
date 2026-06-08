import axios from "axios";
import QueryString from "query-string";
import type { IDelete, IGet, IPatch, IPost, IPut } from "@/types/https";
import { useBaseStore } from "@/hooks/store.hook";

class HttpFacade {
  private http;
  private isRefreshing = false;
  private failedQueue: Array<{ resolve: (value: unknown) => void; reject: (reason?: unknown) => void }> = [];

  constructor() {
    this.http = axios.create({
      withCredentials: true,
      baseURL: `${import.meta.env.VITE_BASE_URL}`,
      headers: { "content-type": "application/json" },
    });

    this.http.interceptors.request.use(
      (config) => {
        const token = useBaseStore.getState().accessToken;
        if (token) config.headers!.Authorization = "Bearer " + token;
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.http.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            return new Promise((resolve, reject) => {
              this.failedQueue.push({ resolve, reject });
            })
              .then((token) => {
                originalRequest.headers.Authorization = "Bearer " + token;
                return this.http(originalRequest);
              })
              .catch((err) => Promise.reject(err));
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const response = await axios.get(`${import.meta.env.VITE_BASE_URL}/auth/refresh-token`);
            const { accessToken } = response.data;

            useBaseStore.setState({ accessToken });
            this.processQueue(null, accessToken);

            originalRequest.headers.Authorization = "Bearer " + accessToken;
            return this.http(originalRequest);
          } catch (refreshError) {
            this.processQueue(refreshError, null);
            useBaseStore.setState({ accessToken: "" });

            if (typeof window !== "undefined") {
              window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
            }

            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  private processQueue(error: unknown, token: string | null) {
    this.failedQueue.forEach(({ resolve, reject }) => {
      if (error) {
        reject(error);
      } else {
        resolve(token);
      }
    });
    this.failedQueue = [];
  }

  post = async ({ url, body, headers = {} }: IPost) => {
    const response = await this.http.post(url, body, { headers });
    return response.data;
  };

  patch = async ({ url, body }: IPatch) => {
    const response = await this.http.patch(url, body);
    return response.data;
  };

  get = async ({ url, query = {} }: IGet) => {
    const queryString = Object.keys(query).length > 0 ? `?${QueryString.stringify(query)}` : "";
    const response = await this.http.get(`${url + queryString}`);
    return response.data;
  };

  delete = async ({ url }: IDelete) => {
    const response = await this.http.delete(url);
    return response.data;
  };

  put = async ({ url, body }: IPut) => {
    const response = await this.http.put(url, body);
    return response.data;
  };
}

export default new HttpFacade();
