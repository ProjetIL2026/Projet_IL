<template>
  <div>
    <!-- En-tête -->
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
      <div>
        <h1 class="fw-bold text-white fs-4 mb-1">Salons actifs</h1>
        <p class="text-muted small mb-0">Supervisez et modérez les salons actuellement ouverts.</p>
      </div>
      <span class="badge bg-dark border border-secondary border-opacity-50 text-light px-3 py-2">
        {{ rooms.length }} salon(s) actif(s)
      </span>
    </div>

    <!-- Liste des salons -->
    <div class="clean-card overflow-hidden">
      <div class="table-responsive">
        <table class="table table-dark table-hover align-middle mb-0 admin-table">
          <thead>
            <tr>
              <th class="ps-4">Code</th>
              <th>Salon</th>
              <th>Hôte</th>
              <th>Vidéo en cours</th>
              <th>Spectateurs</th>
              <th class="text-end pe-4">Modération</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="room in rooms" :key="room.code">
              <td class="ps-4 font-monospace text-white small">#{{ room.code }}</td>
              <td class="text-white fw-semibold small">{{ room.name }}</td>
              <td class="text-muted small">{{ room.host }}</td>
              <td class="text-muted small text-truncate" style="max-width: 240px;">
                <i class="bi bi-youtube text-danger me-1"></i> {{ room.currentVideo }}
              </td>
              <td>
                <span class="badge bg-dark border border-secondary border-opacity-50 text-light">
                  {{ room.membersCount }}
                </span>
              </td>
              <td class="text-end pe-4">
                <div class="d-inline-flex gap-2">
                  <router-link :to="`/salon/${room.code}`" class="btn btn-secondary-custom btn-sm px-3">
                    Accéder
                  </router-link>
                  <button @click="delRoom(room.code)" type="button" class="btn btn-secondary-custom btn-sm text-danger px-3">
                    Supprimer
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="rooms.length === 0">
              <td colspan="6" class="text-center text-muted py-4 small">
                Aucun salon actif pour le moment.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const rooms = ref([
  { code: 'X9A2B', name: 'Salon Gaming', host: 'Eléis', currentVideo: 'Découverte du gameplay GTA6 - Épisode 1', membersCount: 4 },
  { code: 'K4L9P', name: 'Soirée Ciné', host: 'Yassine', currentVideo: 'Compilation Bandes-Annonces 2026', membersCount: 9 },
  { code: 'M7T2R', name: 'LOFI', host: 'Lucas', currentVideo: 'lofi hip hop radio - beats to relax/study to', membersCount: 3 }
])

const delRoom = (code) => {
  rooms.value = rooms.value.filter(r => r.code !== code)
}
</script>