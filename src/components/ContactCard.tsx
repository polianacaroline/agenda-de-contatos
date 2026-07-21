import React from 'react';
import { Mail, Phone, Star, Edit3, Trash2, MessageSquare, Copy, Check, ExternalLink, MoreVertical } from 'lucide-react';
import { Contact } from '../types';

interface ContactCardProps {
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

export const ContactCard: React.FC<ContactCardProps> = ({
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

  // WhatsApp link generator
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
    <div
      onClick={() => onSelect(contact)}
      className="group bg-[#111317] rounded-xl border border-[#22252a] hover:border-[#3ecf8e]/40 p-5 shadow-sm hover:shadow-md transition-all cursor-pointer relative flex flex-col justify-between"
    >
      <div>
        {/* Top Header: Avatar, Name, Favorite Star */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-11 h-11 rounded-xl text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform"
              style={{ backgroundColor: contact.avatar_color || '#3ecf8e' }}
            >
              {initials}
            </div>

            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white group-hover:text-[#3ecf8e] transition-colors truncate">
                {contact.name}
              </h3>
              <span
                className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold border ${categoryInfo.style} mt-0.5`}
              >
                {categoryInfo.label}
              </span>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(contact);
            }}
            className="p-1.5 rounded-lg hover:bg-[#1c2025] transition-colors text-[#5e6671] hover:text-amber-400"
            title={contact.favorite ? 'Remover dos Favoritos' : 'Marcar Favorito'}
          >
            <Star
              className={`w-4 h-4 ${
                contact.favorite ? 'text-amber-400 fill-amber-400' : ''
              }`}
            />
          </button>
        </div>

        {/* Contact Info Items */}
        <div className="space-y-2 my-3 text-xs text-[#9da3ae]">
          {/* Phone */}
          {contact.phone ? (
            <div className="flex items-center justify-between group/phone py-0.5">
              <a
                href={`tel:${contact.phone.replace(/\D/g, '')}`}
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-2 hover:text-[#3ecf8e] truncate font-mono text-[11px] text-[#e0e0e0]"
              >
                <Phone className="w-3.5 h-3.5 text-[#5e6671] shrink-0" />
                <span className="truncate">{contact.phone}</span>
              </a>
              <button
                onClick={(e) => handleCopy(e, contact.phone, 'Telefone')}
                className="opacity-0 group-hover/phone:opacity-100 text-[#5e6671] hover:text-white p-0.5 rounded transition-opacity"
                title="Copiar telefone"
              >
                {copied === 'Telefone' ? (
                  <Check className="w-3 h-3 text-[#3ecf8e]" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[#5e6671] italic text-[11px]">
              <Phone className="w-3.5 h-3.5 text-[#5e6671]" />
              <span>Sem telefone</span>
            </div>
          )}

          {/* Email */}
          {contact.email ? (
            <div className="flex items-center justify-between group/email py-0.5">
              <a
                href={`mailto:${contact.email}`}
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-2 hover:text-[#3ecf8e] truncate text-[11px] text-[#e0e0e0]"
              >
                <Mail className="w-3.5 h-3.5 text-[#5e6671] shrink-0" />
                <span className="truncate">{contact.email}</span>
              </a>
              <button
                onClick={(e) => handleCopy(e, contact.email, 'E-mail')}
                className="opacity-0 group-hover/email:opacity-100 text-[#5e6671] hover:text-white p-0.5 rounded transition-opacity"
                title="Copiar e-mail"
              >
                {copied === 'E-mail' ? (
                  <Check className="w-3 h-3 text-[#3ecf8e]" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[#5e6671] italic text-[11px]">
              <Mail className="w-3.5 h-3.5 text-[#5e6671]" />
              <span>Sem e-mail</span>
            </div>
          )}

          {/* Notes preview if available */}
          {contact.notes && (
            <p className="text-[11px] text-[#9da3ae] line-clamp-2 pt-1.5 border-t border-[#22252a]">
              {contact.notes}
            </p>
          )}
        </div>
      </div>

      {/* Card Actions Bottom Toolbar */}
      <div className="pt-3 border-t border-[#22252a] flex items-center justify-between gap-1">
        <div className="flex items-center gap-1">
          {/* WhatsApp Direct Action */}
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#3ecf8e]/10 hover:bg-[#3ecf8e]/20 text-[#3ecf8e] text-[11px] font-semibold border border-[#3ecf8e]/30 transition-colors"
              title="Abrir no WhatsApp"
            >
              <MessageSquare className="w-3 h-3 fill-[#3ecf8e] text-[#3ecf8e]" />
              <span>WhatsApp</span>
            </a>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(contact);
            }}
            className="p-1.5 text-[#5e6671] hover:text-white rounded-lg hover:bg-[#1c2025] transition-colors"
            title="Editar contato"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(contact.id);
            }}
            className="p-1.5 text-[#5e6671] hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
            title="Excluir contato"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
