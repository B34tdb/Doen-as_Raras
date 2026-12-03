import { Component, signal } from '@angular/core';
import { RouterLink} from '@angular/router';



@Component({
  selector: 'app-tela-inicial',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './tela-inicial.html',
  styleUrl: './tela-inicial.css'
})
export class TelaInicial {
  // Apenas um sinal simples para alternar o ícone de mostrar/ocultar senha visualmente
  mostrarSenha = signal(false);

  alternarSenha(): void {
    this.mostrarSenha.update(valor => !valor);
  }
}
