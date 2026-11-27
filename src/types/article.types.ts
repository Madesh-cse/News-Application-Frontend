
export type ArticleStatus = "draft" | "published" | "archived";

export interface ArticleCategory {
  _id: string;
  name: string;
  slug: string;
}

export interface ArticleSource {
  _id: string;
  name: string;
  websiteUrl?: string;
}

export interface Article {
  _id: string;
  title: string;
  slug: string;
  description: string;
  content: string | null;
  coverImage: string | null;

  author: string | null;
  category: ArticleCategory;
  source: ArticleSource | null;

  status: ArticleStatus;
  tags: string[];
  viewCount: number;
  isFeatured: boolean;

  publishedAt: string | null;
  isExternal: boolean;
  articleUrl: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  count?: number;
  data: T;
}
