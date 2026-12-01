import { Routes } from '@angular/router';
import { PaginaDoUsuario } from './pagina-do-usuario/pagina-do-usuario';
import { TelaInicial } from './tela-inicial/tela-inicial';
import { Cadastro } from './cadastro/cadastro';
import { App } from './app';
// import { Home } from './home/home';

export const routes: Routes = [
   { path: '', component: App },
  { path: 'pagina-do-usuario', component: PaginaDoUsuario },
  { path: 'tela-inicial', component: TelaInicial },
  { path: 'cadastro', component: Cadastro },
  { path: '**', redirectTo: 'tela-inicial' }
];