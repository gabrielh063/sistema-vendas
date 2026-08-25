from flask import Flask, app
from flask_jwt_extended import JWTManager
from flask_cors import CORS

from backend.config import Config
from backend.database import db
from backend.routes.produtos import produtos_bp
from backend.models.categoria import Categoria
from backend.routes.categorias import categorias_bp
from backend.routes.auth import auth_bp
from backend.models.perfil import Perfil
from backend.models.usuario import Usuario
from backend.routes.clientes import clientes_bp
from backend.models.cliente import Cliente
from backend.models.estoque_movimentacao import EstoqueMovimentacao
from backend.routes.estoque import estoque_bp
from backend.models.venda import Venda
from backend.models.venda_item import VendaItem
from backend.routes.vendas import vendas_bp
from backend.routes.dashboard import dashboard_bp
from backend.models.tenant import Tenant
from backend.tenant import fechar_sessao_tenant 

def create_app():

    app = Flask(__name__)

    app.config.from_object(Config)

    CORS(
        app,
        resources={
            r"/api/*": {
                "origins": [
                    "http://localhost:5173",
                    "http://127.0.0.1:5173"
                ],
                "methods": [
                    "GET",
                    "POST",
                    "PUT",
                    "DELETE",
                    "OPTIONS"
                ],
                "allow_headers": [
                    "Content-Type",
                    "Authorization"
                ]
            }
        }
    )
    
    db.init_app(app)

    app.register_blueprint(produtos_bp)
    app.register_blueprint(categorias_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(clientes_bp)
    app.register_blueprint(estoque_bp)
    app.register_blueprint(vendas_bp)
    app.register_blueprint(dashboard_bp)
    
    app.config["JWT_SECRET_KEY"] = app.config["JWT_SECRET_KEY"]
    JWTManager(app)
    
    @app.route("/")
    def home():
        return {
            "message": "Sistema de Gestão Comercial",
            "status": "online"
        }

    @app.route("/teste-db")
    def teste_db():

        try:

            with db.engine.connect() as connection:

                connection.execute(
                    db.text("SELECT 1")
                )

            return {
                "database": "MariaDB",
                "status": "connected"
            }

        except Exception as e:

            return {
                "database": "MariaDB",
                "status": "error",
                "message": str(e)
            }, 500

    app.teardown_appcontext(
        fechar_sessao_tenant
    )
    
    return app


app = create_app()


if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5001,
        debug=True
    )