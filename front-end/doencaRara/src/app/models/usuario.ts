export interface Usuario {
  id: number;
  nome: string;
  email: string;
  senha: string;
  cpf: string;
 crm?: string | null;
  telefone:string;
}

export class Usuario {}
