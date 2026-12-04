import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { UsuarioService } from '../services/usuario';

function validarSenhasIguais(group: AbstractControl): ValidationErrors | null {
  const senha = group.get('senha')?.value;
  const confirmar = group.get('confirmarSenha')?.value;
  if (!senha || !confirmar) return null;
  return senha === confirmar ? null : { senhasDiferentes: true };
}

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './cadastro.html',
  styleUrl: './cadastro.css'
})
export class Cadastro {
  private fb = inject(FormBuilder);
  private api = inject(UsuarioService);
  private router = inject(Router);

  enviado = signal(false);
  erro = signal('');
  carregando = signal(false);
  mostrarSenha = signal(false);
  mostrarConfirmarSenha = signal(false);

  form = this.fb.group(
    {
      nome: ['', [Validators.required, Validators.maxLength(45)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(45)]],
      cpf: ['', [Validators.required, Validators.maxLength(45)]],
      crm: [''],
      telelfone: ['', [Validators.required, Validators.maxLength(45)]],
      senha: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(450)]],
      confirmarSenha: ['', [Validators.required]],
      aceitaTermos: [false, [Validators.requiredTrue]]
    },
    { validators: validarSenhasIguais }
  );

  alternarSenha(): void {
    this.mostrarSenha.update(v => !v);
  }

  alternarConfirmarSenha(): void {
    this.mostrarConfirmarSenha.update(v => !v);
  }

  submeter(): void {
    this.erro.set('');

    if (this.form.invalid || this.form.hasError('senhasDiferentes')) {
      this.form.markAllAsTouched();
      return;
    }

    const valor = this.form.getRawValue();
    const payload = {
      nome: valor.nome!.trim(),
      email: valor.email!.trim(),
      cpf: valor.cpf!.trim(),
      crm: valor.crm?.trim() ? valor.crm.trim() : null,
      telefone: valor.telelfone!.trim(),
      senha: valor.senha!
    };

    this.carregando.set(true);

   this.api.criar(payload).subscribe({
  next: () => {
    sessionStorage.setItem('usuario_email', payload.email);
    this.carregando.set(false);
    this.enviado.set(true);
    this.router.navigate(['/tela-inicial']);
  },
  error: (err: HttpErrorResponse) => {
    this.carregando.set(false);
    this.erro.set(err.error?.detail || 'Não foi possível concluir o cadastro.');
  }
});
  }
}