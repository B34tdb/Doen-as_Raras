// src/app/services/usuario.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Usuario } from '../models/usuario';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private http = inject(HttpClient);
  private apiUrl = 'http://127.0.0.1:8000/usuario';

  listar(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.apiUrl).pipe(
      catchError(this.tratarErro)
    );
  }

  criar(payload: Omit<Usuario, 'id'>): Observable<Usuario> {
    return this.http.post<Usuario>(this.apiUrl, payload).pipe(
      catchError(this.tratarErro)
    );
  }

  atualizar(id: number, payload: Partial<Usuario>): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.apiUrl}/${id}`, payload).pipe(
      catchError(this.tratarErro)
    );
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.tratarErro)
    );
  }

  private tratarErro(error: HttpErrorResponse) {
    console.error('Erro na chamada HTTP:', error);
    return throwError(() => new Error('Não foi possível comunicar com o servidor.'));
  }
  login(email: string, senha: string) {
  const body = new HttpParams()
    .set('username', email)
    .set('password', senha);

  return this.http.post<{ access_token: string; token_type: string }>(
    'http://127.0.0.1:8000/login/',
    body
  );
}

listarUsuarios() {
  return this.http.get<Usuario[]>('http://127.0.0.1:8000/usuario').pipe(
    catchError(this.tratarErro)
  );
}
}