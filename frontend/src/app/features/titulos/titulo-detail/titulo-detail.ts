import { Component, DestroyRef, ElementRef, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Rating } from 'primeng/rating';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { ConfirmationService, MessageService } from 'primeng/api';

import { ImagemTitulo } from '../../../shared/imagem/imagem-titulo';
import { Fileira } from '../../../shared/fileira/fileira';
import { TituloFormService } from '../../../shared/titulo-form/titulo-form.service';
import { duracaoOuTemporadas } from '../../../shared/formato';
import { TituloService } from '../../../core/services/titulo.service';
import { AvaliacaoService } from '../../../core/services/avaliacao.service';
import { TituloDetalhe, TituloListItem, TituloPessoa } from '../../../core/models/titulo.model';
import { AvaliacaoRequest } from '../../../core/models/avaliacao.model';
import { PapelPessoa } from '../../../core/models/enums';

const ROTULO_PAPEL: Record<PapelPessoa, string> = {
  DIRETOR: 'Direção',
  ROTEIRISTA: 'Roteiro',
  ATOR: 'Atuação', // neutro: o cadastro não informa gênero
};

/** Tons apagados para o quadrado com a inicial de quem avaliou (como no mockup). */
const TONS_AVATAR = ['#6B3A32', '#2F4A7A', '#3A6B4A', '#5C4A6B', '#6B5A32', '#32606B'];

