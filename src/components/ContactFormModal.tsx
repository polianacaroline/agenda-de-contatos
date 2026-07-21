import React, { useState, useEffect } from 'react';
import { X, User, Mail, Phone, Tag, Star, AlignLeft, Palette, Check } from 'lucide-react';
import { Contact, ContactCategory } from '../types';
import { getRandomAvatarColor } from '../lib/contactStorage';

interface ContactFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (contactData: Omit<Contact, 'id' | 'created_at' | 'updated_at'> | Contact) => Promise<void>;
  editingContact: Contact | null;
}

const CATEGORIES: { value: ContactCategory; label: string; color: string }[] = [
  { value: 'pessoal', label: 'Pessoal', color: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
  { value: 'trabalho', label: 'Trabalho', color: 'bg-[#3ecf8e]/10 text-[#3ecf8e] border-[#3ecf8e]/30' },
  { value: 'familia', label: 'Família', color: 'bg-purple-500/10 text-purple-400 border-purple-500/30' },
  { value: 'outros', label: 'Outros', color: 'bg-[#1c2025] text-[#9da3ae] border-[#2e343d]' },
];

const AVATAR_COLORS = [
  '#3ecf8e', // supabase green
  '#3b82f6', // blue
  '#10b981', // emerald
  '#8b5cf6', // purple
  '#f59e0b', // amber
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#6366f1', // indigo
];

// Helper to format Brazilian phone numbers automatically
export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.length <= 2) {
    return digits.length ? `(${digits}` : '';
  }
  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

