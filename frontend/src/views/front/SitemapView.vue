<template>
  <div class="container my-auto py-5" style="max-width: 780px;">
    
    <!-- En-tête -->
    <div class="mb-4">
      <h1 class="fw-bold text-white fs-3 mb-2">Plan du site</h1>
      <p class="text-muted small mb-0">
        Retrouvez l'ensemble des pages et fonctionnalités accessibles sur Watch4Ever.
      </p>
    </div>

    <div class="row g-4">
      <!-- Navigation -->
      <div class="col-12 col-md-4">
        <div class="card p-4 h-100">
          <div class="d-flex align-items-center gap-2 mb-3">
            <i class="bi bi-compass text-primary fs-5"></i>
            <h2 class="fw-bold text-white fs-6 mb-0">Navigation</h2>
          </div>
          <ul class="list-unstyled d-flex flex-column gap-2 mb-0 small">
            <li>
              <router-link to="/accueil" class="footer-link d-flex align-items-center gap-2">
                <i class="bi bi-chevron-right" style="font-size: 0.7rem;"></i> Accueil
              </router-link>
            </li>
            <li>
              <router-link to="/salon/X9A2B" class="footer-link d-flex align-items-center gap-2">
                <i class="bi bi-chevron-right" style="font-size: 0.7rem;"></i> Exemple de salon
              </router-link>
            </li>
          </ul>
        </div>
      </div>

      <!-- Compte -->
      <div class="col-12 col-md-4">
        <div class="card p-4 h-100">
          <div class="d-flex align-items-center gap-2 mb-3">
            <i class="bi bi-person-circle text-primary fs-5"></i>
            <h2 class="fw-bold text-white fs-6 mb-0">Espace membre</h2>
          </div>
          <ul class="list-unstyled d-flex flex-column gap-2 mb-0 small">
            <li>
              <router-link to="/connexion" class="footer-link d-flex align-items-center gap-2">
                <i class="bi bi-chevron-right" style="font-size: 0.7rem;"></i> Connexion
              </router-link>
            </li>
            <li>
              <router-link to="/inscription" class="footer-link d-flex align-items-center gap-2">
                <i class="bi bi-chevron-right" style="font-size: 0.7rem;"></i> Inscription
              </router-link>
            </li>
            <li>
              <router-link to="/profil" class="footer-link d-flex align-items-center gap-2">
                <i class="bi bi-chevron-right" style="font-size: 0.7rem;"></i> Mon profil
              </router-link>
            </li>
            <li>
              <router-link to="/compte/mes-salons" class="footer-link d-flex align-items-center gap-2">
                <i class="bi bi-chevron-right" style="font-size: 0.7rem;"></i> Mes salons
              </router-link>
            </li>
            <li>
              <router-link to="/compte/parametres" class="footer-link d-flex align-items-center gap-2">
                <i class="bi bi-chevron-right" style="font-size: 0.7rem;"></i> Paramètres
              </router-link>
            </li>
          </ul>
        </div>
      </div>

      <!-- Infos -->
      <div class="col-12 col-md-4">
        <div class="card p-4 h-100">
          <div class="d-flex align-items-center gap-2 mb-3">
            <i class="bi bi-info-circle text-primary fs-5"></i>
            <h2 class="fw-bold text-white fs-6 mb-0">Informations</h2>
          </div>
          <ul class="list-unstyled d-flex flex-column gap-2 mb-0 small">
            <li>
              <router-link to="/plan-du-site" class="footer-link d-flex align-items-center gap-2">
                <i class="bi bi-chevron-right" style="font-size: 0.7rem;"></i> Plan du site
              </router-link>
            </li>
            <li>
              <router-link to="/mentions-legales" class="footer-link d-flex align-items-center gap-2">
                <i class="bi bi-chevron-right" style="font-size: 0.7rem;"></i> Mentions légales
              </router-link>
            </li>
            <li>
              <a href="https://github.com/ProjetIL2026/Projet_IL" target="_blank" rel="noopener" class="footer-link d-flex align-items-center gap-2">
                <i class="bi bi-box-arrow-up-right" style="font-size: 0.7rem;"></i> Dépôt GitHub
              </a>
            </li>
          </ul>
        </div>
      </div>

    </div>

  </div>
</template>

<script setup>
</script>