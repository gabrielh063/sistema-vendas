import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { logout } from "../services/authService";

export default function Layout() {
    const navigate = useNavigate();

    function handleLogout() {
        logout();
    }

    return (
        <div className="d-flex min-vh-100 bg-light">

            {/* Sidebar */}
            <aside
                className="bg-dark text-white d-flex flex-column"
                style={{ width: "240px" }}
            >

                <div className="p-4 border-bottom border-secondary">
                    <h4 className="mb-0">
                        Sistema de Gestão
                    </h4>

                    <small className="text-secondary">
                        Painel administrativo
                    </small>
                </div>

                <nav className="p-3 flex-grow-1">

                    <NavLink
                        to="/dashboard"
                        className={({ isActive }) =>
                            `d-block text-decoration-none rounded p-3 mb-2 ${
                                isActive
                                    ? "bg-primary text-white"
                                    : "text-white"
                            }`
                        }
                    >
                        Dashboard
                    </NavLink>

                    <NavLink
                        to="/produtos"
                        className={({ isActive }) =>
                            `d-block text-decoration-none rounded p-3 mb-2 ${
                                isActive
                                    ? "bg-primary text-white"
                                    : "text-white"
                            }`
                        }
                    >
                        Produtos
                    </NavLink>

                    <NavLink
                        to="/clientes"
                        className={({ isActive }) =>
                            `d-block text-decoration-none rounded p-3 mb-2 ${
                                isActive
                                    ? "bg-primary text-white"
                                    : "text-white"
                            }`
                        }
                    >
                        Clientes
                    </NavLink>

                    <NavLink
                        to="/vendas"
                        className={({ isActive }) =>
                            `d-block text-decoration-none rounded p-3 mb-2 ${
                                isActive
                                    ? "bg-primary text-white"
                                    : "text-white"
                            }`
                        }
                    >
                        Vendas
                    </NavLink>

                    <NavLink
                        to="/estoque"
                        className={({ isActive }) =>
                            `d-block text-decoration-none rounded p-3 mb-2 ${
                                isActive
                                    ? "bg-primary text-white"
                                    : "text-white"
                            }`
                        }
                    >
                        Estoque
                    </NavLink>

                </nav>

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

                <main>
                    <Outlet />
                </main>

            </div>

        </div>
    );
}