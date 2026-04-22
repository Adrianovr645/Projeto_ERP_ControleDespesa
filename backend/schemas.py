from pydantic import BaseModel
from typing import Optional, List
from datetime import date
from models import TipoConta, TipoTransacao, StatusTransacao

class CategoriaBase(BaseModel):
    codigo: str
    nome: str

class ResumoVariancia(BaseModel):
    """
    Schema utilizado pelos gráficos do frontend para retornar as 
    comparações entre orçado vs real
    """
    categoria: str
    codigo: str
    orcado: float
    realizado: float

class VarianciaResponse(BaseModel):
    receitas: List[ResumoVariancia]
    despesas: List[ResumoVariancia]

    class Config:
        from_attributes = True

# Schemas para importação e outras rotinas futuras
class UploadCSVResponse(BaseModel):
    sucesso: bool
    linhas_importadas: int
    mensagens: List[str]
