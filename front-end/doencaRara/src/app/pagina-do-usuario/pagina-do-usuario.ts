import { Component, OnInit, inject, output, computed, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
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
  imports: [CommonModule, RouterLink],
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

  abrirPopupExclusao(): void {
    this.popupExclusaoAberto.set(true);
  }

  fecharPopupExclusao(): void {
    this.popupExclusaoAberto.set(false);
  }

  confirmarExclusao(): void {
    this.aoExcluirConta.emit();
    this.popupExclusaoAberto.set(false);
    this.router.navigate(['/tela-inicial']);
  }

  sair(): void {
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('usuario_email');
    this.router.navigate(['/tela-inicial']);
  }
}