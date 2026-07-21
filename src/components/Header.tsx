import React from 'react';
import { Database, Plus, SlidersHorizontal, ArrowUpDown, Sparkles, UserPlus, FileSpreadsheet } from 'lucide-react';

interface HeaderProps {
  isConnectedToSupabase: boolean;
  contactCount: number;
  onOpenAddModal: () => void;
  onOpenSupabaseModal: () => void;
  onOpenImportExportModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isConnectedToSupabase,
  contactCount,
  onOpenAddModal,
  onOpenSupabaseModal,
  onOpenImportExportModal,
}) => {
  return (
    <header className="bg-[#111317] border-b border-[#22252a] sticky top-0 z-20 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* App Branding */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#3ecf8e] text-[#0c0d0e] flex items-center justify-center font-extrabold shadow-sm">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-white tracking-tight">
                  Contatos
                </h1>
                <span className="bg-[#1c2025] text-[#3ecf8e] text-xs font-semibold px-2.5 py-0.5 rounded-full border border-[#2e343d]">
                  {contactCount} {contactCount === 1 ? 'contato' : 'contatos'}
                </span>
              </div>
              <p className="text-xs text-[#9da3ae]">
                Sincronizado e salvo via Supabase Database
              </p>
            </div>
          </div>

          {/* Action Controls & Supabase Status */}
          <div className="flex items-center flex-wrap gap-2 sm:gap-3">
            {/* Supabase Status Button */}
            <button
              onClick={onOpenSupabaseModal}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                isConnectedToSupabase
                  ? 'bg-[#3ecf8e]/10 text-[#3ecf8e] border-[#3ecf8e]/30 hover:bg-[#3ecf8e]/20'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isConnectedToSupabase ? 'bg-[#3ecf8e] animate-pulse shadow-[0_0_8px_#3ecf8e]' : 'bg-amber-400'
                }`}
              />
              <Database className="w-3.5 h-3.5" />
              <span>{isConnectedToSupabase ? 'Supabase Conectado' : 'Configurar Supabase'}</span>
            </button>

            {/* Import / Export Button */}
            <button
              onClick={onOpenImportExportModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#9da3ae] bg-[#1c2025] hover:text-white hover:bg-[#282e36] border border-[#2e343d] transition-colors"
              title="Importar ou Exportar Contatos"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#5e6671]" />
              <span className="hidden md:inline">Importar/Exportar</span>
            </button>

            {/* Add Contact CTA */}
            <button
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#3ecf8e] hover:bg-[#34b27b] text-[#0c0d0e] rounded-lg text-xs font-bold shadow-md transition-all active:scale-95"
            >
              <UserPlus className="w-4 h-4" />
              <span>Novo Contato</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
