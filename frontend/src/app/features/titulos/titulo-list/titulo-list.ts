import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { debounceTime } from 'rxjs';
import { Paginator, PaginatorState } from 'primeng/paginator';
import { InputText } from 'primeng/inputtext';
import { InputNumber } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { ConfirmationService, MessageService } from 'primeng/api';

import { TituloService } from '../../../core/services/titulo.service';
import { GeneroService } from '../../../core/services/genero.service';
import { Genero } from '../../../core/models/genero.model';
import { TituloFiltro, TituloListItem } from '../../../core/models/titulo.model';
import { TipoTitulo } from '../../../core/models/enums';
import { CardTitulo } from '../../../shared/card-titulo/card-titulo';
import { TituloFormService } from '../../../shared/titulo-form/titulo-form.service';

const SORT_OPTIONS: { label: string; value: string }[] = [
  { label: 'Título', value: 'titulo' },
  { label: 'Ano de lançamento', value: 'anoLancamento' },
  { label: 'Nota média', value: 'notaMedia' },
  { label: 'Mais avaliados', value: 'totalAvaliacoes' },
  { label: 'Adicionados recentemente', value: 'createdAt' },
];

const NOTA_OPTIONS = [9, 8, 7, 6, 5].map((n) => ({ label: `${n} ou mais`, value: n }));

const TIPOS: TipoTitulo[] = ['FILME', 'SERIE'];

@Component({
  selector: 'app-titulo-list',
  imports: [ReactiveFormsModule, Paginator, InputText, InputNumber, Select, CardTitulo],
  templateUrl: './titulo-list.html',
})
export class TituloList implements OnInit {
  private readonly tituloService = inject(TituloService);
  private readonly generoService = inject(GeneroService);
  private readonly tituloForm = inject(TituloFormService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly messageService = inject(MessageService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly sortOptions = SORT_OPTIONS;
  protected readonly notaOptions = NOTA_OPTIONS;

  protected readonly titulos = signal<TituloListItem[]>([]);
  protected readonly totalRecords = signal(0);
  protected readonly loading = signal(true);
  protected readonly generos = signal<Genero[]>([]);
  protected readonly filtersOpen = signal(false);
  protected readonly exporting = signal(false);

  protected readonly rows = 18;
  protected readonly skeletonItems = Array.from({ length: 12 }, (_, i) => i);
  protected readonly first = signal(0);

  /** Filtros, ordenação e página vivem na URL (query params): o "Ver tudo" das fileiras e a busca da top bar usam isso. */
  protected readonly filterForm = this.fb.group({
    titulo: this.fb.nonNullable.control(''),
    tipo: this.fb.control<TipoTitulo | null>(null),
    generoId: this.fb.control<number | null>(null),
    ano: this.fb.control<number | null>(null),
    notaMin: this.fb.control<number | null>(null),
    sort: this.fb.nonNullable.control('titulo'),
    direction: this.fb.nonNullable.control<'asc' | 'desc'>('asc'),
  });

  ngOnInit(): void {
    this.generoService.listAll().subscribe((data) => this.generos.set(data));

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.aplicarParams(params);
      this.reload();
    });

    // Texto da busca espera o usuário parar de digitar; os demais filtros aplicam na hora.
    this.filterForm.controls.titulo.valueChanges
      .pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.irParaUrl(0));

