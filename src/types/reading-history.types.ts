
export interface ReadingHistoryArticle {
  _id: string;
  title: string;
  slug: string;
  description: string;
  coverImage: string | null;
  publishedAt: string | null;
  category: {
    _id: string;
    name: string;
    slug: string;
  } | null;
  source: {
    _id: string;
    name: string;
  } | null;
}

export interface ReadingHistoryItem {
  _id: string;
  user: string;
  article: ReadingHistoryArticle | null;
  lastReadAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReadingHistoryPagination {
  totalItems: number;
  currentPage: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ReadingHistoryResponse {
  history: ReadingHistoryItem[];
  pagination: ReadingHistoryPagination;
}
