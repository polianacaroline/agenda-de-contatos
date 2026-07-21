import { Contact } from '../types';
import { getSupabaseClient } from './supabase';

const LOCAL_STORAGE_KEY = 'supabase_contacts_app_local_data';

const DEFAULT_AVATAR_COLORS = [
  '#3b82f6', // blue
  '#10b981', // emerald
  '#8b5cf6', // purple
  '#f59e0b', // amber
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#6366f1', // indigo
];

export function getRandomAvatarColor(): string {
  const index = Math.floor(Math.random() * DEFAULT_AVATAR_COLORS.length);
  return DEFAULT_AVATAR_COLORS[index];
}

// Local Storage Handlers
export function getLocalContacts(): Contact[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return getInitialDemoContacts();
    return JSON.parse(raw);
  } catch {
    return getInitialDemoContacts();
  }
}

export function saveLocalContacts(contacts: Contact[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(contacts));
  } catch (err) {
    console.error('Error saving local contacts:', err);
  }
}

export function getInitialDemoContacts(): Contact[] {
  return [
    {
      id: 'demo-1',
      name: 'Ana Silva',
      email: 'ana.silva@exemplo.com.br',
      phone: '(11) 98765-4321',
      notes: 'Gerente de Projetos',
      category: 'trabalho',
      favorite: true,
      avatar_color: '#3b82f6',
      created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      id: 'demo-2',
      name: 'Carlos Oliveira',
      email: 'carlos.dev@exemplo.com.br',
      phone: '(21) 99876-5432',
      notes: 'Desenvolvedor Frontend',
      category: 'trabalho',
      favorite: false,
      avatar_color: '#10b981',
      created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'demo-3',
      name: 'Mariana Santos',
      email: 'mari.santos@email.com',
      phone: '(31) 97654-3210',
      notes: 'Aniversário em 15 de Outubro',
      category: 'pessoal',
      favorite: true,
      avatar_color: '#ec4899',
      created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    },
  ];
}

// Main Data Fetching
export async function fetchContacts(): Promise<{
  contacts: Contact[];
  source: 'supabase' | 'local';
  error?: string;
}> {
  const client = getSupabaseClient();

  if (client) {
    try {
      const { data, error } = await client
        .from('contacts')
        .select('*')
        .order('name', { ascending: true });

      if (error) {
        console.warn('Supabase fetch error, falling back to local:', error.message);
        return {
          contacts: getLocalContacts(),
          source: 'local',
          error: `Erro no Supabase: ${error.message}. Exibindo dados locais.`,
        };
      }

      // Map Supabase fields to Contact object
      const formatted: Contact[] = (data || []).map((item) => ({
        id: item.id,
        name: item.name || '',
        email: item.email || '',
        phone: item.phone || '',
        notes: item.notes || '',
        category: item.category || 'pessoal',
        favorite: Boolean(item.favorite),
        avatar_color: item.avatar_color || getRandomAvatarColor(),
        created_at: item.created_at,
        updated_at: item.updated_at,
      }));

      // Cache locally as backup
      saveLocalContacts(formatted);

      return {
        contacts: formatted,
        source: 'supabase',
      };
    } catch (err: any) {
      return {
        contacts: getLocalContacts(),
        source: 'local',
        error: `Erro ao conectar: ${err?.message || 'Falha de rede'}. Usando dados locais.`,
      };
    }
  }

  // If no Supabase client configured, return local contacts
  return {
    contacts: getLocalContacts(),
    source: 'local',
  };
}

