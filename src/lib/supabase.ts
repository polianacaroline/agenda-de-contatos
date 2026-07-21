import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SupabaseConfig } from '../types';

const STORAGE_KEY_URL = 'supabase_custom_url';
const STORAGE_KEY_KEY = 'supabase_custom_anon_key';

export function getStoredSupabaseConfig(): { url: string; anonKey: string } {
  const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

  const customUrl = localStorage.getItem(STORAGE_KEY_URL) || '';
  const customKey = localStorage.getItem(STORAGE_KEY_KEY) || '';

  return {
    url: customUrl || envUrl,
    anonKey: customKey || envKey,
  };
}

export function saveStoredSupabaseConfig(url: string, anonKey: string) {
  if (url) {
    localStorage.setItem(STORAGE_KEY_URL, url.trim());
  } else {
    localStorage.removeItem(STORAGE_KEY_URL);
  }

  if (anonKey) {
    localStorage.setItem(STORAGE_KEY_KEY, anonKey.trim());
  } else {
    localStorage.removeItem(STORAGE_KEY_KEY);
  }
}

let supabaseInstance: SupabaseClient | null = null;
let currentConfigKey = '';

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey } = getStoredSupabaseConfig();

  if (!url || !anonKey) {
    supabaseInstance = null;
    return null;
  }

  const key = `${url}_${anonKey}`;
  if (supabaseInstance && currentConfigKey === key) {
    return supabaseInstance;
  }

  try {
    supabaseInstance = createClient(url, anonKey, {
      auth: {
        persistSession: false,
      },
    });
    currentConfigKey = key;
    return supabaseInstance;
  } catch (err) {
    console.error('Error initializing Supabase client:', err);
    supabaseInstance = null;
    return null;
  }
}

export async function testSupabaseConnection(
  customUrl?: string,
  customKey?: string
): Promise<{ success: boolean; message: string; tableExists?: boolean }> {
  const url = customUrl !== undefined ? customUrl : getStoredSupabaseConfig().url;
  const anonKey = customKey !== undefined ? customKey : getStoredSupabaseConfig().anonKey;

  if (!url || !anonKey) {
    return {
      success: false,
      message: 'URL e Chave Anônima do Supabase são necessárias.',
    };
  }

  try {
    const testClient = createClient(url, anonKey, { auth: { persistSession: false } });
    
    // Attempt to query the contacts table
    const { data, error } = await testClient.from('contacts').select('count', { count: 'exact', head: true });

    if (error) {
      if (error.code === '42P01' || error.message.includes('relation "contacts" does not exist') || error.message.includes('contacts')) {
        return {
          success: true,
          tableExists: false,
          message: 'Conectado ao Supabase! Porém a tabela "contacts" ainda não foi criada.',
        };
      }
      return {
        success: false,
        message: `Erro na conexão: ${error.message}`,
      };
    }

    return {
      success: true,
      tableExists: true,
      message: 'Conexão estabelecida com sucesso com a tabela "contacts" no Supabase!',
    };
  } catch (err: any) {
    return {
      success: false,
      message: `Falha na requisição: ${err?.message || 'Verifique a URL e a Chave do Supabase.'}`,
    };
  }
}

export const SUPABASE_SQL_SETUP = `-- Script SQL completo com Políticas de Segurança (RLS) ativas para Supabase
-- Copie e cole este código no "SQL Editor" no painel do seu projeto Supabase

-- 1. Criar a tabela de contatos
CREATE TABLE IF NOT EXISTS public.contacts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  category TEXT DEFAULT 'pessoal',
  favorite BOOLEAN DEFAULT false,
  avatar_color TEXT DEFAULT '#3ecf8e',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Conceder permissões de esquema e tabela para os papéis do Supabase (anon e authenticated)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON TABLE public.contacts TO anon, authenticated, service_role, postgres;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- 3. Ativar Segurança de Nível de Linha (RLS - Row Level Security)
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

-- 4. Remover políticas antigas se existirem para evitar conflitos
DROP POLICY IF EXISTS "Permitir leitura pública de contatos" ON public.contacts;
DROP POLICY IF EXISTS "Permitir inserção pública de contatos" ON public.contacts;
DROP POLICY IF EXISTS "Permitir atualização pública de contatos" ON public.contacts;
DROP POLICY IF EXISTS "Permitir exclusão pública de contatos" ON public.contacts;
DROP POLICY IF EXISTS "Acesso total aos contatos anonimos" ON public.contacts;

-- 5. Criar políticas ativas de Leitura, Inserção, Edição e Exclusão (para chave anon e authenticated)
CREATE POLICY "Permitir leitura pública de contatos"
ON public.contacts FOR SELECT
TO anon, authenticated, public
USING (true);

CREATE POLICY "Permitir inserção pública de contatos"
ON public.contacts FOR INSERT
TO anon, authenticated, public
WITH CHECK (true);

CREATE POLICY "Permitir atualização pública de contatos"
ON public.contacts FOR UPDATE
TO anon, authenticated, public
USING (true)
WITH CHECK (true);

CREATE POLICY "Permitir exclusão pública de contatos"
ON public.contacts FOR DELETE
TO anon, authenticated, public
USING (true);

-- 6. Habilitar sincronização em tempo real (opcional)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'contacts'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.contacts;
  END IF;
EXCEPTION
  WHEN OTHERS THEN NULL;
END $$;
`;
