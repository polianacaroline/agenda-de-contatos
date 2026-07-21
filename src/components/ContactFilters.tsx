import React from 'react';
import { Search, Star, Grid, List, X, Filter } from 'lucide-react';
import { FilterOptions, ViewMode, SortField, SortOrder } from '../types';

interface ContactFiltersProps {
  filters: FilterOptions;
  onChangeFilters: (newFilters: Partial<FilterOptions>) => void;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  totalResults: number;
  totalContacts: number;
}

const CATEGORIES = [
  { id: 'all', label: 'Todos' },
  { id: 'pessoal', label: 'Pessoal' },
  { id: 'trabalho', label: 'Trabalho' },
  { id: 'familia', label: 'Família' },
  { id: 'outros', label: 'Outros' },
];

export const ContactFilters: React.FC<ContactFiltersProps> = ({
  filters,
  onChangeFilters,
  viewMode,
  onChangeViewMode,
  totalResults,
  totalContacts,
}) => {
  return (
    <div className="bg-[#111317] rounded-xl border border-[#22252a] p-4 shadow-sm space-y-3">
      {/* Search Bar & Primary Actions Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#5e6671] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nome, e-mail ou telefone..."
            value={filters.search}
            onChange={(e) => onChangeFilters({ search: e.target.value })}
            className="w-full pl-10 pr-9 py-2 text-xs border border-[#2e343d] rounded-lg focus:outline-none focus:border-[#3ecf8e] bg-[#1c2025] text-white placeholder-[#5e6671]"
          />
          {filters.search && (
            <button
              onClick={() => onChangeFilters({ search: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5e6671] hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Sort & View Mode Switches */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Favorites Quick Filter */}
          <button
            onClick={() => onChangeFilters({ onlyFavorites: !filters.onlyFavorites })}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
              filters.onlyFavorites
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                : 'bg-[#1c2025] text-[#9da3ae] border-[#2e343d] hover:text-white hover:bg-[#282e36]'
            }`}
          >
            <Star
              className={`w-3.5 h-3.5 ${
                filters.onlyFavorites ? 'text-amber-400 fill-amber-400' : 'text-[#5e6671]'
              }`}
            />
            <span>Favoritos</span>
          </button>

          {/* Sort Selector */}
          <select
            value={`${filters.sortBy}-${filters.sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split('-') as [SortField, SortOrder];
              onChangeFilters({ sortBy: field, sortOrder: order });
            }}
            className="px-3 py-2 text-xs border border-[#2e343d] rounded-lg bg-[#1c2025] text-[#e0e0e0] focus:outline-none focus:border-[#3ecf8e] font-medium"
          >
            <option value="name-asc" className="bg-[#111317]">Nome (A-Z)</option>
            <option value="name-desc" className="bg-[#111317]">Nome (Z-A)</option>
            <option value="created_at-desc" className="bg-[#111317]">Mais Recentes</option>
            <option value="favorite-desc" className="bg-[#111317]">Favoritos Primeiro</option>
          </select>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-[#1c2025] p-0.5 rounded-lg border border-[#2e343d]">
            <button
              onClick={() => onChangeViewMode('grid')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[#282e36] text-[#3ecf8e]'
                  : 'text-[#5e6671] hover:text-[#9da3ae]'
              }`}
              title="Visualização em Grade"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onChangeViewMode('table')}
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'table'
                  ? 'bg-[#282e36] text-[#3ecf8e]'
                  : 'text-[#5e6671] hover:text-[#9da3ae]'
              }`}
              title="Visualização em Tabela"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Category Tabs Row */}
      <div className="flex items-center justify-between border-t border-[#22252a] pt-3 overflow-x-auto">
        <div className="flex items-center gap-1.5 min-w-max">
          <span className="text-[11px] font-semibold text-[#5e6671] mr-1 uppercase tracking-wider flex items-center gap-1">
            <Filter className="w-3 h-3" /> Categoria:
          </span>
          {CATEGORIES.map((cat) => {
            const isActive =
              (cat.id === 'all' && !filters.category) || filters.category === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => onChangeFilters({ category: cat.id === 'all' ? '' : cat.id })}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[#3ecf8e] text-[#0c0d0e] font-bold'
                    : 'text-[#9da3ae] hover:bg-[#1c2025] hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Results Counter */}
        <span className="text-xs text-[#5e6671] font-medium whitespace-nowrap pl-2">
          Exibindo {totalResults} de {totalContacts}
        </span>
      </div>
    </div>
  );
};
