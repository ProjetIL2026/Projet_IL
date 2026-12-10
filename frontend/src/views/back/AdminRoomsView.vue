<template>
  <div>
    <!-- En-tête -->
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
      <div>
        <h1 class="fw-bold text-white fs-4 mb-1">Salons</h1>
        <p class="text-muted small mb-0">Supervisez et modérez les salons de la plateforme.</p>
      </div>
      <span class="badge bg-dark border border-secondary border-opacity-50 text-light px-3 py-2">{{ rooms.length }} salon(s)</span>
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
              <th>Capacité</th>
              <th>Sauvegardé</th>
              <th class="text-end pe-4">Modération</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="room in rooms" :key="room.id">
              <td class="ps-4 font-monospace text-white small">#{{ room.code }}</td>
              <td class="text-white fw-semibold small">{{ room.name }}</td>
              <td class="text-muted small">{{ room.host }}</td>
              <td><span class="badge bg-dark border border-secondary border-opacity-50 text-light">{{ room.capacity }}</span></td>
              <td><span class="badge" :class="room.saved ? 'bg-primary text-white' : 'bg-dark border border-secondary border-opacity-50 text-light'">{{ room.saved ? 'Oui' : 'Non' }}</span></td>
              <td class="text-end pe-4">
                <div class="d-inline-flex gap-2">
                  <router-link :to="`/salon/${room.code}`" class="btn btn-secondary-custom btn-sm px-3">Accéder</router-link>
                  <button @click="delRoom(room)" type="button" class="btn btn-secondary-custom btn-sm text-danger px-3">Supprimer</button>
                </div>
              </td>
            </tr>
            <tr v-if="rooms.length === 0">
              <td colspan="6" class="text-center text-muted py-4 small">Aucun salon pour le moment.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '@/services/api'

const rooms = ref([])

const loadRooms = async () => {
  try {
    const [salons, users] = await Promise.all([api('GET', '/admin/salons'), api('GET', '/admin/users')])
    const pseudos = Object.fromEntries(users.map(u => [u.utilisateur_id, u.pseudo]))
    rooms.value = salons.map(s => ({ id: s.salon_id, code: s.code_unique, name: s.nom, host: pseudos[s.host_id] || 'Inconnu', capacity: s.capacite_max, saved: !!s.est_sauvegarde }))
  } catch (e) { alert(e.message) }
}

onMounted(loadRooms)

const delRoom = async (room) => {
  if (!confirm(`Supprimer le salon « ${room.name} » ?`)) return
  try {
    await api('DELETE', `/admin/salons/${room.id}`)
    rooms.value = rooms.value.filter(r => r.id !== room.id)
  } catch (e) { alert(e.message) }
}
</script>