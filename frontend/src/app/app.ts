import { Component, ElementRef, HostListener, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { Toast } from 'primeng/toast';
import { ConfirmDialog } from 'primeng/confirmdialog';

import { TituloFormDialog } from './shared/titulo-form/titulo-form-dialog';
import { TituloFormService } from './shared/titulo-form/titulo-form.service';

interface NavLink {
  label: string;
  rota: string;
  exato: boolean;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Toast, ConfirmDialog, TituloFormDialog],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly router = inject(Router);
  private readonly tituloForm = inject(TituloFormService);

  protected readonly links: NavLink[] = [
    { label: 'Início', rota: '/inicio', exato: true },
    { label: 'Filmes & Séries', rota: '/titulos', exato: false },
    { label: 'Gêneros', rota: '/generos', exato: true },
    { label: 'Elenco', rota: '/pessoas', exato: false },
  ];

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** Páginas com imagem no topo (início e detalhe): a barra fica transparente até rolar. */
  private readonly temImagemNoTopo = computed(() => {
    const caminho = this.url().split('?')[0];
    return caminho === '/inicio' || /^\/titulos\/\d+$/.test(caminho);
  });

  protected readonly rolou = signal(false);
  protected readonly solida = computed(() => this.rolou() || !this.temImagemNoTopo());
  protected readonly menuAberto = signal(false);
  protected readonly buscaAberta = signal(false);

  private readonly campoBusca = viewChild<ElementRef<HTMLInputElement>>('campoBusca');

  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.menuAberto.set(false);
      this.atualizarRolagem();
    });
  }

  @HostListener('window:scroll')
  atualizarRolagem(): void {
    this.rolou.set(window.scrollY > 40);
  }

  @HostListener('document:keydown.escape')
  fecharPaineis(): void {
    this.menuAberto.set(false);
    this.buscaAberta.set(false);
  }

  alternarMenu(): void {
    this.menuAberto.update((v) => !v);
  }

  abrirBusca(): void {
    this.buscaAberta.set(true);
    setTimeout(() => this.campoBusca()?.nativeElement.focus());
  }

  buscar(termo: string): void {
    const titulo = termo.trim();
    this.buscaAberta.set(false);
    this.router.navigate(['/titulos'], { queryParams: titulo ? { titulo } : {} });
  }

  fecharBuscaSeVazia(termo: string): void {
    if (!termo.trim()) this.buscaAberta.set(false);
  }

  novoTitulo(): void {
    this.tituloForm.abrirNovo();
  }
}
