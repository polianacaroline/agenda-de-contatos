import React, { useState, useEffect } from 'react';
import {
  X,
  Database,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
  Sparkles,
  Key,
  Globe,
  UploadCloud,
} from 'lucide-react';
import {
  getStoredSupabaseConfig,
  saveStoredSupabaseConfig,
  testSupabaseConnection,
  SUPABASE_SQL_SETUP,
} from '../lib/supabase';
import { migrateLocalContactsToSupabase } from '../lib/contactStorage';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigUpdated: () => void;
  showToast: (title: string, message?: string, type?: 'success' | 'error' | 'info') => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({
  isOpen,
  onClose,
  onConfigUpdated,
  showToast,
}) => {
  const [url, setUrl] = useState('');
  const [anonKey, setAnonKey] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    tableExists?: boolean;
  } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [isMigrating, setIsMigrating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const stored = getStoredSupabaseConfig();
      setUrl(stored.url);
      setAnonKey(stored.anonKey);
      if (stored.url && stored.anonKey) {
        handleTestConnection(stored.url, stored.anonKey);
      } else {
        setTestResult(null);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTestConnection = async (testUrl?: string, testKey?: string) => {
    setIsTesting(true);
    setTestResult(null);
    const u = testUrl !== undefined ? testUrl : url;
    const k = testKey !== undefined ? testKey : anonKey;

    const res = await testSupabaseConnection(u, k);
    setTestResult(res);
    setIsTesting(false);
  };

  const handleSave = () => {
    saveStoredSupabaseConfig(url, anonKey);
    onConfigUpdated();
    showToast('Configurações salvas!', 'As credenciais do Supabase foram atualizadas.', 'success');
    onClose();
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SETUP);
    setCopiedSql(true);
    showToast('Script SQL copiado!', 'Cole no SQL Editor do Supabase.', 'success');
    setTimeout(() => setCopiedSql(false), 3000);
  };

  const handleMigrate = async () => {
    setIsMigrating(true);
    const { migratedCount, errorsCount } = await migrateLocalContactsToSupabase();
    setIsMigrating(false);

    if (migratedCount > 0) {
      showToast(
        'Migração concluída!',
        `${migratedCount} contato(s) migrado(s) para o Supabase com sucesso.`,
        'success'
      );
      onConfigUpdated();
    } else {
      showToast(
        'Erro na migração',
        'Não foi possível enviar os contatos. Verifique se a tabela "contacts" existe no Supabase.',
        'error'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#111317] rounded-xl max-w-2xl w-full shadow-2xl border border-[#22252a] overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#0c0d0e] text-white flex items-center justify-between border-b border-[#22252a]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#3ecf8e]/20 text-[#3ecf8e] flex items-center justify-center border border-[#3ecf8e]/30">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Conexão com o Supabase
              </h2>
              <p className="text-xs text-[#9da3ae]">
                Salve e sincronize todos os seus contatos na nuvem
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#5e6671] hover:text-white p-1 rounded-lg hover:bg-[#1c2025] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Status Alert Banner */}
          {testResult && (
            <div
              className={`p-4 rounded-xl border flex items-start gap-3 text-xs ${
                testResult.success
                  ? testResult.tableExists === false
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                    : 'bg-[#3ecf8e]/10 border-[#3ecf8e]/30 text-[#3ecf8e]'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              {testResult.success ? (
                testResult.tableExists === false ? (
                  <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-[#3ecf8e] shrink-0 mt-0.5" />
                )
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <p className="font-semibold text-sm mb-0.5">
                  {testResult.success
                    ? testResult.tableExists === false
                      ? 'Conectado ao Projeto! Tabela PENDENTE'
                      : 'Supabase Conectado e Operacional'
                    : 'Falha na Conexão'}
                </p>
                <p className="leading-relaxed opacity-90">{testResult.message}</p>
              </div>
            </div>
          )}

          {/* Setup Instructions Cards */}
          <div className="bg-[#1c2025] border border-[#2e343d] rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-[#3ecf8e]" />
              <span>Como configurar seu Supabase em 2 passos:</span>
            </div>

            <ol className="text-xs text-[#9da3ae] space-y-2 list-decimal list-inside pl-1">
              <li>
                Acesse seu painel no{' '}
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#3ecf8e] font-semibold hover:underline inline-flex items-center gap-0.5"
                >
                  supabase.com <ExternalLink className="w-3 h-3" />
                </a>{' '}
                e crie um projeto.
              </li>
              <li>
                Copie a <strong>Project URL</strong> e a <strong>anon key</strong> em <i>Project Settings &gt; API</i> e cole abaixo.
              </li>
            </ol>
          </div>

          {/* Form Credentials */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#9da3ae] mb-1 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#5e6671]" />
                <span>Supabase URL (Projeto)</span>
              </label>
              <input
                type="text"
                placeholder="https://xyzxyz.supabase.co"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-[#2e343d] rounded-lg focus:outline-none focus:border-[#3ecf8e] font-mono bg-[#1c2025] text-white placeholder-[#5e6671]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9da3ae] mb-1 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-[#5e6671]" />
                <span>Supabase Anon Key (Chave Anônima)</span>
              </label>
              <input
                type="password"
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-[#2e343d] rounded-lg focus:outline-none focus:border-[#3ecf8e] font-mono bg-[#1c2025] text-white placeholder-[#5e6671]"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleTestConnection()}
                disabled={isTesting || !url || !anonKey}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#1c2025] hover:bg-[#282e36] text-[#e0e0e0] text-xs font-semibold rounded-lg border border-[#2e343d] disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                <span>{isTesting ? 'Testando...' : 'Testar Conexão'}</span>
              </button>
            </div>
          </div>

          {/* SQL Script Section */}
          <div className="border-t border-[#22252a] pt-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Script de Criação de Tabela (SQL)
                </h3>
                <p className="text-xs text-[#9da3ae]">
                  Execute no SQL Editor do Supabase para criar a tabela <code className="text-[#3ecf8e]">contacts</code>.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopySql}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1c2025] hover:bg-[#282e36] text-white text-xs font-medium rounded-lg border border-[#2e343d] transition-colors shadow-xs"
              >
                {copiedSql ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#3ecf8e]" />
                    <span>Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#5e6671]" />
                    <span>Copiar SQL</span>
                  </>
                )}
              </button>
            </div>

            <pre className="bg-[#0c0d0e] text-[#3ecf8e] p-3.5 rounded-xl text-[11px] font-mono leading-relaxed overflow-x-auto max-h-40 border border-[#22252a] selection:bg-[#3ecf8e]/30">
              {SUPABASE_SQL_SETUP}
            </pre>
          </div>

          {/* Local Migration Section */}
          <div className="bg-[#3ecf8e]/10 border border-[#3ecf8e]/30 rounded-xl p-4 flex items-center justify-between gap-4">
            <div>
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <UploadCloud className="w-4 h-4 text-[#3ecf8e]" />
                <span>Enviar Contatos Locais para o Supabase</span>
              </h4>
              <p className="text-xs text-[#9da3ae] mt-0.5">
                Se você já possui contatos salvos no navegador, envie-os direto para a nuvem.
              </p>
            </div>

            <button
              onClick={handleMigrate}
              disabled={isMigrating || !testResult?.success || testResult.tableExists === false}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#3ecf8e] hover:bg-[#34b27b] text-[#0c0d0e] text-xs font-bold rounded-lg disabled:opacity-50 transition-colors shadow-xs shrink-0"
            >
              {isMigrating ? 'Enviando...' : 'Migrar para Nuvem'}
            </button>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-[#0c0d0e] border-t border-[#22252a] flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-[#9da3ae] hover:text-white transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 bg-[#3ecf8e] hover:bg-[#34b27b] text-[#0c0d0e] text-xs font-bold rounded-lg shadow-md transition-all"
          >
            Salvar Conexão
          </button>
        </div>
      </div>
    </div>
  );
};
