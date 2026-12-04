from datetime import datetime, timedelta, timezone
import hashlib
from typing import Optional
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr
from jose import jwt, JWTError
import mysql.connector

# conexao com o banco de dados
conexao = mysql.connector.connect(
    host="localhost",
    port="3306",
    user="root",
    password="Sc4rfac3_023412",
    database="DOENCAS_RARAS"
)

cursor = conexao.cursor()
cursor.execute("SELECT DATABASE()")
resultado = cursor.fetchone()

app = FastAPI(title="API - Doenças Raras")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configurações do token
CHAVE_SECRETA = "chave_secreta_projeto_faculdade"
ALGORITMO = "HS256"
TEMPO_TOKEN = 30

oauth2 = OAuth2PasswordBearer(tokenUrl="login")

# Armazenamento temporário dos usuários
usuario = {}


# Dados recebidos no cadastro
class Usuario(BaseModel):
    nome: str
    email: EmailStr
    senha: str
    cpf: str
    crm: Optional[str] = None
    telefone: str


class AtualizarNome(BaseModel):
    nome: Optional[str] = None
    email: Optional[str] = None
    senha: Optional[str] = None
    cpf: Optional[str] = None
    crm: Optional[str] = None
    telefone: Optional[str] = None


class UsuarioPublico(BaseModel):
    id: str
    nome: str
    email: EmailStr
    telefone: Optional[str] = None


def usuario_publico(linha):
    return {
        "id": str(linha["idusuario"]),
        "nome": linha["nome"],
        "email": linha["email"],
        "telefone": linha.get("telefone"),
    }


def gerar_hash(senha: str) -> str:
    return hashlib.sha256(senha.encode()).hexdigest()


def gerar_token(email):
    expiracao = datetime.now(timezone.utc) + timedelta(
        minutes=TEMPO_TOKEN
    )

    dados = {"sub": email, "exp": expiracao}

    return jwt.encode(
        dados, CHAVE_SECRETA, algorithm=ALGORITMO
    )


def usuario_logado(token: str = Depends(oauth2)):
    try:
        dados = jwt.decode(
            token, CHAVE_SECRETA, algorithms=[ALGORITMO]
        )

        email = dados.get("sub")

        if not email or email not in usuario:
            raise HTTPException(
                status_code=401,
                detail="Usuário não autenticado"
            )

        return usuario[email]

    except JWTError:
        raise HTTPException(
            status_code=401,
            detail="Token inválido ou expirado"
        )


@app.post("/usuario", response_model=UsuarioPublico)
def cadastrar(dados: Usuario):
    cursor = conexao.cursor(dictionary=True)

    cursor.execute(
        "SELECT idusuario FROM usuario WHERE email = %s",
        (dados.email,)
    )
    if cursor.fetchone():
        cursor.close()
        raise HTTPException(
            status_code=400,
            detail="E-mail já cadastrado"
        )

    cursor.execute(
        "INSERT INTO usuario (nome, email, senha, cpf, crm, telefone) VALUES (%s, %s, %s, %s, %s, %s)",
        (dados.nome, dados.email, gerar_hash(dados.senha), dados.cpf, dados.crm, dados.telefone)
    )
    conexao.commit()

    novo_id = cursor.lastrowid
    cursor.close()

    return {
        "id": str(novo_id),
        "nome": dados.nome,
        "email": dados.email,
        "telefone": dados.telefone,
    }


@app.post("/login/")
def fazer_login(
    dados: OAuth2PasswordRequestForm = Depends()
):
    cursor = conexao.cursor(dictionary=True)

    cursor.execute(
        "SELECT email, senha FROM usuario WHERE email = %s",
        (dados.username,)
    )

    usuario_db = cursor.fetchone()

    cursor.close()

    if not usuario_db:
        raise HTTPException(
            status_code=401,
            detail="E-mail ou usuário incorretos"
        )

    if usuario_db["senha"] != gerar_hash(dados.password):
        raise HTTPException(
            status_code=401,
            detail="E-mail ou senha incorretos"
        )

    token = gerar_token(usuario_db["email"])

    return {
        "access_token": token,
        "token_type": "bearer"
    }


@app.get("/usuario", response_model=list[UsuarioPublico])
def listar_usuario():
    cursor = conexao.cursor(dictionary=True)
    cursor.execute("SELECT idusuario, nome, email, senha, cpf, crm, telefone FROM usuario")
    resultados = cursor.fetchall()
    cursor.close()

    lista_usuario = []
    for u in resultados:
        lista_usuario.append({
            "id": str(u["idusuario"]),
            "nome": u["nome"],
            "email": u["email"],
            "telefone": u.get("telefone"),
        })
    return lista_usuario


@app.put("/usuario/{id_usuario}")
def atualizar_perfil(id_usuario: int, dados: AtualizarNome):
    cursor = conexao.cursor(dictionary=True)

    cursor.execute(
        "SELECT idusuario, nome, email, senha, cpf, crm, telefone FROM usuario WHERE idusuario = %s",
        (id_usuario,)
    )
    atual = cursor.fetchone()

    if not atual:
        cursor.close()
        raise HTTPException(
            status_code=404,
            detail="Usuário não encontrado"
        )

    nome_final = dados.nome if dados.nome is not None else atual["nome"]
    email_final = dados.email if dados.email is not None else atual["email"]
    cpf_final = dados.cpf if dados.cpf is not None else atual["cpf"]
    crm_final = dados.crm if dados.crm is not None else atual["crm"]
    telefone_final = dados.telefone if dados.telefone is not None else atual["telefone"]

    if dados.senha and dados.senha.strip():
        senha_final = gerar_hash(dados.senha)
    else:
        senha_final = atual["senha"]

    cursor.execute(
        "UPDATE usuario SET nome = %s, email = %s, senha = %s, cpf = %s, crm = %s, telefone = %s WHERE idusuario = %s",
        (nome_final, email_final, senha_final, cpf_final, crm_final, telefone_final, id_usuario)
    )
    conexao.commit()
    cursor.close()

    return {
        "mensagem": "Usuário atualizado com sucesso",
        "idusuario": id_usuario,
        "nome": nome_final,
        "email": email_final,
        "telefone": telefone_final,
    }


@app.delete("/usuario/{id_usuario}")
def deletar_usuario(id_usuario: int):
    cursor = conexao.cursor()

    cursor.execute(
        "DELETE FROM usuario WHERE idusuario = %s",
        (id_usuario,)
    )

    conexao.commit()

    if cursor.rowcount == 0:
        cursor.close()
        raise HTTPException(
            status_code=404,
            detail="Usuário não encontrado"
        )

    cursor.close()

    return {
        "mensagem": "Usuário deletado com sucesso",
        "idusuario": id_usuario
    }