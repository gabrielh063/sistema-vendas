import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Produtos from "../pages/Produtos";
import Clientes from "../pages/Clientes";
import Vendas from "../pages/Vendas";
import Estoque from "../pages/Estoque";
import Layout from "../components/Layout";
import Categorias from "../pages/Categorias";
import Cadastro from "../pages/Cadastro";

function ProtectedRoute({ children }) {

    const token = localStorage.getItem(
        "access_token"
    );

    if (!token) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    return children;
}


export default function AppRoutes() {

    return (
        <BrowserRouter>

            <Routes>

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/cadastro"
                    element={<Cadastro />}
                />

                <Route
                    element={
                        <ProtectedRoute>
                            <Layout />
                        </ProtectedRoute>
                    }
                >

                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />

                    <Route
                        path="/produtos"
                        element={<Produtos />}
                    />

                    <Route
                        path="/clientes"
                        element={<Clientes />}
                    />

                    <Route
                        path="/vendas"
                        element={<Vendas />}
                    />

                    <Route
                        path="/estoque"
                        element={<Estoque />}
                    />
                    
                    <Route
                        path="/categorias"
                        element={<Categorias />}
                    />

                </Route>

                <Route
                    path="/"
                    element={
                        <Navigate
                            to="/dashboard"
                            replace
                        />
                    }
                />
                
                <Route
                    path="*"
                    element={
                        <Navigate
                            to="/dashboard"
                            replace
                        />
                    }
                />

            </Routes>

        </BrowserRouter>
    );
}