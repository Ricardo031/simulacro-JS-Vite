// src/views/NotFound.js

import Router from "../modules/router.js";

const NotFound = {
    render() {
        const container = document.createElement("div");
        container.className = "min-h-screen bg-gray-100 flex items-center justify-center";

        container.innerHTML = `
      <div class="text-center">
        <h1 class="text-9xl font-bold text-blue-600">404</h1>
        <h2 class="text-2xl font-semibold text-gray-800 mt-4">Page not found</h2>
        <p class="text-gray-500 mt-2">The page you're looking for doesn't exist.</p>
        <button id="btn-home"
          class="mt-8 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors">
          Go Home
        </button>
      </div>
    `;

        container.querySelector("#btn-home").addEventListener("click", () => {
            Router.navigate("/dashboard");
        });

        return container;
    }
};

export default NotFound;