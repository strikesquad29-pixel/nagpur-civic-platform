// src/types/database.ts
//
// Hand-written mirror of supabase/migrations/*.sql. If you change the schema,
// update this file AND docs/DATABASE.md in the same PR (per PROJECT_CONTRACT.md
// "change the database schema without documenting it" rule).
//
// To regenerate from a live project instead of hand-maintaining this, once
// the Supabase CLI is linked:
//   npx supabase gen types typescript --project-id <ref> > src/types/database.ts

export type UserRole = 'citizen' | 'official' | 'admin';

export type IssueCategory =
  | 'road'
  | 'garbage'
  | 'water'
  | 'electricity'
  | 'traffic'
  | 'streetlight'
  | 'drainage'
  | 'public_safety'
  | 'environment'
  | 'other';

export type IssueSeverity = 'low' | 'medium' | 'high' | 'critical';

export type IssueStatus = 'reported' | 'verified' | 'in_progress' | 'resolved' | 'rejected';

export type MediaKind = 'image' | 'video' | 'none';

export type NotificationType =
  | 'status_change'
  | 'comment'
  | 'like'
  | 'official_update'
  | 'system';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          phone: string | null;
          ward: string | null;
          role: UserRole;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: never; // rows are created automatically by trg_on_auth_user_created
        Update: Partial<{
          full_name: string | null;
          avatar_url: string | null;
          phone: string | null;
          ward: string | null;
          role: UserRole; // admin-only at the DB level; frontend must gate this too
          is_active: boolean;
        }>;
      };

      issues: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string;
          category: IssueCategory;
          latitude: number;
          longitude: number;
          location_text: string | null;
          media_url: string | null;
          media_type: MediaKind;
          severity: IssueSeverity;
          urgency: number | null; // 1-5, AI-set
          impact: number | null; // 1-5, AI-set
          ai_score: number | null;
          engagement_score: number;
          priority_score: number | null;
          ai_summary: string | null;
          ai_reason: string | null;
          status: IssueStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          title: string;
          description: string;
          category: IssueCategory;
          latitude: number;
          longitude: number;
          location_text?: string | null;
          media_url?: string | null;
          media_type?: MediaKind;
          severity?: IssueSeverity;
          // urgency, impact, ai_score, engagement_score, priority_score,
          // ai_summary, ai_reason, status: NOT settable on insert by citizens;
          // omit them — DB defaults apply, AI pipeline fills them in later.
        };
        Update: Partial<{
          title: string;
          description: string;
          category: IssueCategory;
          latitude: number;
          longitude: number;
          location_text: string | null;
          media_url: string | null;
          media_type: MediaKind;
          // status/ai_score/priority_score/engagement_score/urgency/impact/
          // severity are blocked for citizens by trg_issues_protect_columns —
          // do not expose editable inputs for these in citizen UI.
        }>;
      };

      likes: {
        Row: { id: string; issue_id: string; user_id: string; created_at: string };
        Insert: { issue_id: string; user_id: string };
        Update: never;
      };

      comments: {
        Row: {
          id: string;
          issue_id: string;
          user_id: string;
          content: string;
          created_at: string;
          updated_at: string;
        };
        Insert: { issue_id: string; user_id: string; content: string };
        Update: Partial<{ content: string }>;
      };

      pins: {
        Row: { id: string; issue_id: string; user_id: string; created_at: string };
        Insert: { issue_id: string; user_id: string };
        Update: never;
      };

      official_updates: {
        Row: {
          id: string;
          issue_id: string;
          official_id: string;
          update_text: string;
          new_status: IssueStatus | null;
          proof_media_url: string | null;
          proof_media_type: MediaKind;
          created_at: string;
        };
        Insert: {
          issue_id: string;
          official_id: string;
          update_text: string;
          new_status?: IssueStatus | null;
          proof_media_url?: string | null;
          proof_media_type?: MediaKind;
        };
        Update: Partial<{
          update_text: string;
          new_status: IssueStatus | null;
          proof_media_url: string | null;
          proof_media_type: MediaKind;
        }>;
      };

      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: NotificationType;
          title: string;
          body: string | null;
          related_issue_id: string | null;
          is_read: boolean;
          created_at: string;
        };
        Insert: never; // written by the service role only
        Update: Partial<{ is_read: boolean }>;
      };
    };
  };
}
