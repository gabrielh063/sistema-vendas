from backend.app import app
from backend.database import criar_tabelas_tenant


with app.app_context():
    criar_tabelas_tenant("tenant_000001")

    print("TABELAS DO TENANT CRIADAS COM SUCESSO")