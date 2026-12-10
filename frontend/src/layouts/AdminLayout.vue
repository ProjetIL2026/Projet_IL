<template>
  <div class="d-flex min-vh-100 bg-body">
    
    <!-- navbar side admin -->
    <aside 
      id="adminSidebar" tabindex="-1" class="offcanvas-lg offcanvas-start admin-sidebar d-flex flex-column p-3 border-end border-secondary border-opacity-25">
      <!-- Brand + Bouton fermer (mobile uniquement) -->
      <div class="d-flex align-items-center justify-content-between mb-4 px-2 pt-1">
        <router-link to="/admin" class="d-flex align-items-center gap-2 text-decoration-none">
          <div class="brand-badge text-white" style="width: 30px; height: 30px;">
            <i class="bi bi-shield-lock-fill small"></i>
          </div>
          <span class="fw-bold fs-6 text-white">
            Watch4Ever <span class="badge bg-primary ms-1" style="font-size: 0.65rem;">Admin</span>
          </span>
        </router-link>

        <button type="button" class="btn btn-secondary-custom btn-sm d-lg-none px-2" data-bs-dismiss="offcanvas" data-bs-target="#adminSidebar" aria-label="Fermer le menu">
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <!-- navbar elements -->
      <nav class="nav flex-column gap-1 flex-grow-1">
        <router-link to="/admin/utilisateurs" active-class="active" class="admin-nav-link" @click="closeMobileSidebar">
          <i class="bi bi-people"></i> Utilisateurs
        </router-link>
        <router-link to="/admin/salons" active-class="active" class="admin-nav-link" @click="closeMobileSidebar">
          <i class="bi bi-collection-play"></i> Salons actifs
        </router-link>
      </nav>

      <!-- retour au front -->
      <div class="pt-3 border-top border-secondary border-opacity-25">
        <router-link to="/" class="btn btn-secondary-custom btn-sm w-100 d-flex align-items-center justify-content-center gap-2 py-2">
          <i class="bi bi-arrow-left"></i>
          <span>Retour au site</span>
        </router-link>
      </div>
    </aside>

    <div class="flex-grow-1 d-flex flex-column min-w-0">
      <!-- Topbar Admin -->
      <header class="app-navbar sticky-top px-3 px-md-4 d-flex align-items-center justify-content-between" style="height: 64px;">
        <div class="d-flex align-items-center gap-3">
          <!-- Bouton ouvrir menu mobile -->
          <button type="button" class="btn btn-secondary-custom btn-sm d-lg-none px-2 py-1" data-bs-toggle="offcanvas" data-bs-target="#adminSidebar" aria-controls="adminSidebar" aria-label="Ouvrir le menu">
            <i class="bi bi-list fs-5"></i>
          </button>
          <span class="text-muted small fw-medium">Espace admin</span>
        </div>

        <div class="d-flex align-items-center gap-2">
          <span class="text-white small fw-semibold d-none d-sm-inline">{{ auth.utilisateur?.pseudo || 'Admin' }}</span>
          <div class="bg-primary text-white fw-bold rounded-circle d-flex align-items-center justify-content-center" style="width: 28px; height: 28px; font-size: 0.75rem;">
            {{ initiale }}
          </div>
        </div>
      </header>

      <main class="flex-grow-1 p-3 p-md-4">
        <router-view />
      </main>
    </div>

  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Offcanvas } from 'bootstrap'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const initiale = computed(() => (auth.utilisateur?.pseudo || 'A').charAt(0).toUpperCase())

// Ferme la navbar sur mobile quand element navbar cliqué
const closeMobileSidebar = () => {
  const sidebarEl = document.getElementById('adminSidebar')
  if (sidebarEl) {
    const instance = Offcanvas.getInstance(sidebarEl)
    instance?.hide()
  }
}
</script>