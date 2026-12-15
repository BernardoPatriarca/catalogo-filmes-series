import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TituloListItem } from '../../core/models/titulo.model';
import { ImagemTitulo } from '../imagem/imagem-titulo';

/** Pôster 2:3 com nome, nota, ano e gênero embaixo. Editar e excluir aparecem no hover. */
@Component({
  selector: 'app-card-titulo',
  imports: [RouterLink, ImagemTitulo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let t = item();
    <div class="poster">
      <a class="poster-link" [routerLink]="['/titulos', t.id]" [attr.aria-label]="t.titulo + ', ' + (t.tipo === 'SERIE' ? 'série' : 'filme')">
        <app-imagem-titulo [src]="t.posterUrl" [titulo]="t.titulo" alt="" sizes="(max-width: 600px) 45vw, 200px" />
      </a>
      @if (t.tipo === 'SERIE') {
        <span class="tag tag-brand tipo-badge" aria-hidden="true">Série</span>
      } @else {
        <span class="tag tag-outline tipo-badge" aria-hidden="true">Filme</span>
      }
      @if (comAcoes()) {
        <div class="poster-actions">
          <button type="button" class="mini-btn" [attr.aria-label]="'Editar ' + t.titulo" (click)="editar.emit(t)">
            <i class="pi pi-pencil" aria-hidden="true"></i>
          </button>
          <button type="button" class="mini-btn" [attr.aria-label]="'Excluir ' + t.titulo" (click)="excluir.emit(t)">
            <i class="pi pi-trash" aria-hidden="true"></i>
          </button>
        </div>
      }
    </div>
    <div class="card-title">
      <div class="name">{{ t.titulo }}</div>
      <div class="sub">
        @if (t.notaMedia !== null) {
          <span class="rating"><i class="pi pi-star-fill" aria-hidden="true"></i><span class="sr-only">Nota </span>{{ t.notaMedia }}</span>
        }
        <span>{{ t.anoLancamento }}</span>
        @if (genero(); as g) {
          <span>· {{ g }}</span>
        }
      </div>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .poster-link { position: absolute; inset: 0; display: block; border-radius: inherit; }
  `,
})
export class CardTitulo {
  readonly item = input.required<TituloListItem>();
  readonly comAcoes = input(false);
  readonly editar = output<TituloListItem>();
  readonly excluir = output<TituloListItem>();

  protected readonly genero = computed(() => this.item().generos[0] ?? null);
}