@Component({
  selector: 'app-titulo-detail',
  imports: [ReactiveFormsModule, RouterLink, Rating, InputText, Textarea, ImagemTitulo, Fileira],
  templateUrl: './titulo-detail.html',
  styleUrl: './titulo-detail.scss',
})
export class TituloDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly tituloService = inject(TituloService);
  private readonly avaliacaoService = inject(AvaliacaoService);
  private readonly tituloForm = inject(TituloFormService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly messageService = inject(MessageService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly titulo = signal<TituloDetalhe | null>(null);
  /** null = carregando. */
  protected readonly relacionados = signal<TituloListItem[] | null>(null);
  protected readonly loading = signal(true);
  protected readonly naoEncontrado = signal(false);
  protected readonly submitting = signal(false);
  protected readonly duracaoOuTemporadas = duracaoOuTemporadas;

  private readonly secaoAvaliar = viewChild<ElementRef<HTMLElement>>('secaoAvaliar');
  private readonly campoNome = viewChild<ElementRef<HTMLInputElement>>('campoNome');

  /** Direção, roteiro e elenco, nessa ordem. */
  protected readonly equipe = computed(() => {
    const t = this.titulo();
    if (!t) return [];
    const ordem: PapelPessoa[] = ['DIRETOR', 'ROTEIRISTA', 'ATOR'];
    return [...t.elenco].sort((a, b) => ordem.indexOf(a.papel) - ordem.indexOf(b.papel));
  });

  protected readonly avaliacoes = computed(() =>
    [...(this.titulo()?.avaliacoes ?? [])].sort((a, b) => b.dataAvaliacao.localeCompare(a.dataAvaliacao)),
  );

  protected readonly generosTexto = computed(() => (this.titulo()?.generos ?? []).map((g) => g.nome).join(', '));

  protected readonly verTudoParecidos = computed(() => {
    const t = this.titulo();
    return t && t.generos.length ? { generoId: t.generos[0].id, sort: 'notaMedia', direction: 'desc' } : null;
  });

  protected readonly avaliacaoForm = this.fb.nonNullable.group({
    nomeAvaliador: ['', [Validators.required, Validators.maxLength(255)]],
    nota: this.fb.control<number | null>(null, Validators.required),
    comentario: this.fb.control<string | null>(null),
  });

  ngOnInit(): void {
    // O componente é reaproveitado ao ir de um título para outro (Títulos parecidos).
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.load());
    this.tituloForm.salvo$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((salvo) => {
      if (salvo.id === this.tituloId()) this.load();
    });
  }

  private tituloId(): number {
    return Number(this.route.snapshot.paramMap.get('id'));
  }

  load(): void {
    this.loading.set(true);
    this.naoEncontrado.set(false);
    this.tituloService.getById(this.tituloId()).subscribe({
      next: (data) => {
        const mudouDeTitulo = this.titulo()?.id !== data.id;
        this.titulo.set(data);
        this.loading.set(false);
        if (mudouDeTitulo) this.carregarRelacionados(data);
        if (this.route.snapshot.fragment === 'avaliar') setTimeout(() => this.irParaAvaliacao(false));
      },
      error: () => {
        this.loading.set(false);
        this.naoEncontrado.set(true);
      },
    });
  }

  private carregarRelacionados(titulo: TituloDetalhe): void {
    if (titulo.generos.length === 0) {
      this.relacionados.set([]);
      return;
    }
    this.relacionados.set(null);
    this.tituloService
      .search({ generoId: titulo.generos[0].id, excluirId: titulo.id, size: 20, sort: 'notaMedia', direction: 'desc' })
      .subscribe({
        next: (page) => this.relacionados.set(page.content),
        error: () => this.relacionados.set([]),
      });
  }

  /** Rola até o formulário de avaliação e foca o nome. Chegando por link (#avaliar), rola direto. */
  irParaAvaliacao(suave = true): void {
    this.secaoAvaliar()?.nativeElement.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'start' });
    // Focar durante a rolagem suave a interrompe; espera ela terminar.
    setTimeout(() => this.campoNome()?.nativeElement.focus({ preventScroll: true }), suave ? 500 : 0);
  }

  editar(): void {
    const t = this.titulo();
    if (t) this.tituloForm.abrirEdicao(t.id);
  }

  rotuloPapel(p: TituloPessoa): string {
    return ROTULO_PAPEL[p.papel];
  }

  nomesPorPapel(papel: PapelPessoa): string {
    return (this.titulo()?.elenco ?? [])
      .filter((e) => e.papel === papel)
      .map((e) => e.nome)
      .join(', ');
  }

  iniciais(nome: string): string {
    const partes = nome.trim().split(/\s+/);
    return ((partes[0]?.[0] ?? '') + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
  }

  tomAvatar(nome: string): string {
    let h = 0;
    for (const c of nome) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return TONS_AVATAR[h % TONS_AVATAR.length];
  }

  /** "hoje", "há 2 dias", "há 3 semanas", "há 4 meses", "há 1 ano". */
  tempoRelativo(dataIso: string): string {
    const dias = Math.floor((Date.now() - new Date(dataIso).getTime()) / 86_400_000);
    if (dias < 1) return 'hoje';
    if (dias === 1) return 'ontem';
    if (dias < 7) return `há ${dias} dias`;
    if (dias < 30) return `há ${Math.floor(dias / 7)} ${Math.floor(dias / 7) === 1 ? 'semana' : 'semanas'}`;
    if (dias < 365) return `há ${Math.floor(dias / 30)} ${Math.floor(dias / 30) === 1 ? 'mês' : 'meses'}`;
    return `há ${Math.floor(dias / 365)} ${Math.floor(dias / 365) === 1 ? 'ano' : 'anos'}`;
  }

  enviarAvaliacao(): void {
    if (this.avaliacaoForm.invalid) {
      this.avaliacaoForm.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    const raw = this.avaliacaoForm.getRawValue();
    const dto: AvaliacaoRequest = { ...raw, nota: raw.nota as number };
    this.avaliacaoService.create(this.tituloId(), dto).subscribe({
      next: () => {
        this.submitting.set(false);
        this.avaliacaoForm.reset({ nomeAvaliador: '', nota: null, comentario: null });
        this.messageService.add({ severity: 'success', summary: 'Avaliação publicada', detail: 'Obrigado pela sua nota' });
        this.load();
      },
      error: () => this.submitting.set(false),
    });
  }

  confirmDeleteAvaliacao(avaliacaoId: number): void {
    this.confirmationService.confirm({
      header: 'Remover avaliação',
      message: 'Tem certeza que deseja remover esta avaliação? Essa ação não pode ser desfeita.',
      acceptButtonProps: { severity: 'danger', label: 'Remover' },
      rejectButtonProps: { severity: 'secondary', label: 'Cancelar', outlined: true },
      accept: () => {
        this.avaliacaoService.delete(avaliacaoId).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Removida', detail: 'A avaliação foi excluída' });
            this.load();
          },
        });
      },
    });
  }

  confirmDeleteTitulo(): void {
    const titulo = this.titulo();
    if (!titulo) return;

    this.confirmationService.confirm({
      header: 'Remover título',
      message: `Tem certeza que deseja remover "${titulo.titulo}"? Essa ação não pode ser desfeita.`,
      acceptButtonProps: { severity: 'danger', label: 'Remover' },
      rejectButtonProps: { severity: 'secondary', label: 'Cancelar', outlined: true },
      accept: () => {
        this.tituloService.delete(titulo.id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Removido', detail: `"${titulo.titulo}" saiu do catálogo` });
            this.router.navigate(['/titulos']);
          },
        });
      },
    });
  }
}
