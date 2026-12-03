
export type ExplanationLevel =| "beginner"| "intermediate"| "expert";
export type AILanguage = "en" | "ta";

export interface ArticleSummaries {
  short: string;
  medium: string;
  detailed: string;
}

export interface ImportantTerm {
  term: string;
  meaning: string;
}

export interface NewsExplanation {
  headline: string;
  explanation: string;
  summaries: ArticleSummaries;
  key_takeaways: string[];
  important_terms: ImportantTerm[];
  limitations: string[];
}

export type EntityType =
  | "PERSON"
  | "ORGANIZATION"
  | "COMPANY"
  | "COUNTRY"
  | "LOCATION"
  | "DATE"
  | "MONEY"
  | "PERCENTAGE";

export interface ExtractedEntity {
  name: string;
  entity_type: EntityType;
  context: string;
  evidence: string;
}

export interface EntityExtractionResponse {
  success: boolean;
  count: number;
  entities: ExtractedEntity[];
}


export type NewsCategory =
  | "Politics"
  | "Technology"
  | "Business"
  | "Sports"
  | "Entertainment"
  | "Science"
  | "Health"
  | "World"
  | "India";

export interface NewsClassification {
  primary_category: NewsCategory;
  secondary_categories: NewsCategory[];
  confidence: number;
  reasoning: string;
  evidence: string;
}

export interface NewsClassificationResponse {
  success: boolean;
  classification: NewsClassification;
}

export type SentimentLabel = | "POSITIVE" | "NEGATIVE" | "NEUTRAL" | "MIXED" | "UNCERTAIN";

export interface NewsSentiment {
  sentiment: SentimentLabel;
  confidence: number;
  reasoning: string;
  key_factors: string[];
  evidence: string;
}

export interface NewsSentimentResponse {
  success: boolean;
  analysis: NewsSentiment;
}

export interface MultilingualNews {
  translated_title: string;
  translated_description: string;
  translated_content: string;
  explanation: string;
  short_summary: string;
  medium_summary: string;
  detailed_summary: string;
  key_takeaways: string[];
}

export interface MultilingualNewsResponse {
  success: boolean;
  source_language: AILanguage;
  target_language: AILanguage;
  result: MultilingualNews;
}
