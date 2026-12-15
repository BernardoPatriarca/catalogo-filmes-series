import { Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { TituloDetalhe } from '../../core/models/titulo.model';

/**
 * Abre o formulário de título (criar/editar), que fica no shell da aplicação,
 * e avisa as páginas quando um título é salvo para elas recarregarem.
 */
@Injectable({ providedIn: 'root' })
export class TituloFormService {
  /** null = fechado; 'novo' = criando; número = editando o título com esse id. */
  readonly estado = signal<'novo' | number | null>(null);

  private readonly salvoSubject = new Subject<TituloDetalhe>();
  readonly salvo$ = this.salvoSubject.asObservable();

  abrirNovo(): void {
    this.estado.set('novo');
  }

  abrirEdicao(id: number): void {
    this.estado.set(id);
  }

  fechar(): void {
    this.estado.set(null);
  }

  notificarSalvo(titulo: TituloDetalhe): void {
    this.salvoSubject.next(titulo);
  }
}
