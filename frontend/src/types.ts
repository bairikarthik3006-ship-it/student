export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  course?: string;
  semester?: string;
  role: 'student' | 'admin';
}

export interface MaterialAnalysis {
  importantQuestions: string[];
  topics: string[];
  summary: string;
}

export interface Material {
  id: string;
  title: string;
  subject: string;
  semester: string;
  filePath: string;
  type: 'Notes' | 'Question Paper' | 'Summary';
  downloads: number;
  authorUid: string;
  authorName: string;
  createdAt: any;
  starCount: number;
  analysis?: MaterialAnalysis;
}

export interface UserActivity {
  userId: string;
  downloads: string[];
  starred: string[];
  recent: string[];
}
