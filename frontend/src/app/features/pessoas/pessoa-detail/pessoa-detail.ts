import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CardTitulo } from '../../../shared/card-titulo/card-titulo';
import { PessoaService } from '../../../core/services/pessoa.service';
import { TituloService } from '../../../core/services/titulo.service';
import { Pessoa } from '../../../core/models/pessoa.model';
import { TituloListItem } from '../../../core/models/titulo.model';

@Component({
  selector: 'app-pessoa-detail',
  imports: [RouterLink, CardTitulo],
  templateUrl: './pessoa-detail.html',
})
export class PessoaDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly pessoaService = inject(PessoaService);
  private readonly tituloService = inject(TituloService);

  protected readonly pessoa = signal<Pessoa | null>(null);
  protected readonly titulos = signal<TituloListItem[]>([]);
  protected readonly loading = signal(false);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loading.set(true);
    this.pessoaService.getById(id).subscribe({
      next: (data) => this.pessoa.set(data),
    });
    this.tituloService.search({ pessoaId: id, size: 48, sort: 'anoLancamento', direction: 'desc' }).subscribe({
      next: (page) => {
        this.titulos.set(page.content);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  iniciais(nome: string): string {
    const partes = nome.trim().split(/\s+/);
    return ((partes[0]?.[0] ?? '') + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
  }
}
