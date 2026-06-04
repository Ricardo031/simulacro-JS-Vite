// src/modules/auth.js

export const API_URL = "http://localhost:3000";

const Auth = {
    _currentUser: null,
    _listeners: [],

    // Inicializa leyendo localStorage
    init() {
        const stored = localStorage.getItem("currentUser");
        this._currentUser = stored ? JSON.parse(stored) : null;
    },

    getUser() {
        return this._currentUser;
    },

    isAuthenticated() {
        return this._currentUser !== null;
    },

    isManager() {
        return this._currentUser?.role === "manager";
    },

    isCollaborator() {
        return this._currentUser?.role === "collaborator";
    },

    // Login: fetch a json-server + guarda sesión
    async login(email, password) {
        // Solo filtramos por email en la URL
        const res = await fetch(`${API_URL}/users?email=${email}`);
        const users = await res.json();

        if (users.length === 0) {
            throw new Error("Credenciales incorrectas");
        }

        // Verificamos el password manualmente
        const user = users[0];
        if (user.password !== password) {
            throw new Error("Credenciales incorrectas");
        }

        localStorage.setItem("currentUser", JSON.stringify(user));
        this._currentUser = user;
        this._notify();
        return user;
    },

    logout() {
        localStorage.removeItem("currentUser");
        this._currentUser = null;
        this._notify();
    },

    // Suscribirse a cambios
    onChange(callback) {
        this._listeners.push(callback);
    },

    _notify() {
        this._listeners.forEach(cb => cb(this._currentUser));
    }

};

export default Auth;