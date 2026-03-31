export type Response<T = void> = {
  success: boolean;
} & (T extends void ? {} : { data: T });

export type PaginationRequest = {
  page?: number;
  limit?: number;
  search?: string;
};

export type Pagination = {
  currentPage: number;
  totalCount: number;
  totalPages: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export type PaginatedData<T, K extends string> = Record<K, T[]> & {
  pagination: Pagination;
};

export type PaginatedResponse<T, K extends string> = Response<
  PaginatedData<T, K>
>;
