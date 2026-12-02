import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin, X } from 'lucide-react';
import { INDIAN_STATES } from '../utils/states.js';

export default function MultiStateSelect({
  selected = [],
  onChange,
  placeholder = 'Select states...',
  options = INDIAN_STATES,
  compact = false,
}) {
  const [open, setOpen] = useState(false);
  const [filterText, setFilterText] = useState('');
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const visibleStates = options.filter((st) =>
    st.toLowerCase().includes(filterText.trim().toLowerCase())
  );

  const toggleState = (stateName) => {
    if (selected.includes(stateName)) {
      onChange(selected.filter((item) => item !== stateName));
    } else {
      onChange([...selected, stateName]);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full min-h-[36px] px-3 py-1.5 rounded-lg bg-[#111319] border text-left flex items-center justify-between gap-2 text-xs transition-colors ${
          open ? 'border-[#facc15]/70' : 'border-[#1e222b] hover:border-[#2e3442]'
        }`}
      >
        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
          <MapPin className="w-3.5 h-3.5 text-[#facc15] shrink-0" />
          {selected.length === 0 ? (
            <span className="text-zinc-500">{placeholder}</span>
          ) : compact && selected.length > 2 ? (
            <span className="text-white font-medium">
              {selected.slice(0, 2).join(', ')} +{selected.length - 2}
            </span>
          ) : (
            selected.map((st) => (
              <span
                key={st}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#1a1e28] border border-[#2b3140] text-[11px] text-white"
              >
                {st}
                <X
                  className="w-3 h-3 text-zinc-400 hover:text-[#facc15] cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleState(st);
                  }}
                />
              </span>
            ))
          )}
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-zinc-400 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="panel-enter absolute left-0 right-0 mt-1.5 rounded-xl bg-[#0f1116] border border-[#282d3a] shadow-2xl z-50 overflow-hidden min-w-[230px]">
          <div className="p-2 border-b border-[#1e222b] flex items-center gap-2">
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Search state..."
              className="w-full h-7 px-2.5 rounded bg-[#161922] border border-[#252a36] text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#facc15]/60"
            />
            {selected.length > 0 && (
              <button
                type="button"
                onClick={() => onChange([])}
                className="text-[11px] text-[#facc15] hover:underline shrink-0 px-1"
              >
                Clear
              </button>
            )}
          </div>

          <div className="max-h-52 overflow-y-auto p-1.5 space-y-0.5">
            {visibleStates.length === 0 ? (
              <p className="py-3 text-center text-[11px] text-zinc-500">No matching state</p>
            ) : (
              visibleStates.map((st) => {
                const active = selected.includes(st);
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => toggleState(st)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                      active
                        ? 'bg-[#facc15]/12 text-[#facc15] font-medium'
                        : 'text-zinc-300 hover:bg-[#161922] hover:text-white'
                    }`}
                  >
                    <span>{st}</span>
                    {active && <Check className="w-3.5 h-3.5 text-[#facc15]" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
