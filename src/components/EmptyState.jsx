export function EmptyState({ onClear }) {
  return (
    <div className="bg-[#0c1a2a] px-6 py-16 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-cyan-400/20 bg-cyan-400/10 text-xl text-cyan-300" aria-hidden="true">⌕</div>
      <h3 className="font-semibold text-white">No members found</h3>
      <p className="mt-1 text-sm text-slate-400">Try adjusting your search or filter criteria.</p>
      <button type="button" onClick={onClear} className="mt-4 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-bold text-[#06202b] transition hover:bg-cyan-300">Clear search and filters</button>
    </div>
  )
}
