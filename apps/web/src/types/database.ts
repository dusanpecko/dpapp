// Import from shared package
import type { Database as DB, Tables, TablesInsert, TablesUpdate, Enums, Json } from '@parochia/types';

// Re-export core types
export type { Json } from '@parochia/types';
// Better:
export type Database = DB;
export type { Tables, Enums };

// Helper Aliases (Legacy support)
export type InsertTables<T extends keyof DB['public']['Tables']> = TablesInsert<T>;
export type UpdateTables<T extends keyof DB['public']['Tables']> = TablesUpdate<T>;

// Shortcuts
export type Parish = Tables<'parishes'>
export type Profile = Tables<'profiles'>
export type Page = Tables<'pages'>
export type Post = Tables<'posts'>
export type Mass = Tables<'masses'>
export type Event = Tables<'events'>
export type Media = Tables<'media'>
export type Affiliate = Tables<'affiliates'>
export type Priest = Tables<'priests'>
export type Sacrament = Tables<'sacraments'>
export type ParishSchedule = Tables<'parish_schedules'>

// Enums
export type UserRole = DB['public']['Enums']['user_role']
export type PostType = DB['public']['Enums']['post_type']
export type PostStatus = DB['public']['Enums']['post_status']
export type ModuleType = DB['public']['Enums']['module_type']
export type SacramentType = DB['public']['Enums']['sacrament_type']
