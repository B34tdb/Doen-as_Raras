import { Component, OnInit, inject, output, computed, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { UsuarioService } from '../services/usuario';
import { Usuario } from '../models/usuario';

export interface UsuarioPerfil {
  id: string;
  nomeCompleto: string;
  email: string;
  cargo: string;
  equipe: string;
  telefone: string;
  localizacao: string;
  dataCadastro: string;
  ultimoAcesso: string;
  status: 'ativo' | 'inativo' | 'pendente';
  perfilAcesso: string;
  acessoPainelPermitido: boolean;
  autenticacaoDuasEtapas: boolean;
}

export interface UsuarioLogadoResumo {
  nome: string;
  cargo: string;
}

export interface AtividadeUsuario {
  id: string;
  titulo: string;
  horario: string;
  cor: 'pink' | 'purple' | 'green';
}

@Component({
  selector: 'app-pagina-do-usuario',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './pagina-do-usuario.html',
  styleUrl: './pagina-do-usuario.css'
})
export class PaginaDoUsuario implements OnInit {
  private router = inject(Router);
  private usuarioService = inject(UsuarioService);

  usuario = signal<Usuario | null>(null);
  usuarioLogado = input<UsuarioLogadoResumo | null>(null);
  atividades = input<AtividadeUsuario[]>([]);

  carregando = signal(true);
  erro = signal<string | null>(null);
  excluindo = signal(false);

  modalEdicaoAberto = signal(false);
  editando = signal(false);
  salvando = signal(false);
  nomeEdicao = '';
  emailEdicao = '';
  telefoneEdicao = '';
  novaSenha = '';

  aoExcluirConta = output<void>();
  popupExclusaoAberto = signal(false);
  abaAtiva = signal<'visao-geral' | 'acessos' | 'atividade'>('visao-geral');

  iniciaisUsuario = computed(() => {
    const nome = this.usuario()?.nome?.trim();
    if (!nome) return '--';
    return this.gerarIniciais(nome);
  });

  iniciaisLogado = computed(() => {
    const nome = this.usuarioLogado()?.nome?.trim();
    if (!nome) return '--';
    return this.gerarIniciais(nome);
  });

  ngOnInit(): void {
    const emailSalvo = sessionStorage.getItem('usuario_email');

    this.usuarioService.listarUsuarios().subscribe({
      next: (lista: Usuario[]) => {
        const encontrado = lista.find((u) => u.email === emailSalvo) ?? null;
        this.usuario.set(encontrado);
        this.carregando.set(false);
        if (!encontrado) {
          this.erro.set('Usuário não encontrado.');
        }
      },
      error: () => {
        this.carregando.set(false);
        this.erro.set('Erro ao carregar dados do usuário.');
      }
    });
  }

  selecionarAba(aba: 'visao-geral' | 'acessos' | 'atividade'): void {
    this.abaAtiva.set(aba);
  }

  private gerarIniciais(nome: string): string {
    const partes = nome.split(/\s+/);
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  }

  abrirModalEdicao(): void {
    const atual = this.usuario();
    if (!atual) return;
    this.nomeEdicao = atual.nome;
    this.emailEdicao = atual.email;
    this.telefoneEdicao = (atual as any).telefone ?? (atual as any).telelfone ?? '';
    this.novaSenha = '';
    this.erro.set(null);
    this.editando.set(true);
    this.modalEdicaoAberto.set(true);
  }

  fecharModalEdicao(): void {
    this.modalEdicaoAberto.set(false);
    this.editando.set(false);
    this.novaSenha = '';
  }

  iniciarEdicao(): void {
    this.abrirModalEdicao();
  }

  cancelarEdicao(): void {
    this.fecharModalEdicao();
    this.erro.set(null);
  }

  salvarEdicao(): void {
    const atual = this.usuario();
    if (!atual?.id) return;

    const telefoneLimpo = this.telefoneEdicao.trim();

    this.salvando.set(true);
    this.erro.set(null);

    const payload: Record<string, unknown> = {
      nome: this.nomeEdicao.trim(),
      email: this.emailEdicao.trim(),
      cpf: (atual as any).cpf ?? '',
      crm: (atual as any).crm ?? null,
      telefone: telefoneLimpo,
      telelfone: telefoneLimpo
    };

    if (this.novaSenha.trim()) {
      payload['senha'] = this.novaSenha;
    }

    this.usuarioService.atualizar(atual.id, payload as any).subscribe({
      next: () => {
        this.usuario.set({
          ...atual,
          nome: this.nomeEdicao.trim(),
          email: this.emailEdicao.trim(),
          telefone: telefoneLimpo,
          telelfone: telefoneLimpo
        } as Usuario);
        sessionStorage.setItem('usuario_email', this.emailEdicao.trim());
        this.salvando.set(false);
        this.editando.set(false);
        this.modalEdicaoAberto.set(false);
        this.novaSenha = '';
      },
      error: () => {
        this.salvando.set(false);
        this.erro.set('Erro ao atualizar os dados do usuário.');
      }
    });
  }

  abrirPopupExclusao(): void {
    this.popupExclusaoAberto.set(true);
  }

  fecharPopupExclusao(): void {
    this.popupExclusaoAberto.set(false);
  }

  confirmarExclusao(): void {
    const atual = this.usuario();
    if (!atual?.id) {
      this.erro.set('Não foi possível identificar o usuário para excluir.');
      return;
    }

    this.excluindo.set(true);
    this.erro.set(null);

    this.usuarioService.excluir(atual.id).subscribe({
      next: () => {
        this.aoExcluirConta.emit();
        this.popupExclusaoAberto.set(false);
        this.excluindo.set(false);
        sessionStorage.removeItem('access_token');
        sessionStorage.removeItem('usuario_email');
        this.router.navigate(['/tela-inicial']);
      },
      error: () => {
        this.excluindo.set(false);
        this.popupExclusaoAberto.set(false);
        this.erro.set('Não foi possível excluir a conta.');
      }
    });
  }

  sair(): void {
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('usuario_email');
    this.router.navigate(['/tela-inicial']);
  }
}