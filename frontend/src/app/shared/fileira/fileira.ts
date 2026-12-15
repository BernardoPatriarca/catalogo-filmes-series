import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TituloListItem } from '../../core/models/titulo.model';
import { ImagemTitulo } from '../imagem/imagem-titulo';

let proximoId = 0;

/**
 * Fileira horizontal de pôsteres, no padrão de streaming.
 * itens = null: carregando (skeleton). itens = []: a fileira não aparece.
 */
@Component({
  selector: 'app-fileira',
  imports: [RouterLink, ImagemTitulo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fileira.html',
  styleUrl: './fileira.scss',
  host: {
    '[class.is-hidden]': 'vazia()',
  },
})
export class Fileira {
  readonly titulo = input.required<string>();
  readonly itens = input<TituloListItem[] | null>(null);
  /** Query params do "Ver tudo" (vai para Filmes & Séries já filtrado). Sem valor, o link não aparece. */
  readonly verTudo = input<Record<string, string | number> | null>(null);
  readonly variante = input<'padrao' | 'top10'>('padrao');

  protected readonly tituloId = `fileira-${++proximoId}`;
  protected readonly skeleton = Array.from({ length: 8 }, (_, i) => i);
  protected readonly vazia = computed(() => this.itens()?.length === 0);

  protected readonly podeVoltar = signal(false);
  protected readonly podeAvancar = signal(false);

  private readonly trilho = viewChild<ElementRef<HTMLElement>>('trilho');

  constructor() {
    afterRenderEffect(() => {
      this.itens();
      this.atualizarSetas();
    });
  }

  protected atualizarSetas(): void {
    const el = this.trilho()?.nativeElement;
    if (!el) return;
    this.podeVoltar.set(el.scrollLeft > 4);
    this.podeAvancar.set(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }

  protected rolar(direcao: 1 | -1): void {
    const el = this.trilho()?.nativeElement;
    if (!el) return;
    el.scrollBy({ left: direcao * el.clientWidth * 0.85, behavior: 'smooth' });
  }

  protected subtitulo(item: TituloListItem): string {
    return [item.anoLancamento, item.generos[0]].filter(Boolean).join(' · ');
  }
}
