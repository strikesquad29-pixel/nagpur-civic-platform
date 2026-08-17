// src/types/index.ts
// Convenience domain types for use across components/pages/services.
// Import from '@/types' rather than reaching into database.ts directly.

import type { Database, UserRole, IssueCategory, IssueSeverity, IssueStatus, MediaKind, NotificationType } from './database';

export type { UserRole, IssueCategory, IssueSeverity, IssueStatus, MediaKind, NotificationType, Database };

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Issue = Database['public']['Tables']['issues']['Row'];
export type Like = Database['public']['Tables']['likes']['Row'];
export type Comment = Database['public']['Tables']['comments']['Row'];
export type Pin = Database['public']['Tables']['pins']['Row'];
export type OfficialUpdate = Database['public']['Tables']['official_updates']['Row'];
export type Notification = Database['public']['Tables']['notifications']['Row'];

export type NewIssue = Database['public']['Tables']['issues']['Insert'];
export type NewComment = Database['public']['Tables']['comments']['Insert'];
export type NewOfficialUpdate = Database['public']['Tables']['official_updates']['Insert'];

// Issue joined with author + counts, the shape most feed/detail components want.
// Build this via a Supabase select with joins in src/services/issues.ts.
export interface IssueWithAuthor extends Issue {
  author: Pick<Profile, 'id' | 'full_name' | 'avatar_url'>;
  like_count?: number;
  comment_count?: number;
  liked_by_me?: boolean;
  pinned_by_me?: boolean;
}

export const ISSUE_CATEGORIES: IssueCategory[] = [
  'road',
  'garbage',
  'water',
  'electricity',
  'traffic',
  'streetlight',
  'drainage',
  'public_safety',
  'environment',
  'other',
];

export const ISSUE_STATUSES: IssueStatus[] = [
  'reported',
  'verified',
  'in_progress',
  'resolved',
  'rejected',
];

export const ISSUE_SEVERITIES: IssueSeverity[] = ['low', 'medium', 'high', 'critical'];
