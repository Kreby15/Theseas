import { useState } from 'react';

export function useSelection() {
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  return {
    selecting,
    selected,
    start: () => setSelecting(true),
    exit: () => { setSelecting(false); setSelected([]); },
    toggle: (id: string) =>
      setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])),
    setAll: (ids: string[]) => setSelected(ids),
    isOn: (id: string) => selected.includes(id),
  };
}