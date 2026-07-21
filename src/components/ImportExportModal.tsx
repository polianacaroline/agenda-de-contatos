import React, { useState } from 'react';
import { X, Download, Upload, FileJson, FileSpreadsheet, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Contact } from '../types';
import { saveLocalContacts, getInitialDemoContacts } from '../lib/contactStorage';

interface ImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  contacts: Contact[];
  onContactsImported: () => void;
  showToast: (title: string, message?: string, type?: 'success' | 'error' | 'info') => void;
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  isOpen,
  onClose,
  contacts,
  onContactsImported,
  showToast,
}) => {
  const [csvInput, setCsvInput] = useState('');
  const [importCount, setImportCount] = useState<number | null>(null);

  if (!isOpen) return null;

  // Export JSON
  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(contacts, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `contatos_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Exportação concluída!', 'Arquivo JSON baixado com sucesso.', 'success');
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['nome', 'email', 'telefone', 'categoria', 'observacoes', 'favorito'];
    const rows = contacts.map((c) => [
      `"${c.name.replace(/"/g, '""')}"`,
      `"${c.email.replace(/"/g, '""')}"`,
      `"${c.phone.replace(/"/g, '""')}"`,
      `"${c.category}"`,
      `"${(c.notes || '').replace(/"/g, '""')}"`,
      c.favorite ? 'sim' : 'nao',
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `contatos_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    showToast('Exportação concluída!', 'Arquivo CSV baixado com sucesso.', 'success');
  };

  // Import JSON / CSV text
  const handleImportText = () => {
    if (!csvInput.trim()) {
      showToast('Campo vazio', 'Cole o conteúdo CSV ou JSON para importar.', 'error');
      return;
    }

    try {
      // Try JSON first
      if (csvInput.trim().startsWith('[') || csvInput.trim().startsWith('{')) {
        const parsed = JSON.parse(csvInput);
        const list = Array.isArray(parsed) ? parsed : [parsed];
        const validContacts: Contact[] = list.map((item, idx) => ({
          id: item.id || `imported-${Date.now()}-${idx}`,
          name: item.name || item.nome || 'Contato Importado',
          email: item.email || '',
          phone: item.phone || item.telefone || '',
          category: item.category || item.categoria || 'pessoal',
          notes: item.notes || item.observacoes || '',
          favorite: Boolean(item.favorite || item.favorito),
          avatar_color: item.avatar_color || '#3b82f6',
          created_at: item.created_at || new Date().toISOString(),
        }));

        saveLocalContacts([...validContacts, ...contacts]);
        setImportCount(validContacts.length);
        showToast('Importação concluída!', `${validContacts.length} contatos importados.`, 'success');
        onContactsImported();
        setCsvInput('');
        return;
      }

      // Try CSV line by line
      const lines = csvInput.trim().split('\n');
      if (lines.length === 0) return;

      const newContacts: Contact[] = [];
      const hasHeader = lines[0].toLowerCase().includes('nome') || lines[0].toLowerCase().includes('name');
      const startIdx = hasHeader ? 1 : 0;

      for (let i = startIdx; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        // Split by comma
        const parts = line.split(',').map((p) => p.replace(/^"|"$/g, '').trim());
        if (parts.length >= 1 && parts[0]) {
          newContacts.push({
            id: `imported-${Date.now()}-${i}`,
            name: parts[0],
            email: parts[1] || '',
            phone: parts[2] || '',
            category: (parts[3] as any) || 'pessoal',
            notes: parts[4] || '',
            favorite: parts[5]?.toLowerCase() === 'sim' || parts[5]?.toLowerCase() === 'true',
            avatar_color: '#3b82f6',
            created_at: new Date().toISOString(),
          });
        }
      }

      if (newContacts.length > 0) {
        saveLocalContacts([...newContacts, ...contacts]);
        setImportCount(newContacts.length);
        showToast('Importação concluída!', `${newContacts.length} contatos adicionados.`, 'success');
        onContactsImported();
        setCsvInput('');
      } else {
        showToast('Nenhum contato encontrado', 'Verifique o formato das linhas.', 'error');
      }
    } catch (err: any) {
      showToast('Erro ao importar', 'Formato inválido. Use JSON ou CSV.', 'error');
    }
  };

  const handleResetDemo = () => {
    saveLocalContacts(getInitialDemoContacts());
    onContactsImported();
    showToast('Lista restaurada!', 'Contatos demonstrativos restaurados.', 'info');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#111317] rounded-xl max-w-lg w-full shadow-2xl border border-[#22252a] overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 bg-[#0c0d0e] text-white flex items-center justify-between border-b border-[#22252a]">
          <div className="flex items-center gap-3">
            <FileSpreadsheet className="w-5 h-5 text-[#3ecf8e]" />
            <h3 className="text-base font-bold text-white">Importar & Exportar Contatos</h3>
          </div>
          <button onClick={onClose} className="text-[#5e6671] hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto text-xs">
          {/* Export Options */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Download className="w-4 h-4 text-[#3ecf8e]" />
              <span>Exportar seus {contacts.length} contatos</span>
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleExportCSV}
                className="flex items-center justify-center gap-2 p-3 rounded-xl border border-[#2e343d] bg-[#1c2025] hover:bg-[#282e36] text-[#e0e0e0] font-semibold transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#3ecf8e]" />
                <span>Baixar Planilha CSV</span>
              </button>

              <button
                onClick={handleExportJSON}
                className="flex items-center justify-center gap-2 p-3 rounded-xl border border-[#2e343d] bg-[#1c2025] hover:bg-[#282e36] text-[#e0e0e0] font-semibold transition-colors"
              >
                <FileJson className="w-4 h-4 text-blue-400" />
                <span>Baixar Dados JSON</span>
              </button>
            </div>
          </div>

          {/* Import Section */}
          <div className="border-t border-[#22252a] pt-5 space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-[#3ecf8e]" />
              <span>Importar Lista de Contatos</span>
            </h4>
            <p className="text-[#9da3ae]">
              Cole o texto em formato CSV (Nome, Email, Telefone, Categoria) ou arquivo JSON:
            </p>

            <textarea
              rows={4}
              placeholder={`Exemplo CSV:\nAna Silva, ana@email.com, (11) 99999-9999, trabalho\nCarlos Souza, carlos@email.com, (21) 98888-8888, pessoal`}
              value={csvInput}
              onChange={(e) => setCsvInput(e.target.value)}
              className="w-full p-3 border border-[#2e343d] rounded-xl font-mono text-[11px] focus:outline-none focus:border-[#3ecf8e] bg-[#1c2025] text-white placeholder-[#5e6671]"
            />

            <button
              onClick={handleImportText}
              disabled={!csvInput.trim()}
              className="w-full py-2 bg-[#3ecf8e] hover:bg-[#34b27b] text-[#0c0d0e] font-bold rounded-xl shadow-md disabled:opacity-50 transition-colors"
            >
              Importar Contatos
            </button>
          </div>

          {/* Restore Demo Data */}
          <div className="border-t border-[#22252a] pt-4 flex items-center justify-between bg-amber-500/10 p-3.5 rounded-xl border border-amber-500/30">
            <div>
              <p className="font-bold text-amber-300">Restaurar Exemplo</p>
              <p className="text-amber-400/80 text-[11px]">Recarrega os contatos de demonstração padrão.</p>
            </div>
            <button
              onClick={handleResetDemo}
              className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-semibold rounded-lg text-xs transition-colors"
            >
              Restaurar
            </button>
          </div>
        </div>

        <div className="px-6 py-4 bg-[#0c0d0e] border-t border-[#22252a] text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#1c2025] hover:bg-[#282e36] text-white border border-[#2e343d] rounded-lg text-xs font-semibold transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