// Add Contact
export async function addContact(
  contactData: Omit<Contact, 'id' | 'created_at' | 'updated_at'>
): Promise<{ contact: Contact; source: 'supabase' | 'local'; error?: string }> {
  const client = getSupabaseClient();
  const avatarColor = contactData.avatar_color || getRandomAvatarColor();

  if (client) {
    try {
      const payload = {
        name: contactData.name,
        email: contactData.email || '',
        phone: contactData.phone || '',
        notes: contactData.notes || '',
        category: contactData.category || 'pessoal',
        favorite: contactData.favorite || false,
        avatar_color: avatarColor,
      };

      const { data, error } = await client
        .from('contacts')
        .insert([payload])
        .select()
        .single();

      if (error) {
        throw new Error(error.message);
      }

      const newContact: Contact = {
        id: data.id,
        name: data.name,
        email: data.email,
        phone: data.phone,
        notes: data.notes,
        category: data.category,
        favorite: data.favorite,
        avatar_color: data.avatar_color,
        created_at: data.created_at,
      };

      // Sync local cache
      const currentLocal = getLocalContacts();
      saveLocalContacts([newContact, ...currentLocal]);

      return { contact: newContact, source: 'supabase' };
    } catch (err: any) {
      console.warn('Falling back to local save due to Supabase error:', err);
    }
  }

  // Local fallback
  const localContact: Contact = {
    ...contactData,
    id: `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    avatar_color: avatarColor,
    created_at: new Date().toISOString(),
  };

  const updatedLocal = [localContact, ...getLocalContacts()];
  saveLocalContacts(updatedLocal);

  return {
    contact: localContact,
    source: 'local',
    error: client ? 'Erro no Supabase. Salvo localmente no navegador.' : undefined,
  };
}

// Update Contact
export async function updateContact(
  contact: Contact
): Promise<{ contact: Contact; source: 'supabase' | 'local'; error?: string }> {
  const client = getSupabaseClient();

  if (client && !contact.id.startsWith('local-') && !contact.id.startsWith('demo-')) {
    try {
      const payload = {
        name: contact.name,
        email: contact.email || '',
        phone: contact.phone || '',
        notes: contact.notes || '',
        category: contact.category,
        favorite: contact.favorite,
        avatar_color: contact.avatar_color,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await client
        .from('contacts')
        .update(payload)
        .eq('id', contact.id)
        .select()
        .single();

      if (error) {
        throw new Error(error.message);
      }

      const updated: Contact = {
        id: data.id,
        name: data.name,
        email: data.email,
        phone: data.phone,
        notes: data.notes,
        category: data.category,
        favorite: data.favorite,
        avatar_color: data.avatar_color,
        created_at: data.created_at,
        updated_at: data.updated_at,
      };

      // Update local storage
      const currentLocal = getLocalContacts().map((c) => (c.id === contact.id ? updated : c));
      saveLocalContacts(currentLocal);

      return { contact: updated, source: 'supabase' };
    } catch (err: any) {
      console.warn('Falling back to local update:', err);
    }
  }

  // Local Update
  const currentLocal = getLocalContacts().map((c) => (c.id === contact.id ? contact : c));
  saveLocalContacts(currentLocal);

  return { contact, source: 'local' };
}

// Delete Contact
export async function deleteContact(
  id: string
): Promise<{ success: boolean; source: 'supabase' | 'local'; error?: string }> {
  const client = getSupabaseClient();

  if (client && !id.startsWith('local-') && !id.startsWith('demo-')) {
    try {
      const { error } = await client.from('contacts').delete().eq('id', id);

      if (error) {
        throw new Error(error.message);
      }

      const currentLocal = getLocalContacts().filter((c) => c.id !== id);
      saveLocalContacts(currentLocal);

      return { success: true, source: 'supabase' };
    } catch (err: any) {
      console.warn('Supabase delete failed, removing locally:', err);
    }
  }

  const currentLocal = getLocalContacts().filter((c) => c.id !== id);
  saveLocalContacts(currentLocal);

  return { success: true, source: 'local' };
}

// Migrate Local Contacts to Supabase
export async function migrateLocalContactsToSupabase(): Promise<{
  migratedCount: number;
  errorsCount: number;
}> {
  const client = getSupabaseClient();
  if (!client) return { migratedCount: 0, errorsCount: 0 };

  const localContacts = getLocalContacts();
  let migratedCount = 0;
  let errorsCount = 0;

  for (const c of localContacts) {
    try {
      const payload = {
        name: c.name,
        email: c.email || '',
        phone: c.phone || '',
        notes: c.notes || '',
        category: c.category || 'pessoal',
        favorite: c.favorite || false,
        avatar_color: c.avatar_color || getRandomAvatarColor(),
      };

      const { error } = await client.from('contacts').insert([payload]);
      if (error) {
        errorsCount++;
      } else {
        migratedCount++;
      }
    } catch {
      errorsCount++;
    }
  }

  return { migratedCount, errorsCount };
}
