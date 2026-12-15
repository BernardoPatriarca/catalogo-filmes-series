import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';
import { LARGURAS_BACKDROP, LARGURAS_POSTER, tmdbSrcset } from './tmdb';

/**
 * Imagem de um título (pôster 2:3 ou fundo 16:9) que preenche o elemento pai com object-fit: cover.
 * Sem imagem ou com imagem quebrada, mostra o nome do título em texto sobre #252525.
 */
@Component({
  selector: 'app-imagem-titulo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (src() && !falhou()) {
      <img
        [src]="src()"
        [attr.srcset]="srcset()"
        [attr.sizes]="srcset() ? sizes() : null"
        [alt]="alt() ?? titulo()"
        [attr.loading]="prioridade() ? 'eager' : 'lazy'"
        [attr.fetchpriority]="prioridade() ? 'high' : null"
        decoding="async"
        (error)="falhou.set(true)"
      />
    } @else {
      <div class="imagem-placeholder" role="img" [attr.aria-label]="alt() ?? titulo()">
        <span>{{ titulo() }}</span>
      </div>
    }
  `,
  styles: `
    :host { position: absolute; inset: 0; display: block; overflow: hidden; background: var(--surface-raised); }
    img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .imagem-placeholder {
      width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
      padding: 1rem; background: var(--surface-raised); text-align: center;
    }
    .imagem-placeholder span {
      color: var(--text-muted); font-weight: 700; font-size: 0.95rem; line-height: 1.25;
      overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden;
    }
  `,
})
export class ImagemTitulo {
  readonly src = input<string | null | undefined>(null);
  readonly titulo = input.required<string>();
  readonly alt = input<string | null>(null);
  readonly tipo = input<'poster' | 'backdrop'>('poster');
  /** Valor do atributo sizes (só usado quando a imagem é do TMDB). */
  readonly sizes = input('(max-width: 600px) 40vw, 210px');
  /** Imagem acima da dobra: carrega na hora em vez de lazy. */
  readonly prioridade = input(false);

  /** Volta a false sempre que a URL muda (ex.: navegar entre títulos reaproveitando o componente). */
  protected readonly falhou = linkedSignal({ source: this.src, computation: () => false });
  protected readonly srcset = computed(() =>
    tmdbSrcset(this.src(), this.tipo() === 'poster' ? LARGURAS_POSTER : LARGURAS_BACKDROP),
  );
}
