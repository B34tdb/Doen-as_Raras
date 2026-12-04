import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UsuarioService } from '../services/usuario';

@Component({
  selector: 'app-tela-inicial',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './tela-inicial.html',
  styleUrl: './tela-inicial.css'
})
export class TelaInicial {
  mostrarSenha = signal(false);
  private usuarioService = inject(UsuarioService);
  private router = inject(Router);

  email = '';
  senha = '';
  carregando = signal(false);
  erro = signal<string | null>(null);

  entrar(): void {
    this.erro.set(null);

    if (!this.email.trim() || !this.senha.trim()) {
      this.erro.set('Preencha e-mail e senha.');
      return;
    }

    this.carregando.set(true);

    this.usuarioService.login(this.email.trim(), this.senha).subscribe({
      next: (resposta) => {
        sessionStorage.setItem('access_token', resposta.access_token);
        sessionStorage.setItem('usuario_email', this.email.trim());
        this.carregando.set(false);
        this.router.navigate(['/pagina-do-usuario']);
      },
      error: () => {
        this.carregando.set(false);
        this.erro.set('E-mail ou senha inválidos.');
      }
    });
  }
    alternarSenha(): void {
    this.mostrarSenha.update(valor => !valor);
  }
  
}