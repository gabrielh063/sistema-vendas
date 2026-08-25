import { Outlet, NavLink } from "react-router-dom";
import { logout } from "../services/authService";

export default function Layout() {
    function handleLogout() {
        logout();
    }

    const linkClass = ({ isActive }) =>
        `d-block text-decoration-none rounded p-3 mb-2 ${
            isActive
                ? "bg-primary text-white"
                : "text-white"
        }`;

    return (
        <div className="d-flex min-vh-100 bg-light">

            {/* Sidebar */}
            <aside
                className="bg-dark text-white d-flex flex-column"
                style={{ width: "240px" }}
            >

                {/* Logo / título */}
                <div className="p-4 border-bottom border-secondary">
                    <h4 className="mb-0">
                        Sistema de Gestão
                    </h4>

                    <small className="text-secondary">
                        Painel administrativo
                    </small>
                </div>

                {/* Menu */}
                <nav className="p-3 flex-grow-1">

                    <NavLink
                        to="/dashboard"
                        className={linkClass}
                    >
                        Dashboard
                    </NavLink>

                    <NavLink
                        to="/categorias"
                        className={linkClass}
                    >
                        Categorias
                    </NavLink>

                    <NavLink
                        to="/produtos"
                        className={linkClass}
                    >
                        Produtos
                    </NavLink>

                    <NavLink
                        to="/clientes"
                        className={linkClass}
                    >
                        Clientes
                    </NavLink>

                    <NavLink
                        to="/vendas"
                        className={linkClass}
                    >
                        Vendas
                    </NavLink>

                    <NavLink
                        to="/estoque"
                        className={linkClass}
                    >
                        Estoque
                    </NavLink>

                </nav>

                {/* Logout */}
                <div className="p-3 border-top border-secondary">
                    <button
                        type="button"
                        className="btn btn-outline-light w-100"
                        onClick={handleLogout}
                    >
                        Sair
                    </button>
                </div>

            </aside>

            {/* Área principal */}
            <div className="flex-grow-1">

                {/* Header */}
                <header className="bg-white border-bottom p-3">
                    <div className="d-flex justify-content-between align-items-center">

                        <h5 className="mb-0">
                            Gestão
                        </h5>

                        <span className="text-muted">
                            Sistema de Gestão
                        </span>

                    </div>
                </header>

                {/* Conteúdo da página */}
                <main>
                    <Outlet />
                </main>

            </div>

        </div>
    );
}