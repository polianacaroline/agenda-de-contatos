export type ContactCategory = 'pessoal' | 'trabalho' | 'familia' | 'outros';

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  notes?: string;
  category: ContactCategory;
  favorite: boolean;
  avatar_color?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnected: boolean;
  tableName: string;
}

export type ViewMode = 'grid' | 'table';

export type SortField = 'name' | 'created_at' | 'favorite';
export type SortOrder = 'asc' | 'desc';

export interface FilterOptions {
  search: string;
  category: string;
  onlyFavorites: boolean;
  sortBy: SortField;
  sortOrder: SortOrder;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}
