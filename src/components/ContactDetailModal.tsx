import React from 'react';
import { X, Mail, Phone, MessageSquare, Star, Edit3, Trash2, Calendar, Copy, Check, ExternalLink } from 'lucide-react';
import { Contact } from '../types';

interface ContactDetailModalProps {
  contact: Contact | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (contact: Contact) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (contact: Contact) => void;
  showToast: (title: string, message?: string, type?: 'success' | 'error' | 'info') => void;
}

export const ContactDetailModal: React.FC<ContactDetailModalProps> = ({
  contact,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onToggleFavorite,
  showToast,
}) => {
  const [copied, setCopied] = React.useState<string | null>(null);

  if (!isOpen || !contact) return null;

  const initials = contact.name
    ? contact.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '?';

  const rawPhoneDigits = contact.phone.replace(/\D/g, '');
  const whatsappUrl =
    rawPhoneDigits.length >= 8
      ? `https://wa.me/${rawPhoneDigits.startsWith('55') ? rawPhoneDigits : `55${rawPhoneDigits}`}`
      : null;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    showToast(`${label} copiado!`, text, 'success');
    setTimeout(() => setCopied(null), 2000);
  };

  const formattedDate = contact.created_at
    ? new Date(contact.created_at).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#111317] rounded-xl max-w-md w-full shadow-2xl border border-[#22252a] overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Top Banner with Background Accent */}
        <div className="relative bg-[#0c0d0e] text-white p-6 pt-8 text-center border-b border-[#22252a]">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 text-[#5e6671] hover:text-white p-1 rounded-lg hover:bg-[#1c2025] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Star Favorite Button */}
          <button
            onClick={() => onToggleFavorite(contact)}
            className="absolute left-4 top-4 text-[#5e6671] hover:text-amber-400 p-1 rounded-lg hover:bg-[#1c2025] transition-colors"
          >
            <Star
              className={`w-5 h-5 ${
                contact.favorite ? 'text-amber-400 fill-amber-400' : ''
              }`}
            />
          </button>

          {/* Large Avatar */}
          <div
            className="w-20 h-20 rounded-xl text-white font-extrabold text-2xl flex items-center justify-center mx-auto shadow-lg border-2 border-white/10 mb-3"
            style={{ backgroundColor: contact.avatar_color || '#3ecf8e' }}
          >
            {initials}
          </div>

          <h2 className="text-lg font-bold text-white">{contact.name}</h2>
          <span className="inline-block mt-1 px-3 py-0.5 rounded-full text-[11px] font-semibold bg-[#1c2025] text-[#3ecf8e] capitalize border border-[#2e343d]">
            {contact.category}
          </span>
        </div>

        {/* Quick Contact CTAs Bar */}
        <div className="bg-[#111317] border-b border-[#22252a] px-6 py-3 flex items-center justify-around gap-2 text-xs">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-1 text-[#3ecf8e] hover:text-[#34b27b] font-medium"
            >
              <div className="w-9 h-9 rounded-full bg-[#3ecf8e]/10 border border-[#3ecf8e]/30 flex items-center justify-center">
                <MessageSquare className="w-4 h-4 fill-[#3ecf8e] text-[#3ecf8e]" />
              </div>
              <span>WhatsApp</span>
            </a>
          )}

          {contact.phone && (
            <a
              href={`tel:${contact.phone.replace(/\D/g, '')}`}
              className="flex flex-col items-center gap-1 text-[#9da3ae] hover:text-white font-medium"
            >
              <div className="w-9 h-9 rounded-full bg-[#1c2025] border border-[#2e343d] flex items-center justify-center">
                <Phone className="w-4 h-4 text-[#9da3ae]" />
              </div>
              <span>Ligar</span>
            </a>
          )}

          {contact.email && (
            <a
              href={`mailto:${contact.email}`}
              className="flex flex-col items-center gap-1 text-[#9da3ae] hover:text-white font-medium"
            >
              <div className="w-9 h-9 rounded-full bg-[#1c2025] border border-[#2e343d] flex items-center justify-center">
                <Mail className="w-4 h-4 text-[#9da3ae]" />
              </div>
              <span>E-mail</span>
            </a>
          )}
        </div>

        {/* Details Section */}
        <div className="p-6 space-y-4 text-xs">
          {/* Telefone */}
          <div className="bg-[#1c2025] p-3.5 rounded-xl border border-[#2e343d] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-[#5e6671]" />
              <div>
                <p className="text-[10px] text-[#5e6671] font-semibold uppercase">Telefone</p>
                <p className="font-mono font-medium text-white">
                  {contact.phone || 'Não informado'}
                </p>
              </div>
            </div>
            {contact.phone && (
              <button
                onClick={() => handleCopy(contact.phone, 'Telefone')}
                className="p-1.5 text-[#5e6671] hover:text-white rounded-lg hover:bg-[#282e36]"
              >
                {copied === 'Telefone' ? (
                  <Check className="w-4 h-4 text-[#3ecf8e]" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            )}
          </div>

          {/* Email */}
          <div className="bg-[#1c2025] p-3.5 rounded-xl border border-[#2e343d] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-[#5e6671]" />
              <div>
                <p className="text-[10px] text-[#5e6671] font-semibold uppercase">E-mail</p>
                <p className="font-medium text-white">{contact.email || 'Não informado'}</p>
              </div>
            </div>
            {contact.email && (
              <button
                onClick={() => handleCopy(contact.email, 'E-mail')}
                className="p-1.5 text-[#5e6671] hover:text-white rounded-lg hover:bg-[#282e36]"
              >
                {copied === 'E-mail' ? (
                  <Check className="w-4 h-4 text-[#3ecf8e]" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            )}
          </div>

          {/* Observações */}
          {contact.notes && (
            <div className="bg-[#1c2025] p-3.5 rounded-xl border border-[#2e343d] space-y-1">
              <p className="text-[10px] text-[#5e6671] font-semibold uppercase">Observações</p>
              <p className="text-[#e0e0e0] leading-relaxed whitespace-pre-wrap">{contact.notes}</p>
            </div>
          )}

          {/* Creation Date */}
          {formattedDate && (
            <div className="flex items-center gap-1.5 text-[11px] text-[#5e6671] pt-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>Contato criado em {formattedDate}</span>
            </div>
          )}
        </div>

        {/* Modal Actions Footer */}
        <div className="px-6 py-4 bg-[#0c0d0e] border-t border-[#22252a] flex items-center justify-between">
          <button
            onClick={() => {
              onDelete(contact.id);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 text-xs text-rose-400 font-semibold hover:text-rose-300"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Excluir</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onEdit(contact);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#3ecf8e] hover:bg-[#34b27b] text-[#0c0d0e] rounded-lg text-xs font-bold shadow-md"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Editar Contato</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
