import { Component,inject, output, computed, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';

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
export class PaginaDoUsuario {
  // Você pode passar via [@Input() / input()] de um componente pai ou atualizar os signals direto no serviço/API
  usuario = input<UsuarioPerfil | null>(null);
  usuarioLogado = input<UsuarioLogadoResumo | null>(null);
  atividades = input<AtividadeUsuario[]>([]);
private router = inject(Router);

aoExcluirConta = output<void>();
popupExclusaoAberto = signal(false);
  abaAtiva = signal<'visao-geral' | 'acessos' | 'atividade'>('visao-geral');

  iniciaisUsuario = computed(() => {
    const nome = this.usuario()?.nomeCompleto?.trim();
    if (!nome) return '--';
    return this.gerarIniciais(nome);
  });

  iniciaisLogado = computed(() => {
    const nome = this.usuarioLogado()?.nome?.trim();
    if (!nome) return '--';
    return this.gerarIniciais(nome);
  });

  selecionarAba(aba: 'visao-geral' | 'acessos' | 'atividade'): void {
    this.abaAtiva.set(aba);
  }

  private gerarIniciais(nome: string): string {
    const partes = nome.split(/\s+/);
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  }



// Dentro da classe PaginaDoUsuario:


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

}