    this.tituloForm.salvo$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.reload());
  }

  private aplicarParams(params: ParamMap): void {
    const numero = (chave: string) => {
      const v = params.get(chave);
      return v !== null && v !== '' && !isNaN(Number(v)) ? Number(v) : null;
    };
    const tipo = params.get('tipo') as TipoTitulo | null;
    const sort = params.get('sort');
    const tituloUrl = params.get('titulo') ?? '';
    const tituloAtual = this.filterForm.controls.titulo.value;
    this.filterForm.setValue(
      {
        // Mantém o que está sendo digitado (ex.: espaço no fim) quando a URL é a mesma busca.
        titulo: tituloAtual.trim() === tituloUrl ? tituloAtual : tituloUrl,
        tipo: tipo && TIPOS.includes(tipo) ? tipo : null,
        generoId: numero('generoId'),
        ano: numero('ano'),
        notaMin: numero('notaMin'),
        sort: sort && SORT_OPTIONS.some((o) => o.value === sort) ? sort : 'titulo',
        direction: params.get('direction') === 'desc' ? 'desc' : 'asc',
      },
      { emitEvent: false },
    );
    this.first.set((numero('page') ?? 0) * this.rows);
  }

  /** Escreve o estado atual dos filtros na URL; a assinatura de queryParamMap recarrega a lista. */
  private irParaUrl(page: number): void {
    const f = this.filterForm.getRawValue();
    const queryParams: Record<string, string | number> = {};
    if (f.titulo.trim()) queryParams['titulo'] = f.titulo.trim();
    if (f.tipo) queryParams['tipo'] = f.tipo;
    if (f.generoId) queryParams['generoId'] = f.generoId;
    if (f.ano) queryParams['ano'] = f.ano;
    if (f.notaMin !== null) queryParams['notaMin'] = f.notaMin;
    if (f.sort !== 'titulo' || f.direction !== 'asc') {
      queryParams['sort'] = f.sort;
      queryParams['direction'] = f.direction;
    }
    if (page > 0) queryParams['page'] = page;
    this.router.navigate([], { relativeTo: this.route, queryParams, replaceUrl: true });
  }

  aplicarFiltros(): void {
    this.irParaUrl(0);
  }

  selecionarTipo(tipo: TipoTitulo | null): void {
    this.filterForm.controls.tipo.setValue(tipo, { emitEvent: false });
    this.irParaUrl(0);
  }

  onPageChange(event: PaginatorState): void {
    this.irParaUrl(Math.floor((event.first ?? 0) / this.rows));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  toggleSortDirection(): void {
    const atual = this.filterForm.controls.direction.value;
    this.filterForm.controls.direction.setValue(atual === 'asc' ? 'desc' : 'asc', { emitEvent: false });
    this.irParaUrl(0);
  }

  limparFiltros(): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: {}, replaceUrl: true });
  }

  temFiltros(): boolean {
    const f = this.filterForm.getRawValue();
    return !!(f.titulo || f.tipo || f.generoId || f.ano || f.notaMin !== null);
  }

  private filtroAtual(): TituloFiltro {
    const f = this.filterForm.getRawValue();
    return {
      titulo: f.titulo || undefined,
      generoId: f.generoId ?? undefined,
      tipo: f.tipo ?? undefined,
      ano: f.ano ?? undefined,
      notaMin: f.notaMin ?? undefined,
      sort: f.sort,
      direction: f.direction,
    };
  }

  private reload(): void {
    const filtro: TituloFiltro = {
      ...this.filtroAtual(),
      page: Math.floor(this.first() / this.rows),
      size: this.rows,
    };

    this.loading.set(true);
    this.tituloService.search(filtro).subscribe({
      next: (page) => {
        this.titulos.set(page.content);
        this.totalRecords.set(page.totalElements);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openNew(): void {
    this.tituloForm.abrirNovo();
  }

  openEdit(item: TituloListItem): void {
    this.tituloForm.abrirEdicao(item.id);
  }

  exportarCsv(): void {
    this.exporting.set(true);
    const filtro: TituloFiltro = { ...this.filtroAtual(), page: 0, size: 1000 };
    this.tituloService.search(filtro).subscribe({
      next: (page) => {
        this.exporting.set(false);
        this.baixarCsv(page.content);
      },
      error: () => this.exporting.set(false),
    });
  }

  private baixarCsv(itens: TituloListItem[]): void {
    const cabecalho = ['Título', 'Tipo', 'Ano', 'Gêneros', 'Nota média', 'Avaliações'];
    const linhas = itens.map((item) => [
      item.titulo,
      item.tipo === 'FILME' ? 'Filme' : 'Série',
      String(item.anoLancamento),
      item.generos.join('; '),
      item.notaMedia !== null ? String(item.notaMedia) : '',
      String(item.totalAvaliacoes),
    ]);

    const escapar = (valor: string) => `"${valor.replace(/"/g, '""')}"`;
    const csv = [cabecalho, ...linhas].map((linha) => linha.map(escapar).join(',')).join('\r\n');

    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'catalogo-filmes-series.csv';
    link.click();
    URL.revokeObjectURL(url);

    this.messageService.add({ severity: 'success', summary: 'Exportado', detail: `${itens.length} título(s) baixado(s) em CSV` });
  }

  confirmDelete(item: TituloListItem): void {
    this.confirmationService.confirm({
      header: 'Remover título',
      message: `Tem certeza que deseja remover "${item.titulo}"? Essa ação não pode ser desfeita.`,
      acceptButtonProps: { severity: 'danger', label: 'Remover' },
      rejectButtonProps: { severity: 'secondary', label: 'Cancelar', outlined: true },
      accept: () => this.delete(item),
    });
  }

  private delete(item: TituloListItem): void {
    this.tituloService.delete(item.id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Removido', detail: `"${item.titulo}" saiu do catálogo` });
        this.reload();
      },
    });
  }
}
