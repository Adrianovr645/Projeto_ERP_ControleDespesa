# ERP Despesa Pessoal

Sistema de gestão financeira pessoal com foco em controle de orçamento vs realizado.

## Tecnologias
- **Backend**: FastAPI (Python)
- **Banco de Dados**: MySQL (WampServer)
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)

## Configuração do Ambiente

### 1. Banco de Dados (WampServer)
- Certifique-se de que o WampServer está rodando.
- O sistema está configurado para conectar em `localhost:3307` com usuário `root` e sem senha.

### 2. Backend (Python)
1. Navegue até a pasta `backend`.
2. O ambiente virtual já está configurado na pasta `venv`.
3. Para inicializar o banco de dados e as tabelas, execute:
   ```powershell
   .\venv\Scripts\python.exe init_db.py
   ```
4. Para rodar o servidor API:
   ```powershell
   .\venv\Scripts\python.exe -m uvicorn main:app --reload
   ```

### 3. Frontend
- Basta abrir o arquivo `frontend/index.html` em qualquer navegador.

## Importação de Dados
Você pode importar suas transações via CSV.
- Use o arquivo `modelo_importacao.csv` na raiz do projeto como base.
- Colunas necessárias: `Codigo Categoria`, `Data Competencia`, `Data Vencimento`, `Descricao`, `Valor`.
- O código da categoria deve existir no banco de dados (ex: 1.1, 2.1).
