<template>
  <div>
    <!-- En-tête & Recherche -->
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
      <div>
        <h1 class="fw-bold text-white fs-4 mb-1">Utilisateurs</h1>
        <p class="text-muted small mb-0">Gérez les comptes, les rôles et les accès à la plateforme.</p>
      </div>
      <div style="min-width: 260px;">
        <input v-model="searchQuery" type="text" class="form-control form-control-sm py-2 px-3" placeholder="Rechercher un pseudo ou e-mail...">
      </div>
    </div>

    <!-- Tableau Utilisateurs -->
    <div class="clean-card overflow-hidden">
      <div class="table-responsive">
        <table class="table table-dark table-hover align-middle mb-0 admin-table">
          <thead>
            <tr>
              <th class="ps-4">Utilisateur</th>
              <th>E-mail</th>
              <th>Rôle</th>
              <th class="text-end pe-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in filteredUsers" :key="user.id">
              <td class="ps-4">
                <div class="d-flex align-items-center gap-2">
                  <div class="member-avatar" style="width: 32px; height: 32px; font-size: 0.78rem;">{{ user.username.charAt(0).toUpperCase() }}</div>
                  <span class="text-white fw-semibold small">{{ user.username }}</span>
                </div>
              </td>
              <td class="text-muted small">{{ user.email }}</td>
              <td>
                <span class="badge" :class="user.role === 'admin' ? 'bg-primary text-white' : 'bg-dark border border-secondary border-opacity-50 text-light'">{{ user.role === 'admin' ? 'Administrateur' : 'Utilisateur' }}</span>
              </td>
              <td class="text-end pe-4">
                <div class="d-inline-flex gap-2">
                  <button @click="toggleRole(user)" type="button" class="btn btn-secondary-custom btn-sm" :title="user.role === 'admin' ? 'Rétrograder en utilisateur' : 'Promouvoir administrateur'"><i class="bi bi-shield"></i></button>
                  <router-link :to="`/admin/utilisateurs/${user.id}`" class="btn btn-secondary-custom btn-sm" title="Modifier l'utilisateur"><i class="bi bi-pencil"></i></router-link>
                  <button @click="deleteUser(user.id)" type="button" class="btn btn-secondary-custom btn-sm text-danger" title="Supprimer le compte"><i class="bi bi-trash"></i></button>
                  
                </div>
              </td>
            </tr>
            <tr v-if="filteredUsers.length === 0">
              <td colspan="4" class="text-center text-muted py-4 small">Aucun utilisateur trouvé pour « {{ searchQuery }} ».</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { api } from '@/services/api'

const searchQuery = ref('')
const users = ref([])

const loadUsers = async () => {
  try {
    const data = await api('GET', '/admin/users')
    users.value = data.map(u => ({ id: u.utilisateur_id, username: u.pseudo, email: u.email, role: u.est_admin ? 'admin' : 'user' }))
  } catch (e) { alert(e.message) }
}

onMounted(loadUsers)

const filteredUsers = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return users.value
  return users.value.filter(u => u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
})

const toggleRole = async (user) => {
  try {
    await api('PUT', `/admin/users/${user.id}`, { est_admin: user.role === 'admin' ? 0 : 1 })
    user.role = user.role === 'admin' ? 'user' : 'admin'
  } catch (e) { alert(e.message) }
}

const deleteUser = async (id) => {
  if (!confirm('Supprimer ce compte ?')) return
  try {
    await api('DELETE', `/admin/users/${id}`)
    users.value = users.value.filter(u => u.id !== id)
  } catch (e) { alert(e.message) }
}
</script>