import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { InputNumber } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { MultiSelect } from 'primeng/multiselect';
import { MessageService } from 'primeng/api';

import { TituloService } from '../../core/services/titulo.service';
import { GeneroService } from '../../core/services/genero.service';
import { PessoaService } from '../../core/services/pessoa.service';
import { Genero } from '../../core/models/genero.model';
import { Pessoa } from '../../core/models/pessoa.model';
import { TituloDetalhe, TituloRequest } from '../../core/models/titulo.model';
import { PapelPessoa, TipoTitulo } from '../../core/models/enums';
import { TituloFormService } from './titulo-form.service';

const TIPO_OPTIONS: { label: string; value: TipoTitulo }[] = [
  { label: 'Filme', value: 'FILME' },
  { label: 'Série', value: 'SERIE' },
];

const PAPEL_OPTIONS: { label: string; value: PapelPessoa }[] = [
  { label: 'Ator', value: 'ATOR' },
  { label: 'Diretor', value: 'DIRETOR' },
  { label: 'Roteirista', value: 'ROTEIRISTA' },
];

@Component({
  selector: 'app-titulo-form-dialog',
  imports: [ReactiveFormsModule, Button, Dialog, InputText, Textarea, InputNumber, Select, MultiSelect],
  templateUrl: './titulo-form-dialog.html',
})
export class TituloFormDialog {
  private readonly formService = inject(TituloFormService);
  private readonly tituloService = inject(TituloService);
  private readonly generoService = inject(GeneroService);
  private readonly pessoaService = inject(PessoaService);
  private readonly messageService = inject(MessageService);
  private readonly fb = inject(FormBuilder);

  protected readonly tipoOptions = TIPO_OPTIONS;
  protected readonly papelOptions = PAPEL_OPTIONS;
  protected readonly generos = signal<Genero[]>([]);
  protected readonly pessoas = signal<Pessoa[]>([]);
  protected readonly saving = signal(false);

  protected readonly visivel = computed(() => this.formService.estado() !== null);
  protected readonly cabecalho = computed(() => (this.formService.estado() === 'novo' ? 'Novo título' : 'Editar título'));

  protected readonly form = this.fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.maxLength(255)]],
    tituloOriginal: this.fb.control<string | null>(null),
    tipo: this.fb.control<TipoTitulo>('FILME', { nonNullable: true, validators: Validators.required }),
    sinopse: this.fb.control<string | null>(null),
    anoLancamento: this.fb.control<number | null>(null, Validators.required),
    duracaoMinutos: this.fb.control<number | null>(null),
    numTemporadas: this.fb.control<number | null>(null),
    numEpisodios: this.fb.control<number | null>(null),
    posterUrl: this.fb.control<string | null>(null, Validators.maxLength(1000)),
    backdropUrl: this.fb.control<string | null>(null, Validators.maxLength(500)),
    generoIds: this.fb.nonNullable.control<number[]>([], Validators.required),
    elenco: this.fb.array<ReturnType<TituloFormDialog['criarElencoGroup']>>([]),
  });

  get elenco(): FormArray {
    return this.form.controls.elenco;
  }

  constructor() {
    effect(() => {
      const estado = this.formService.estado();
      if (estado === 'novo') this.prepararNovo();
      else if (typeof estado === 'number') this.prepararEdicao(estado);
    });
  }

  private carregarOpcoes(): void {
    this.generoService.listAll().subscribe((data) => this.generos.set(data));
    this.pessoaService.search().subscribe((data) => this.pessoas.set(data));
  }

  private prepararNovo(): void {
    this.carregarOpcoes();
    this.form.reset({
      titulo: '',
      tituloOriginal: null,
      tipo: 'FILME',
      sinopse: null,
      anoLancamento: null,
      duracaoMinutos: null,
      numTemporadas: null,
      numEpisodios: null,
      posterUrl: null,
      backdropUrl: null,
      generoIds: [],
    });
    this.elenco.clear();
  }

  private prepararEdicao(id: number): void {
    this.carregarOpcoes();
    this.tituloService.getById(id).subscribe((titulo: TituloDetalhe) => {
      this.form.reset({
        titulo: titulo.titulo,
        tituloOriginal: titulo.tituloOriginal,
        tipo: titulo.tipo,
        sinopse: titulo.sinopse,
        anoLancamento: titulo.anoLancamento,
        duracaoMinutos: titulo.duracaoMinutos,
        numTemporadas: titulo.numTemporadas,
        numEpisodios: titulo.numEpisodios,
        posterUrl: titulo.posterUrl,
        backdropUrl: titulo.backdropUrl,
        generoIds: titulo.generos.map((g) => g.id),
      });
      this.elenco.clear();
      titulo.elenco.forEach((tp) => this.elenco.push(this.criarElencoGroup(tp.pessoaId, tp.papel)));
    });
  }

  private criarElencoGroup(pessoaId: number | null = null, papel: PapelPessoa | null = null) {
    return this.fb.group({
      pessoaId: this.fb.control<number | null>(pessoaId, Validators.required),
      papel: this.fb.control<PapelPessoa | null>(papel, Validators.required),
    });
  }

  addElencoRow(): void {
    this.elenco.push(this.criarElencoGroup());
  }

  removeElencoRow(index: number): void {
    this.elenco.removeAt(index);
  }

  onVisibleChange(visivel: boolean): void {
    if (!visivel) this.formService.fechar();
  }

  fechar(): void {
    this.formService.fechar();
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const estado = this.formService.estado();
    const editandoId = typeof estado === 'number' ? estado : null;
    this.saving.set(true);
    const raw = this.form.getRawValue();
    const dto: TituloRequest = {
      titulo: raw.titulo,
      tituloOriginal: raw.tituloOriginal,
      tipo: raw.tipo,
      sinopse: raw.sinopse,
      anoLancamento: raw.anoLancamento as number,
      duracaoMinutos: raw.duracaoMinutos,
      numTemporadas: raw.numTemporadas,
      numEpisodios: raw.numEpisodios,
      posterUrl: raw.posterUrl || null,
      backdropUrl: raw.backdropUrl || null,
      generoIds: raw.generoIds,
      elenco: raw.elenco.map((e: { pessoaId: number | null; papel: PapelPessoa | null }) => ({
        pessoaId: e.pessoaId as number,
        papel: e.papel as PapelPessoa,
      })),
    };

    const request = editandoId ? this.tituloService.update(editandoId, dto) : this.tituloService.create(dto);

    request.subscribe({
      next: (salvo) => {
        this.saving.set(false);
        this.formService.fechar();
        this.messageService.add({
          severity: 'success',
          summary: editandoId ? 'Alterações salvas' : 'Título adicionado',
          detail: editandoId ? `"${dto.titulo}" foi atualizado` : `"${dto.titulo}" já faz parte do catálogo`,
        });
        this.formService.notificarSalvo(salvo);
      },
      error: () => this.saving.set(false),
    });
  }
}
