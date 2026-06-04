import Auth from "../modules/auth";
import Navbar from "../components/Navbar";
import { API_URL } from "../modules/auth";
const Dashboard = {

    async render() {
        const user = Auth.getUser();
        const project = await this._fetchProjects(user);

        const container = document.createElement('div');
        container.className = "min-h-screen bg-gray-100"

        // Navbar
        container.appendChild(Navbar.render())

        //Contenido
        const content = document.createElement("div");
        content.className = "max-w-5xl mx-auto px-6 py-10"

        content.innerHTML = `
         <div class="mb-8">
        <h2 class="text-2xl font-bold text-gray-800">
          Welcome back, ${user.name} 👋
        </h2>
        <p class="text-gray-500 mt-1 capitalize">Role: ${user.role}</p>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
        ${this._renderStats(project, user)}
      </div>

      <!-- Accesos rápidos -->
      <div class="bg-white rounded-2xl shadow p-6">
        <h3 class="text-lg font-semibold text-gray-700 mb-4">Quick Actions</h3>
        <div class="flex gap-4 flex-wrap">
          <a data-link href="/projects"
            class="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors">
            📋 View Projects
          </a>
          ${Auth.isManager() ? `
          <a data-link href="/projects"
            class="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors">
            ➕ New Project
          </a>` : ""}
        </div>
      </div>
        `;

        container.appendChild(content)
        return container;
    },

    async _fetchProjects(user) {
        try {
            const url = Auth.isManager()
                ? `${API_URL}/projects`
                : `${API_URL}/projects?assignedTo=${user.id}`

            const res = await fetch(url)
            return await res.json()
        } catch {
            return [];
        }
    },

    _renderStats(projects, user) {
        if (Auth.isManager()) {
            const total = projects.length;
            const active = projects.filter(p => p.status === "In Progress").length;
            const completed = projects.filter(p => p.status === "Completed").length;
            const pending = projects.filter(p => p.status === "Pending").length;

            return `
        ${this._statCard("Total Projects", total, "bg-blue-500")}
        ${this._statCard("In Progress", active, "bg-yellow-500")}
        ${this._statCard("Completed", completed, "bg-green-500")}
        `;
        } else {
            const total = projects.length;
            const active = projects.filter(p => p.status === "In Progress").length;
            const completed = projects.filter(p => p.status === "Completed").length;

            return `
        ${this._statCard("My Projects", total, "bg-blue-500")}
        ${this._statCard("In Progress", active, "bg-yellow-500")}
        ${this._statCard("Completed", completed, "bg-green-500")}
        `;
        }
    },

    _statCard(label, value, color) {
        return `
           <div class="bg-white rounded-2xl shadow p-6 flex items-center gap-4">
        <div class="w-12 h-12 ${color} rounded-xl flex items-center justify-center text-white text-xl font-bold">
          ${value}
        </div>
        <div>
          <p class="text-gray-500 text-sm">${label}</p>
          <p class="text-gray-800 font-semibold text-lg">${value}</p>
        </div>
      </div> 
        `;
    }

};
export default Dashboard;