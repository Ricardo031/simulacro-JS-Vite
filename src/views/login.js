// src/views/Login.js

import Auth from "../modules/auth.js";
import Router from "../modules/router.js";

const Login = {
    render() {
        const container = document.createElement("div");
        container.className = "min-h-screen bg-gray-100 flex items-center justify-center";

        container.innerHTML = `
      <div class="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
        
        <!-- Header -->
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold text-gray-800">Project Manager</h1>
          <p class="text-gray-500 mt-2">Sign in to your account</p>
        </div>

        <!-- Error message -->
        <div id="error-msg" class="hidden bg-red-100 text-red-600 text-sm px-4 py-3 rounded-lg mb-4">
        </div>

        <!-- Form -->
        <div class="space-y-5">
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input 
              type="email" 
              id="email"
              placeholder="manager@test.com"
              class="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              id="password"
              placeholder="••••••••"
              class="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <button
            id="login-btn"
            class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors duration-200"
          >
            Sign In
          </button>

        </div>

        <!-- Footer -->
        <p class="text-center text-xs text-gray-400 mt-6">
          Project Management System &copy; 2025
        </p>

      </div>
    `;

        // Lógica del login
        this._bindEvents(container);
        return container;
    },

    _bindEvents(container) {
        const btn = container.querySelector("#login-btn");
        const errorMsg = container.querySelector("#error-msg");

        const showError = (msg) => {
            errorMsg.textContent = msg;
            errorMsg.classList.remove("hidden");
        };

        const hideError = () => {
            errorMsg.classList.add("hidden");
        };

        const setLoading = (loading) => {
            btn.disabled = loading;
            btn.textContent = loading ? "Signing in..." : "Sign In";
            btn.className = loading
                ? "w-full bg-blue-400 text-white font-semibold py-2.5 rounded-lg cursor-not-allowed"
                : "w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors duration-200";
        };

        btn.addEventListener("click", async () => {
            const email = container.querySelector("#email").value.trim();
            const password = container.querySelector("#password").value.trim();

            // Validaciones básicas
            if (!email || !password) {
                showError("Please fill in all fields.");
                return;
            }

            hideError();
            setLoading(true);

            try {
                await Auth.login(email, password);
                Router.navigate("/dashboard");
            } catch (err) {
                showError(err.message);
            } finally {
                setLoading(false);
            }
        });

        // Submit con Enter
        container.addEventListener("keydown", (e) => {
            if (e.key === "Enter") btn.click();
        });
    }

};

export default Login;