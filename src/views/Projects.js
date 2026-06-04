// src/views/Projects.js

import Auth from "../modules/auth.js";
import Navbar from "../components/Navbar.js";

const API_URL = "http://localhost:3000";

const Projects = {

    async render() {
        const container = document.createElement("div");
        container.className = "min-h-screen bg-gray-100";

        container.appendChild(Navbar.render());

        const content = document.createElement("div");
        content.className = "max-w-5xl mx-auto px-6 py-10";
        content.id = "projects-content";

        container.appendChild(content);

        await this._loadProjects(content);

        return container;
    },

    // ─── FETCH ────────────────────────────────────────────────
    async _fetchProjects() {
        const user = Auth.getUser();

        // Traemos TODOS los proyectos
        const res = await fetch(`${API_URL}/projects`);
        const all = await res.json();

        // Manager ve todos, collaborator filtra en el código
        if (Auth.isManager()) {
            return all;
        } else {
            return all.filter(p => String(p.assignedTo) === String(user.id));
        }
    },

    // ─── LOAD & RENDER LISTA ──────────────────────────────────
    async _loadProjects(content) {
        const projects = await this._fetchProjects();

        content.innerHTML = `
      <!-- Header -->
      <div class="flex items-center justify-between mb-8">
        <div>
          <h2 class="text-2xl font-bold text-gray-800">Projects</h2>
          <p class="text-gray-500 text-sm mt-1">
            ${Auth.isManager() ? "All projects" : "Your assigned projects"}
          </p>
        </div>
        ${Auth.isManager() ? `
        <button id="btn-new"
          class="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors">
          ➕ New Project
        </button>` : ""}
      </div>

      <!-- Lista de proyectos -->
      <div id="projects-list">
        ${projects.length === 0
                ? `<div class="text-center text-gray-400 py-20">No projects found.</div>`
                : projects.map(p => this._projectCard(p)).join("")
            }
      </div>
    `;

        // Botón nuevo proyecto (solo manager)
        if (Auth.isManager()) {
            content.querySelector("#btn-new")
                .addEventListener("click", () => this._showForm(content));
        }

        // Botones de cada card
        this._bindCardEvents(content, projects);
    },

    // ─── CARD ─────────────────────────────────────────────────
    _projectCard(project) {
        const statusColor = {
            "In Progress": "bg-yellow-100 text-yellow-700",
            "Completed": "bg-green-100 text-green-700",
            "Pending": "bg-gray-100 text-gray-600",
        }[project.status] || "bg-gray-100 text-gray-600";

        const managerActions = Auth.isManager() ? `
      <button data-id="${project.id}" data-action="edit"
        class="text-sm text-blue-600 hover:underline font-medium">Edit</button>
      <button data-id="${project.id}" data-action="delete"
        class="text-sm text-red-500 hover:underline font-medium">Delete</button>
    ` : "";

        const collaboratorAction = Auth.isCollaborator() ? `
      <select data-id="${project.id}" data-action="status"
        class="text-sm border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-400">
        <option ${project.status === "Pending" ? "selected" : ""}>Pending</option>
        <option ${project.status === "In Progress" ? "selected" : ""}>In Progress</option>
        <option ${project.status === "Completed" ? "selected" : ""}>Completed</option>
      </select>
    ` : "";

        return `
      <div class="bg-white rounded-2xl shadow p-6 mb-4">
        <div class="flex items-start justify-between gap-4">
          <div class="flex-1">
            <div class="flex items-center gap-3 mb-1">
              <h3 class="text-lg font-semibold text-gray-800">${project.name}</h3>
              <span class="text-xs px-2 py-1 rounded-full font-medium ${statusColor}">
                ${project.status}
              </span>
            </div>
            <p class="text-gray-500 text-sm mb-2">${project.description}</p>
            <p class="text-xs text-gray-400">Created: ${project.createdAt}</p>
          </div>
          <div class="flex items-center gap-3 shrink-0">
            ${collaboratorAction}
            ${managerActions}
          </div>
        </div>
      </div>
    `;
    },

    // ─── EVENTOS DE CARDS ─────────────────────────────────────
    _bindCardEvents(content, projects) {
        // Manager: edit y delete
        content.querySelectorAll("[data-action='edit']").forEach(btn => {
            btn.addEventListener("click", () => {
                const project = projects.find(p => p.id === btn.dataset.id);
                this._showForm(content, project);
            });
        });

        content.querySelectorAll("[data-action='delete']").forEach(btn => {
            btn.addEventListener("click", async () => {
                if (!confirm("Are you sure you want to delete this project?")) return;
                await this._deleteProject(btn.dataset.id);
                await this._loadProjects(content);
            });
        });

        // Collaborator: cambiar status
        content.querySelectorAll("[data-action='status']").forEach(select => {
            select.addEventListener("change", async (e) => {
                await this._updateStatus(select.dataset.id, e.target.value);
            });
        });
    },

    // ─── FORMULARIO CREAR / EDITAR ────────────────────────────
    _showForm(content, project = null) {
        const isEdit = project !== null;

        content.innerHTML = `
      <div class="max-w-lg mx-auto bg-white rounded-2xl shadow p-8">
        
        <h2 class="text-xl font-bold text-gray-800 mb-6">
          ${isEdit ? "Edit Project" : "New Project"}
        </h2>

        <!-- Error -->
        <div id="form-error" class="hidden bg-red-100 text-red-600 text-sm px-4 py-3 rounded-lg mb-4"></div>

        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input id="f-name" type="text" value="${isEdit ? project.name : ""}"
              placeholder="Project name"
              class="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea id="f-desc" rows="3"
              placeholder="Project description"
              class="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >${isEdit ? project.description : ""}</textarea>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select id="f-status"
              class="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option ${project?.status === "Pending" ? "selected" : ""}>Pending</option>
              <option ${project?.status === "In Progress" ? "selected" : ""}>In Progress</option>
              <option ${project?.status === "Completed" ? "selected" : ""}>Completed</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Assigned To (user ID)</label>
            <input id="f-assigned" type="text" value="${isEdit ? project.assignedTo : ""}"
              placeholder="e.g. 2"
              class="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
          </div>
        </div>

        <!-- Botones -->
        <div class="flex gap-3 mt-6">
          <button id="btn-save"
            class="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm">
            ${isEdit ? "Save Changes" : "Create Project"}
          </button>
          <button id="btn-cancel"
            class="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-lg transition-colors text-sm">
            Cancel
          </button>
        </div>

      </div>
    `;

        // Cancel
        content.querySelector("#btn-cancel")
            .addEventListener("click", () => this._loadProjects(content));

        // Save
        content.querySelector("#btn-save")
            .addEventListener("click", async () => {
                const name = content.querySelector("#f-name").value.trim();
                const description = content.querySelector("#f-desc").value.trim();
                const status = content.querySelector("#f-status").value;
                const assignedTo = content.querySelector("#f-assigned").value.trim();
                const errorDiv = content.querySelector("#form-error");

                if (!name || !description || !assignedTo) {
                    errorDiv.textContent = "Please fill in all fields.";
                    errorDiv.classList.remove("hidden");
                    return;
                }

                errorDiv.classList.add("hidden");

                const data = {
                    name,
                    description,
                    status,
                    assignedTo,
                    createdAt: isEdit ? project.createdAt : new Date().toISOString().split("T")[0]
                };

                if (isEdit) {
                    await this._updateProject(project.id, data);
                } else {
                    await this._createProject(data);
                }

                await this._loadProjects(content);
            });
    },

    // ─── API CALLS ────────────────────────────────────────────
    async _createProject(data) {
        await fetch(`${API_URL}/projects`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
    },

    async _updateProject(id, data) {
        await fetch(`${API_URL}/projects/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
    },

    async _updateStatus(id, status) {
        await fetch(`${API_URL}/projects/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status })
        });
    },

    async _deleteProject(id) {
        await fetch(`${API_URL}/projects/${id}`, {
            method: "DELETE"
        });
    }

};

export default Projects;