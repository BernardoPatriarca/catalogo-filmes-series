import { Component, DestroyRef, OnInit, WritableSignal, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';

import { TituloService } from '../../core/services/titulo.service';
import { GeneroService } from '../../core/services/genero.service';
import { TituloDetalhe, TituloFiltro, TituloListItem } from '../../core/models/titulo.model';
import { Fileira } from '../../shared/fileira/fileira';
import { ImagemTitulo } from '../../shared/imagem/imagem-titulo';
import { TituloFormService } from '../../shared/titulo-form/titulo-form.service';
import { duracaoOuTemporadas } from '../../shared/formato';

interface FileiraConfig {
  titulo: string;
  filtro: TituloFiltro;
  variante?: 'padrao' | 'top10';
  itens: WritableSignal<TituloListItem[] | null>;
}

interface FileiraGenero {
  id: number;
  titulo: string;
  itens: TituloListItem[];
}

const TAMANHO_FILEIRA = 20;
const MIN_TITULOS_POR_GENERO = 4;
const MAX_FILEIRAS_GENERO = 6;

@Component({
  selector: 'app-inicio',
  imports: [RouterLink, Fileira, ImagemTitulo],
  templateUrl: './inicio.html',
  styleUrl: './inicio.scss',
})
export class Inicio implements OnInit {
  private readonly tituloService = inject(TituloService);
  private readonly generoService = inject(GeneroService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly duracaoOuTemporadas = duracaoOuTemporadas;

  /** undefined = carregando; null = catálogo sem títulos. */
  protected readonly destaque = signal<TituloDetalhe | null | undefined>(undefined);

  protected readonly fileiras: FileiraConfig[] = [
    {
      titulo: 'Top 10 do catálogo',
      filtro: { sort: 'notaMedia', direction: 'desc', size: 10 },
      variante: 'top10',
      itens: signal(null),
    },
    { titulo: 'Em alta', filtro: { sort: 'totalAvaliacoes', direction: 'desc' }, itens: signal(null) },
    { titulo: 'Adicionados recentemente', filtro: { sort: 'createdAt', direction: 'desc' }, itens: signal(null) },
    { titulo: 'Filmes em destaque', filtro: { tipo: 'FILME', sort: 'notaMedia', direction: 'desc' }, itens: signal(null) },
    { titulo: 'Séries para maratonar', filtro: { tipo: 'SERIE', sort: 'notaMedia', direction: 'desc' }, itens: signal(null) },
  ];

  /** null = carregando. */
  protected readonly fileirasGenero = signal<FileiraGenero[] | null>(null);

  constructor() {
    // Um título criado ou editado pelo "Novo título" aparece nas fileiras sem recarregar a página.
    inject(TituloFormService)
      .salvo$.pipe(takeUntilDestroyed())
      .subscribe(() => this.carregar());
  }

  ngOnInit(): void {
    this.carregar();
  }

  private carregar(): void {
    this.carregarDestaque();
    for (const fileira of this.fileiras) this.carregarFileira(fileira);
    this.carregarGeneros();
  }

  private carregarDestaque(): void {
    this.tituloService
      .search({ sort: 'notaMedia', direction: 'desc', size: 1 })
      .pipe(
        switchMap((pagina) => (pagina.content.length ? this.tituloService.getById(pagina.content[0].id) : of(null))),
        catchError(() => of(null)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((titulo) => this.destaque.set(titulo));
  }

  private carregarFileira(fileira: FileiraConfig): void {
    this.tituloService
      .search({ size: TAMANHO_FILEIRA, ...fileira.filtro })
      .pipe(
        map((pagina) => pagina.content),
        catchError(() => of([])),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((itens) => fileira.itens.set(itens));
  }

  /** Uma fileira por gênero com pelo menos 4 títulos, os maiores primeiro, até 6 fileiras. */
  private carregarGeneros(): void {
    this.generoService
      .listAll()
      .pipe(
        switchMap((generos) => {
          if (!generos.length) return of([]);
          return forkJoin(
            generos.map((genero) =>
              this.tituloService
                .search({ generoId: genero.id, size: TAMANHO_FILEIRA, sort: 'notaMedia', direction: 'desc' })
                .pipe(
                  map((pagina) => ({ genero, pagina })),
                  catchError(() => of(null)),
                ),
            ),
          );
        }),
        map((resultados) =>
          resultados
            .filter((r) => r !== null && r.pagina.totalElements >= MIN_TITULOS_POR_GENERO)
            .sort((a, b) => b!.pagina.totalElements - a!.pagina.totalElements)
            .slice(0, MAX_FILEIRAS_GENERO)
            .map((r) => ({ id: r!.genero.id, titulo: r!.genero.nome, itens: r!.pagina.content })),
        ),
        catchError(() => of([])),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((fileiras) => this.fileirasGenero.set(fileiras));
  }

  protected verTudo(filtro: TituloFiltro): Record<string, string | number> {
    const { size, ...resto } = filtro;
    return resto as Record<string, string | number>;
  }

  protected verTudoGenero(generoId: number): Record<string, string | number> {
    return { generoId, sort: 'notaMedia', direction: 'desc' };
  }
}
