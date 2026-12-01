import { Component, inject, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

export interface DadosCadastro {
  nome: string;
  email: string;
  senha: string;
  cpf: string;
  crm: string | null;
  telelfone: string;
}

function senhasCoincidem(control: AbstractControl): ValidationErrors | null {
  const senha = control.get('senha')?.value;
  const confirmarSenha = control.get('confirmarSenha')?.value;
  if (!senha || !confirmarSenha) return null;
  return senha === confirmarSenha ? null : { senhasDiferentes: true };
}

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './cadastro.html',
  styleUrl: './cadastro.css'
})
export class Cadastro {
  private fb = inject(FormBuilder);

  aoEnviarCadastro = output<DadosCadastro>();

  mostrarSenha = signal(false);
  mostrarConfirmarSenha = signal(false);
  enviado = signal(false);

  form = this.fb.nonNullable.group(
    {
      nome: ['', [Validators.required, Validators.maxLength(45)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(45)]],
      cpf: ['', [Validators.required, Validators.maxLength(45)]],
      crm: ['', [Validators.maxLength(45)]],
      telelfone: ['', [Validators.required, Validators.maxLength(45)]],
      senha: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(450)]],
      confirmarSenha: ['', [Validators.required]],
      aceitaTermos: [false, [Validators.requiredTrue]]
    },
    { validators: senhasCoincidem }
  );

  alternarSenha(): void {
    this.mostrarSenha.update(v => !v);
  }

  alternarConfirmarSenha(): void {
    this.mostrarConfirmarSenha.update(v => !v);
  }

  submeter(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const payload: DadosCadastro = {
      nome: raw.nome.trim(),
      email: raw.email.trim(),
      senha: raw.senha,
      cpf: raw.cpf.trim(),
      crm: raw.crm.trim() ? raw.crm.trim() : null,
      telelfone: raw.telelfone.trim()
    };

    this.enviado.set(true);
    this.aoEnviarCadastro.emit(payload);
  }
}