export const ContactFormModal: React.FC<ContactFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingContact,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [category, setCategory] = useState<ContactCategory>('pessoal');
  const [favorite, setFavorite] = useState(false);
  const [avatarColor, setAvatarColor] = useState('#3ecf8e');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ name?: string }>({});

  useEffect(() => {
    if (editingContact) {
      setName(editingContact.name || '');
      setEmail(editingContact.email || '');
      setPhone(editingContact.phone || '');
      setNotes(editingContact.notes || '');
      setCategory(editingContact.category || 'pessoal');
      setFavorite(editingContact.favorite || false);
      setAvatarColor(editingContact.avatar_color || '#3ecf8e');
    } else {
      setName('');
      setEmail('');
      setPhone('');
      setNotes('');
      setCategory('pessoal');
      setFavorite(false);
      setAvatarColor(getRandomAvatarColor());
    }
    setErrors({});
  }, [editingContact, isOpen]);

  if (!isOpen) return null;

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    setPhone(formatted);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrors({ name: 'O nome do contato é obrigatório' });
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingContact) {
        await onSave({
          ...editingContact,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          notes: notes.trim(),
          category,
          favorite,
          avatar_color: avatarColor,
        });
      } else {
        await onSave({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          notes: notes.trim(),
          category,
          favorite,
          avatar_color: avatarColor,
        });
      }
      onClose();
    } catch (err) {
      console.error('Error submitting form:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#111317] rounded-xl max-w-lg w-full shadow-2xl border border-[#22252a] overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#22252a] flex items-center justify-between bg-[#111317]">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl text-white flex items-center justify-center font-bold text-base shadow-sm"
              style={{ backgroundColor: avatarColor }}
            >
              {name ? name.trim().charAt(0).toUpperCase() : '?'}
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {editingContact ? 'Editar Contato' : 'Novo Contato'}
              </h3>
              <p className="text-xs text-[#9da3ae]">
                Preencha os dados do seu contato para salvar
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#5e6671] hover:text-white p-1.5 rounded-lg hover:bg-[#1c2025] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Nome */}
          <div>
            <label className="block text-xs font-semibold text-[#9da3ae] mb-1 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#5e6671]" />
              <span>Nome Completo *</span>
            </label>
            <input
              type="text"
              placeholder="Ex: Ana Maria Silva"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors({});
              }}
              className={`w-full px-3.5 py-2 text-xs border rounded-lg focus:outline-none focus:border-[#3ecf8e] text-white placeholder-[#5e6671] ${
                errors.name ? 'border-rose-500 bg-rose-500/10' : 'border-[#2e343d] bg-[#1c2025]'
              }`}
              autoFocus
            />
            {errors.name && <p className="text-[11px] text-rose-400 mt-1">{errors.name}</p>}
          </div>

          {/* Email e Telefone Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#9da3ae] mb-1 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#5e6671]" />
                <span>E-mail</span>
              </label>
              <input
                type="email"
                placeholder="exemplo@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-[#2e343d] rounded-lg focus:outline-none focus:border-[#3ecf8e] bg-[#1c2025] text-white placeholder-[#5e6671]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#9da3ae] mb-1 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#5e6671]" />
                <span>Telefone</span>
              </label>
              <input
                type="text"
                placeholder="(11) 99999-9999"
                value={phone}
                onChange={handlePhoneChange}
                maxLength={16}
                className="w-full px-3.5 py-2 text-xs border border-[#2e343d] rounded-lg focus:outline-none focus:border-[#3ecf8e] bg-[#1c2025] text-white placeholder-[#5e6671] font-mono"
              />
            </div>
          </div>

          {/* Categoria */}
          <div>
            <label className="block text-xs font-semibold text-[#9da3ae] mb-1.5 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#5e6671]" />
              <span>Categoria</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat.value}
                  onClick={() => setCategory(cat.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border text-center transition-all ${
                    category === cat.value
                      ? 'bg-[#3ecf8e] text-[#0c0d0e] border-[#3ecf8e] font-bold shadow-xs'
                      : 'bg-[#1c2025] text-[#9da3ae] border-[#2e343d] hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Avatar Color Picker */}
          <div>
            <label className="block text-xs font-semibold text-[#9da3ae] mb-1.5 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-[#5e6671]" />
              <span>Cor do Ícone</span>
            </label>
            <div className="flex items-center gap-2">
              {AVATAR_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setAvatarColor(c)}
                  className="w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-110 focus:outline-none"
                  style={{ backgroundColor: c }}
                >
                  {avatarColor === c && <Check className="w-4 h-4 text-white" />}
                </button>
              ))}
            </div>
          </div>

          {/* Observações / Notas */}
          <div>
            <label className="block text-xs font-semibold text-[#9da3ae] mb-1 flex items-center gap-1.5">
              <AlignLeft className="w-3.5 h-3.5 text-[#5e6671]" />
              <span>Observações / Anotações</span>
            </label>
            <textarea
              rows={2}
              placeholder="Adicione notas, cargo, empresa ou detalhes do contato..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2 text-xs border border-[#2e343d] rounded-lg focus:outline-none focus:border-[#3ecf8e] bg-[#1c2025] text-white placeholder-[#5e6671] resize-none"
            />
          </div>

          {/* Favorito Checkbox */}
          <div className="pt-1">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={favorite}
                onChange={(e) => setFavorite(e.target.checked)}
                className="w-4 h-4 text-[#3ecf8e] rounded border-[#2e343d] bg-[#1c2025] focus:ring-[#3ecf8e]"
              />
              <span className="text-xs font-medium text-[#e0e0e0] flex items-center gap-1">
                <Star
                  className={`w-3.5 h-3.5 ${
                    favorite ? 'text-amber-400 fill-amber-400' : 'text-[#5e6671]'
                  }`}
                />
                Marcar como contato favorito
              </span>
            </label>
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-[#22252a] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#9da3ae] hover:text-white transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-[#3ecf8e] hover:bg-[#34b27b] text-[#0c0d0e] text-xs font-bold rounded-lg shadow-md transition-all disabled:opacity-50"
            >
              {isSubmitting
                ? 'Salvando...'
                : editingContact
                ? 'Atualizar Contato'
                : 'Salvar no Supabase'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
