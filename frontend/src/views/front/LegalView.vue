<template>
  <div class="container my-auto py-5" style="max-width: 780px;">
    
    <!-- En-tête -->
    <div class="mb-4">
      <h1 class="fw-bold text-white fs-3 mb-2">Mentions légales</h1>
      <p class="text-muted small mb-0">
        Informations réglementaires relatives à l'édition et l'utilisation de la plateforme Watch4Ever.
      </p>
    </div>

    <div class="card p-4 p-md-5 d-flex flex-column gap-4">
      
      <!-- 1. Éditeur du site -->
      <section class="pb-4 border-bottom border-secondary border-opacity-25">
        <h2 class="fw-bold text-white fs-6 mb-2">1. Édition du site</h2>
        <p class="text-muted small mb-2">
          Le site <strong class="text-white">Watch4Ever</strong> est une application web développée dans le cadre d'un projet universitaire en Ingénierie logicielle (L3 Informatique — CERI, Avignon Université).
        </p>
        <ul class="list-unstyled text-muted small mb-0 d-flex flex-column gap-1">
          <li><strong class="text-white">Responsable de publication :</strong> Équipe ProjetIL2026</li>
          <li><strong class="text-white">Contact :</strong> lucas.fautrero@alumni.univ-avignon.fr</li>
          <li><strong class="text-white">Code source :</strong> <a href="https://github.com/ProjetIL2026/Projet_IL" target="_blank" class="footer-link text-decoration-underline">github.com/ProjetIL2026/Projet_IL</a></li>
        </ul>
      </section>

      <!-- 2. Hébergement -->
      <section class="pb-4 border-bottom border-secondary border-opacity-25">
        <h2 class="fw-bold text-white fs-6 mb-2">2. Hébergement</h2>
        <p class="text-muted small mb-0">
          Les services backend et l'interface web sont hébergés sur une infrastructure cloud dédiée au déploiement d'applications web (Render / hébergeur universitaire).
        </p>
      </section>

      <!-- 3. Services tiers & API YouTube -->
      <section class="pb-4 border-bottom border-secondary border-opacity-25">
        <h2 class="fw-bold text-white fs-6 mb-2">3. Contenus vidéo et services tiers</h2>
        <p class="text-muted small mb-0">
          Watch4Ever n'héberge aucun fichier vidéo sur ses propres serveurs. La lecture synchronisée repose sur les lecteurs intégrés officiels (<strong class="text-white">YouTube IFrame Player API</strong>). En utilisant le lecteur vidéo, l'utilisateur accepte également les conditions d'utilisation de YouTube ainsi que les règles de confidentialité de Google.
        </p>
      </section>

      <!-- 4. Données personnelles -->
      <section class="pb-4 border-bottom border-secondary border-opacity-25">
        <h2 class="fw-bold text-white fs-6 mb-2">4. Protection des données personnelles (RGPD)</h2>
        <p class="text-muted small mb-0">
          Les informations collectées lors de la création d'un compte (pseudonyme, adresse e-mail, mot de passe chiffré) sont utilisées uniquement pour l'authentification et la gestion des salons. Aucune donnée n'est cédée ou revendue à des tiers. Conformément au RGPD, vous pouvez demander la modification ou la suppression de votre compte à tout moment.
        </p>
      </section>

      <!-- 5. Propriété intellectuelle -->
      <section>
        <h2 class="fw-bold text-white fs-6 mb-2">5. Propriété intellectuelle</h2>
        <p class="text-muted small mb-0">
          L'architecture logicielle, le code source et l'identité graphique de Watch4Ever sont protégés au titre du droit d'auteur. Les marques et logos des plateformes tierces citées restent la propriété exclusive de leurs détenteurs respectifs.
        </p>
      </section>

    </div>

  </div>
</template>

<script setup>
</script>