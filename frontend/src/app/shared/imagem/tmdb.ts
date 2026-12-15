const TMDB_IMAGEM = /^(https:\/\/image\.tmdb\.org\/t\/p\/)(w\d+|original)(\/.+)$/;

/** Monta um srcset com os tamanhos do TMDB, ou null se a URL não for do TMDB. */
export function tmdbSrcset(url: string | null | undefined, larguras: number[]): string | null {
  const m = url ? TMDB_IMAGEM.exec(url) : null;
  if (!m) return null;
  return larguras.map((w) => `${m[1]}w${w}${m[3]} ${w}w`).join(', ');
}

export const LARGURAS_POSTER = [342, 500, 780];
export const LARGURAS_BACKDROP = [780, 1280];
