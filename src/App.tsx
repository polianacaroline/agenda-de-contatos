import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Users,
  Plus,
  Star,
  Database,
  Search,
  Sparkles,
  Phone,
  Mail,
  RefreshCw,
  Trash2,
  UserPlus,
  Heart,
  CheckCircle2,
  Briefcase,
  User,
} from 'lucide-react';
import { Contact, FilterOptions, ViewMode, ToastMessage } from './types';
import {
  fetchContacts,
  addContact,
  updateContact,
  deleteContact,
} from './lib/contactStorage';
import { testSupabaseConnection } from './lib/supabase';
import { Header } from './components/Header';
import { ContactFilters } from './components/ContactFilters';
import { ContactCard } from './components/ContactCard';
import { ContactTableRow } from './components/ContactTableRow';
import { ContactFormModal } from './components/ContactFormModal';
import { SupabaseConfigModal } from './components/SupabaseConfigModal';
import { ContactDetailModal } from './components/ContactDetailModal';
import { ImportExportModal } from './components/ImportExportModal';
import { Toast } from './components/Toast';

export default function App() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnectedToSupabase, setIsConnectedToSupabase] = useState(false);

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [isImportExportModalOpen, setIsImportExportModalOpen] = useState(false);

  // Filters & View
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [filters, setFilters] = useState<FilterOptions>({
    search: '',
    category: '',
    onlyFavorites: false,
    sortBy: 'name',
    sortOrder: 'asc',
  });

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback(
    (title: string, message?: string, type: 'success' | 'error' | 'info' = 'info') => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { id, title, message, type }]);
    },
    []
  );

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Check Supabase connection and load contacts
  const loadData = useCallback(async () => {
    setIsLoading(true);

    // Test Supabase status
    const testRes = await testSupabaseConnection();
    setIsConnectedToSupabase(testRes.success && testRes.tableExists !== false);

    // Fetch contacts
    const res = await fetchContacts();
    setContacts(res.contacts);
    setIsLoading(false);

    if (res.error) {
      addToast('Aviso de Armazenamento', res.error, 'info');
    }
  }, [addToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle Save / Edit Contact
  const handleSaveContact = async (
    contactData: Omit<Contact, 'id' | 'created_at' | 'updated_at'> | Contact
  ) => {
    if ('id' in contactData && contactData.id) {
      // Edit
      const res = await updateContact(contactData as Contact);
      setContacts((prev) => prev.map((c) => (c.id === res.contact.id ? res.contact : c)));
      addToast(
        'Contato atualizado!',
        res.source === 'supabase' ? 'Salvo diretamente no Supabase.' : 'Salvo no navegador.',
        'success'
      );
    } else {
      // Create
      const res = await addContact(contactData);
      setContacts((prev) => [res.contact, ...prev]);
      addToast(
        'Contato criado!',
        res.source === 'supabase' ? 'Salvo com sucesso no Supabase!' : 'Salvo em armazenamento local.',
        'success'
      );
    }
  };

  // Toggle Favorite
  const handleToggleFavorite = async (contact: Contact) => {
    const updated = { ...contact, favorite: !contact.favorite };
    setContacts((prev) => prev.map((c) => (c.id === contact.id ? updated : c)));

    await updateContact(updated);
    addToast(
      updated.favorite ? 'Adicionado aos Favoritos' : 'Removido dos Favoritos',
      contact.name,
      'info'
    );
  };

  // Delete Contact
  const handleDeleteContact = async (id: string) => {
    const target = contacts.find((c) => c.id === id);
    const confirmDelete = window.confirm(
      `Tem certeza que deseja excluir o contato "${target?.name || 'selecionado'}"?`
    );
    if (!confirmDelete) return;

    setContacts((prev) => prev.filter((c) => c.id !== id));
    await deleteContact(id);
    addToast('Contato excluído', target?.name, 'info');
  };

  // Filter and Sort contacts
  const filteredContacts = useMemo(() => {
    return contacts
      .filter((contact) => {
        // Search term
        if (filters.search.trim()) {
          const q = filters.search.toLowerCase().trim();
          const matchName = contact.name.toLowerCase().includes(q);
          const matchEmail = contact.email.toLowerCase().includes(q);
          const matchPhone = contact.phone.replace(/\D/g, '').includes(q.replace(/\D/g, '')) || contact.phone.toLowerCase().includes(q);
          if (!matchName && !matchEmail && !matchPhone) return false;
        }

        // Category
        if (filters.category && contact.category !== filters.category) {
          return false;
        }

        // Favorites
        if (filters.onlyFavorites && !contact.favorite) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === 'favorite') {
          if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
        }

        if (filters.sortBy === 'created_at') {
          const dateA = new Date(a.created_at || 0).getTime();
          const dateB = new Date(b.created_at || 0).getTime();
          return filters.sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
        }

        // Default Name sort
        const nameA = a.name.toLowerCase();
        const nameB = b.name.toLowerCase();
        if (filters.sortOrder === 'asc') return nameA.localeCompare(nameB, 'pt-BR');
        return nameB.localeCompare(nameA, 'pt-BR');
      });
  }, [contacts, filters]);

  // Statistics
  const stats = useMemo(() => {
    const total = contacts.length;
    const favorites = contacts.filter((c) => c.favorite).length;
    const trabalho = contacts.filter((c) => c.category === 'trabalho').length;
    const pessoal = contacts.filter((c) => c.category === 'pessoal').length;
    return { total, favorites, trabalho, pessoal };
  }, [contacts]);

  return (
    <div className="min-h-screen bg-[#0c0d0e] text-[#e0e0e0] font-sans flex flex-col antialiased selection:bg-[#3ecf8e]/30 selection:text-[#3ecf8e]">
      {/* Toast Provider */}
      <Toast toasts={toasts} onDismiss={removeToast} />

      {/* Main Header */}
      <Header
        isConnectedToSupabase={isConnectedToSupabase}
        contactCount={contacts.length}
        onOpenAddModal={() => {
          setEditingContact(null);
          setIsFormModalOpen(true);
        }}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        onOpenImportExportModal={() => setIsImportExportModalOpen(true)}
      />

      {/* Main Dashboard Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Banner callout if Supabase is not connected */}
        {!isConnectedToSupabase && (
          <div className="bg-[#111317] border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/20">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  Modo de Armazenamento Local Ativo
                </h2>
                <p className="text-xs text-[#9da3ae] mt-0.5">
                  Você pode salvar contatos normalmente! Para salvar diretamente no seu banco de dados <strong className="text-white">Supabase</strong>, configure a URL e a Chave Anônima.
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsSupabaseModalOpen(true)}
              className="px-3.5 py-2 bg-[#3ecf8e] hover:bg-[#34b27b] text-[#0c0d0e] rounded-xl text-xs font-bold shrink-0 shadow-md transition-colors"
            >
              Conectar Supabase
            </button>
          </div>
        )}

        {/* Quick Stats Summary Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-[#111317] p-3.5 rounded-2xl border border-[#22252a] shadow-xs flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#1c2025] text-[#3ecf8e] flex items-center justify-center border border-[#2e343d]">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-[#5e6671] uppercase">Total</p>
              <p className="text-base font-extrabold text-white">{stats.total}</p>
            </div>
          </div>

          <div className="bg-[#111317] p-3.5 rounded-2xl border border-[#22252a] shadow-xs flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#1c2025] text-amber-400 flex items-center justify-center border border-[#2e343d]">
              <Star className="w-4 h-4 fill-amber-400" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-[#5e6671] uppercase">Favoritos</p>
              <p className="text-base font-extrabold text-white">{stats.favorites}</p>
            </div>
          </div>

          <div className="bg-[#111317] p-3.5 rounded-2xl border border-[#22252a] shadow-xs flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#1c2025] text-emerald-400 flex items-center justify-center border border-[#2e343d]">
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-[#5e6671] uppercase">Trabalho</p>
              <p className="text-base font-extrabold text-white">{stats.trabalho}</p>
            </div>
          </div>

          <div className="bg-[#111317] p-3.5 rounded-2xl border border-[#22252a] shadow-xs flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#1c2025] text-blue-400 flex items-center justify-center border border-[#2e343d]">
              <User className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-[#5e6671] uppercase">Pessoal</p>
              <p className="text-base font-extrabold text-white">{stats.pessoal}</p>
            </div>
          </div>
        </div>

        {/* Filters and Controls */}
        <ContactFilters
          filters={filters}
          onChangeFilters={(updated) => setFilters((prev) => ({ ...prev, ...updated }))}
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
          totalResults={filteredContacts.length}
          totalContacts={contacts.length}
        />

        {/* Contact List View */}
        {isLoading ? (
          <div className="bg-[#111317] rounded-2xl border border-[#22252a] p-12 text-center flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-8 h-8 text-[#3ecf8e] animate-spin" />
            <p className="text-xs font-semibold text-[#9da3ae]">Carregando contatos...</p>
          </div>
        ) : filteredContacts.length === 0 ? (
          <div className="bg-[#111317] rounded-2xl border border-[#22252a] p-12 text-center flex flex-col items-center justify-center max-w-md mx-auto my-6 shadow-md">
            <div className="w-14 h-14 rounded-full bg-[#1c2025] flex items-center justify-center text-[#5e6671] mb-3 border border-[#2e343d]">
              <Search className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-white">
              Nenhum contato encontrado
            </h3>
            <p className="text-xs text-[#9da3ae] mt-1 max-w-xs">
              {filters.search || filters.category || filters.onlyFavorites
                ? 'Tente ajustar ou limpar os filtros de busca acima.'
                : 'Você ainda não possui contatos cadastrados.'}
            </p>
            <button
              onClick={() => {
                if (filters.search || filters.category || filters.onlyFavorites) {
                  setFilters({
                    search: '',
                    category: '',
                    onlyFavorites: false,
                    sortBy: 'name',
                    sortOrder: 'asc',
                  });
                } else {
                  setEditingContact(null);
                  setIsFormModalOpen(true);
                }
              }}
              className="mt-4 px-4 py-2 bg-[#3ecf8e] hover:bg-[#34b27b] text-[#0c0d0e] rounded-xl text-xs font-bold transition-colors shadow-xs"
            >
              {filters.search || filters.category || filters.onlyFavorites
                ? 'Limpar Filtros'
                : 'Cadastrar Primeiro Contato'}
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          /* Grid View Cards */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredContacts.map((contact) => (
              <ContactCard
                key={contact.id}
                contact={contact}
                onEdit={(c) => {
                  setEditingContact(c);
                  setIsFormModalOpen(true);
                }}
                onDelete={handleDeleteContact}
                onToggleFavorite={handleToggleFavorite}
                onSelect={(c) => setSelectedContact(c)}
                showToast={addToast}
              />
            ))}
          </div>
        ) : (
          /* Table View */
          <div className="bg-[#111317] rounded-2xl border border-[#22252a] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#1c2025]/50 border-b border-[#22252a] text-[11px] font-bold uppercase tracking-wider text-[#5e6671]">
                    <th className="py-3 px-4 w-10 text-center"></th>
                    <th className="py-3 px-4">Nome</th>
                    <th className="py-3 px-4">Telefone</th>
                    <th className="py-3 px-4">E-mail</th>
                    <th className="py-3 px-4">Categoria</th>
                    <th className="py-3 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#22252a]">
                  {filteredContacts.map((contact) => (
                    <ContactTableRow
                      key={contact.id}
                      contact={contact}
                      onEdit={(c) => {
                        setEditingContact(c);
                        setIsFormModalOpen(true);
                      }}
                      onDelete={handleDeleteContact}
                      onToggleFavorite={handleToggleFavorite}
                      onSelect={(c) => setSelectedContact(c)}
                      showToast={addToast}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#111317] border-t border-[#22252a] py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-[#5e6671] flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} Sistema de Contatos. Sincronizado com Supabase.</p>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSupabaseModalOpen(true)}
              className="text-[#3ecf8e] hover:underline font-medium"
            >
              Configuração do Supabase
            </button>
            <span>•</span>
            <button
              onClick={() => setIsImportExportModalOpen(true)}
              className="hover:text-[#9da3ae]"
            >
              Importar / Exportar
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ContactFormModal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingContact(null);
        }}
        onSave={handleSaveContact}
        editingContact={editingContact}
      />

      <SupabaseConfigModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        onConfigUpdated={loadData}
        showToast={addToast}
      />

      <ContactDetailModal
        contact={selectedContact}
        isOpen={Boolean(selectedContact)}
        onClose={() => setSelectedContact(null)}
        onEdit={(c) => {
          setEditingContact(c);
          setIsFormModalOpen(true);
        }}
        onDelete={handleDeleteContact}
        onToggleFavorite={handleToggleFavorite}
        showToast={addToast}
      />

      <ImportExportModal
        isOpen={isImportExportModalOpen}
        onClose={() => setIsImportExportModalOpen(false)}
        contacts={contacts}
        onContactsImported={loadData}
        showToast={addToast}
      />
    </div>
  );
}
