// src/modules/router.js

import Auth from "./auth.js";
import Login from "../views/login.js";
import Dashboard from "../views/Dashboard.js";
import Projects from "../views/Projects.js";
import NotFound from "../views/NotFound.js";

const routes = {
    "/": { view: Login, protected: false },
    "/dashboard": { view: Dashboard, protected: true, role: null },
    "/projects": { view: Projects, protected: true, role: null },
};

const Router = {

    init() {
        // Botones atrás/adelante del browser
        window.addEventListener("popstate", () => this.resolve());

        // Intercepta clicks en <a data-link>
        document.addEventListener("click", (e) => {
            const link = e.target.closest("[data-link]");
            if (link) {
                e.preventDefault();
                this.navigate(link.getAttribute("href"));
            }
        });

        // Reacciona a cambios de sesión (login/logout)
        Auth.onChange(() => this.resolve());

        this.resolve();
    },

    navigate(path) {
        window.history.pushState({}, "", path);
        this.resolve();
    },

    async resolve() {
        const path = window.location.pathname;
        const route = routes[path] || null;

        // 404
        if (!route) {
            this.render(NotFound);
            return;
        }

        // Sin sesión → redirige al login
        if (route.protected && !Auth.isAuthenticated()) {
            this.navigate("/");
            return;
        }

        // Ya logueado intenta ir al login → redirige al dashboard
        if (path === "/" && Auth.isAuthenticated()) {
            this.navigate("/dashboard");
            return;
        }

        await this.render(route.view);
    },

    async render(view) {
        const app = document.getElementById("app");
        app.innerHTML = "";
        const el = await view.render();
        app.appendChild(el);
    },

};

export default Router;