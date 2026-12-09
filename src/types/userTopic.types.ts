
export interface UserTopic {
  _id: string;
  userId: string;
  topic: string;
  keywords: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserTopicInput {
  topic: string;
  keywords: string[];
}

export interface UpdateUserTopicInput {
  topic?: string;
  keywords?: string[];
}

export interface UpdateUserTopicStatusInput {
  isActive: boolean;
}
