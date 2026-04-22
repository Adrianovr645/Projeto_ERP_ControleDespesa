import pymysql
from sqlalchemy import create_engine, text
from database import SQLALCHEMY_DATABASE_URL, SessionLocal
import models

def init():
    # 1. Criar o Banco de Dados se não existir
    # Conecta sem especificar o banco primeiro
    conn_url = "mysql+pymysql://root:@localhost:3307/"
    engine_init = create_engine(conn_url)
    
    with engine_init.connect() as conn:
        conn.execute(text("CREATE DATABASE IF NOT EXISTS erp_pessoal"))
        conn.commit()
        print("Banco de dados 'erp_pessoal' verificado/criado.")

    # 2. Criar Tabelas
    engine = create_engine(SQLALCHEMY_DATABASE_URL)
    models.Base.metadata.create_all(bind=engine)
    print("Tabelas criadas com sucesso.")

    # 3. Seed de Dados Iniciais
    db = SessionLocal()
    try:
        # Verifica se já existem contas
        if db.query(models.Conta).first() is None:
            print("Populando dados iniciais (Seed)...")
            
            # Categorias Master
            c1 = models.Conta(codigo="1", nome="Receitas", tipo=models.TipoConta.RECEITA)
            c2 = models.Conta(codigo="2", nome="Despesas Fixas", tipo=models.TipoConta.DESPESA)
            c3 = models.Conta(codigo="3", nome="Despesas Variáveis", tipo=models.TipoConta.DESPESA)
            c4 = models.Conta(codigo="4", nome="Impostos e Taxas", tipo=models.TipoConta.DESPESA)
            
            db.add_all([c1, c2, c3, c4])
            db.commit()

            # Subcontas
            s1 = models.Subconta(conta_id=c1.id, codigo="1.1", nome="Salário Base")
            s2 = models.Subconta(conta_id=c1.id, codigo="1.2", nome="Rendimentos")
            s3 = models.Subconta(conta_id=c2.id, codigo="2.1", nome="Aluguel / Moradia")
            s4 = models.Subconta(conta_id=c2.id, codigo="2.2", nome="Internet / Telefone")
            s5 = models.Subconta(conta_id=c3.id, codigo="3.1", nome="Serviços Cloud / Software")
            s6 = models.Subconta(conta_id=c4.id, codigo="4.1", nome="Impostos Federais")

            db.add_all([s1, s2, s3, s4, s5, s6])
            db.commit()
            print("Seed finalizado com sucesso.")
        else:
            print("Banco já contém dados, pulando seed.")
    except Exception as e:
        print(f"Erro no seed: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init()
