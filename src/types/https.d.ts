export interface IDelete {
  url: string;
  body?: unknown;
}

export interface IPost extends IDelete {
  body?: string | object;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  headers?: Record<string, any>;
}

export type IPatch = IPost;

export type IPut = IPost;

export interface IGet extends IDelete {
  query?: Record<string, unknown>;
}
