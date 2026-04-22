from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, Date, Enum, TIMESTAMP
from sqlalchemy.orm import relationship
from database import Base
import enum

class TipoConta(enum.Enum):
    RECEITA = "RECEITA"
    DESPESA = "DESPESA"

class TipoTransacao(enum.Enum):
    ENTRADA = "ENTRADA"
    SAIDA = "SAIDA"

class StatusTransacao(enum.Enum):
    EFETIVADA = "EFETIVADA"
    PROJETADA = "PROJETADA"
    ATRASADA = "ATRASADA"
    CANCELADA = "CANCELADA"

class Conta(Base):
    __tablename__ = "conta"
    
    id = Column(Integer, primary_key=True, index=True)
    codigo = Column(String(20), unique=True, index=True, nullable=False)
    nome = Column(String(100), nullable=False)
    tipo = Column(Enum(TipoConta), nullable=False)

    subcontas = relationship("Subconta", back_populates="conta")

class Subconta(Base):
    __tablename__ = "subconta"
    
    id = Column(Integer, primary_key=True, index=True)
    conta_id = Column(Integer, ForeignKey("conta.id", ondelete="CASCADE"), nullable=False)
    codigo = Column(String(20), unique=True, index=True, nullable=False)
    nome = Column(String(100), nullable=False)
    status_ativo = Column(Boolean, default=True)

    conta = relationship("Conta", back_populates="subcontas")
    orcamentos = relationship("Orcamento", back_populates="subconta")
    transacoes = relationship("FluxoCaixa", back_populates="subconta")

class Orcamento(Base):
    __tablename__ = "orcamento"
    
    id = Column(Integer, primary_key=True, index=True)
    subconta_id = Column(Integer, ForeignKey("subconta.id", ondelete="CASCADE"), nullable=False)
    mes = Column(Integer, nullable=False)
    ano = Column(Integer, nullable=False)
    valor_planejado = Column(Float, nullable=False)

    subconta = relationship("Subconta", back_populates="orcamentos")

class FluxoCaixa(Base):
    __tablename__ = "fluxo_caixa"
    
    id = Column(Integer, primary_key=True, index=True)
    subconta_id = Column(Integer, ForeignKey("subconta.id", ondelete="RESTRICT"), nullable=False)
    tipo_transacao = Column(Enum(TipoTransacao), nullable=False)
    data_competencia = Column(Date, nullable=False)
    data_vencimento = Column(Date, nullable=False)
    data_pagamento = Column(Date, nullable=True)
    valor = Column(Float, nullable=False)
    descricao = Column(String(255))
    status = Column(Enum(StatusTransacao), nullable=False)
    is_recorrente = Column(Boolean, default=False)
    parcela_atual = Column(Integer, default=1)
    total_parcelas = Column(Integer, default=1)

    subconta = relationship("Subconta", back_populates="transacoes")
