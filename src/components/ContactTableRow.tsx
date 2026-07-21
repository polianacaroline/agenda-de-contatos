import React from 'react';
import { Mail, Phone, Star, Edit3, Trash2, MessageSquare, Copy, Check } from 'lucide-react';
import { Contact } from '../types';

interface ContactTableRowProps {
  contact: Contact;
  onEdit: (contact: Contact) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (contact: Contact) => void;
  onSelect: (contact: Contact) => void;
  showToast: (title: string, message?: string, type?: 'success' | 'error' | 'info') => void;
}

const CATEGORY_BADGES: Record<string, { label: string; style: string }> = {
  trabalho: { label: 'Trabalho', style: 'bg-[#3ecf8e]/10 text-[#3ecf8e] border-[#3ecf8e]/30' },
  pessoal: { label: 'Pessoal', style: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
  familia: { label: 'Família', style: 'bg-purple-500/10 text-purple-400 border-purple-500/30' },
  outros: { label: 'Outros', style: 'bg-[#1c2025] text-[#9da3ae] border-[#2e343d]' },
};

export const ContactTableRow: React.FC<ContactTableRowProps> = ({
  contact,
  onEdit,
  onDelete,
  onToggleFavorite,
  onSelect,
  showToast,
}) => {
  const [copied, setCopied] = React.useState<string | null>(null);

  const initials = contact.name
    ? contact.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '?';

  const categoryInfo = CATEGORY_BADGES[contact.category] || CATEGORY_BADGES.pessoal;

  const rawPhoneDigits = contact.phone.replace(/\D/g, '');
  const whatsappUrl =
    rawPhoneDigits.length >= 8
      ? `https://wa.me/${rawPhoneDigits.startsWith('55') ? rawPhoneDigits : `55${rawPhoneDigits}`}`
      : null;

  const handleCopy = (e: React.MouseEvent, text: string, label: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopied(label);
    showToast(`${label} copiado!`, text, 'success');
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <tr
      onClick={() => onSelect(contact)}
      className="hover:bg-[#1c2025] transition-colors border-b border-[#22252a] cursor-pointer text-xs"
    >
      {/* Favorite Button */}
      <td className="py-3 px-4 w-10 text-center">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(contact);
          }}
          className="text-[#5e6671] hover:text-amber-400 transition-colors"
        >
          <Star
            className={`w-4 h-4 ${
              contact.favorite ? 'text-amber-400 fill-amber-400' : ''
            }`}
          />
        </button>
      </td>

      {/* Name & Avatar */}
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-full text-white font-bold text-xs flex items-center justify-center shrink-0"
            style={{ backgroundColor: contact.avatar_color || '#3ecf8e' }}
          >
            {initials}
          </div>
          <div>
            <p className="font-bold text-white hover:text-[#3ecf8e] transition-colors">
              {contact.name}
            </p>
            {contact.notes && (
              <p className="text-[10px] text-[#5e6671] line-clamp-1">{contact.notes}</p>
            )}
          </div>
        </div>
      </td>

      {/* Telefone */}
      <td className="py-3 px-4 font-mono text-[11px] text-[#e0e0e0]">
        {contact.phone ? (
          <div className="flex items-center gap-2 group/phone">
            <span>{contact.phone}</span>
            <button
              onClick={(e) => handleCopy(e, contact.phone, 'Telefone')}
              className="opacity-0 group-hover/phone:opacity-100 text-[#5e6671] hover:text-white p-0.5"
            >
              {copied === 'Telefone' ? (
                <Check className="w-3 h-3 text-[#3ecf8e]" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
            </button>
          </div>
        ) : (
          <span className="text-[#5e6671] italic">-</span>
        )}
      </td>

      {/* Email */}
      <td className="py-3 px-4 text-[#e0e0e0]">
        {contact.email ? (
          <div className="flex items-center gap-2 group/email">
            <span className="truncate max-w-[200px]">{contact.email}</span>
            <button
              onClick={(e) => handleCopy(e, contact.email, 'E-mail')}
              className="opacity-0 group-hover/email:opacity-100 text-[#5e6671] hover:text-white p-0.5"
            >
              {copied === 'E-mail' ? (
                <Check className="w-3 h-3 text-[#3ecf8e]" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
            </button>
          </div>
        ) : (
          <span className="text-[#5e6671] italic">-</span>
        )}
      </td>

      {/* Categoria */}
      <td className="py-3 px-4">
        <span
          className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold border ${categoryInfo.style}`}
        >
          {categoryInfo.label}
        </span>
      </td>

      {/* Ações */}
      <td className="py-3 px-4 text-right">
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 text-[#3ecf8e] hover:bg-[#3ecf8e]/10 rounded-lg transition-colors"
              title="Abrir WhatsApp"
            >
              <MessageSquare className="w-3.5 h-3.5 fill-[#3ecf8e]" />
            </a>
          )}
          <button
            onClick={() => onEdit(contact)}
            className="p-1.5 text-[#5e6671] hover:text-white rounded-lg hover:bg-[#1c2025] transition-colors"
            title="Editar"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(contact.id)}
            className="p-1.5 text-[#5e6671] hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
            title="Excluir"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
};
