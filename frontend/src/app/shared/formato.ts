/** "3h 00min", "48min" ou "5 temporadas". */
export function duracaoOuTemporadas(t: {
  tipo: 'FILME' | 'SERIE';
  duracaoMinutos: number | null;
  numTemporadas: number | null;
}): string | null {
  if (t.tipo === 'SERIE') {
    if (!t.numTemporadas) return null;
    return `${t.numTemporadas} ${t.numTemporadas === 1 ? 'temporada' : 'temporadas'}`;
  }
  if (!t.duracaoMinutos) return null;
  const h = Math.floor(t.duracaoMinutos / 60);
  const min = t.duracaoMinutos % 60;
  return h > 0 ? `${h}h ${String(min).padStart(2, '0')}min` : `${min}min`;
}
