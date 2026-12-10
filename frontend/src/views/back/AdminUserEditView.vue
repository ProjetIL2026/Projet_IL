<template>
  <div>
    <div class="d-flex align-items-center justify-content-between gap-3 mb-4">
      <div>
        <h1 class="fw-bold text-white fs-4 mb-1">Modifier l'utilisateur</h1>
        <p class="text-muted small mb-0">Mettez à jour les informations, le mot de passe ou le rôle.</p>
      </div>
      <router-link to="/admin/utilisateurs" class="btn btn-secondary-custom btn-sm d-flex align-items-center gap-2 px-3 py-2">
        <i class="bi bi-arrow-left"></i> Retour
      </router-link>
    </div>

    <div v-if="chargementInit" class="text-muted small">Chargement...</div>
    <div v-else-if="erreurInit" class="alert alert-danger py-2 px-3 small">{{ erreurInit }}</div>

    <div v-else class="clean-card p-4" style="max-width: 560px;">
      <div v-if="succes" class="alert alert-success py-2 px-3 small mb-3">{{ succes }}</div>
      <div v-if="erreur" class="alert alert-danger py-2 px-3 small mb-3">{{ erreur }}</div>

      <form @submit.prevent="enregistrer">
        <div class="mb-3">
          <label for="adminUserPseudo" class="form-label text-white small fw-semibold">Pseudo</label>
          <input id="adminUserPseudo" v-model.trim="form.pseudo" type="text" class="form-control" minlength="2" maxlength="20" required>
        </div>

        <div class="mb-3">
          <label for="adminUserEmail" class="form-label text-white small fw-semibold">Adresse e-mail</label>
          <input id="adminUserEmail" v-model.trim="form.email" type="email" class="form-control" placeholder="Aucune (compte invité)">
        </div>

        <div class="mb-3">
          <label for="adminUserMdp" class="form-label text-white small fw-semibold">Nouveau mot de passe</label>
          <input id="adminUserMdp" v-model="form.motDePasse" type="password" class="form-control" placeholder="Laisser vide pour ne pas modifier" minlength="6">
        </div>

        <div class="form-check form-switch mb-4">
          <input id="adminUserRole" v-model="form.est_admin" class="form-check-input" type="checkbox">
          <label class="form-check-label text-white small" for="adminUserRole">
            Administrateur
          </label>
        </div>

        <div class="d-flex justify-content-end gap-2">
          <router-link to="/admin/utilisateurs" class="btn btn-secondary-custom btn-sm px-3 py-2">
            Annuler
          </router-link>
          <button type="submit" class="btn btn-primary btn-sm fw-semibold px-4 py-2" :disabled="chargement">
            {{ chargement ? 'Enregistrement...' : 'Enregistrer' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '@/services/api'

const route = useRoute()
const userId = Number(route.params.id)

const chargementInit = ref(true)
const erreurInit = ref('')
const chargement = ref(false)
const succes = ref('')
const erreur = ref('')

const form = ref({
  pseudo: '',
  email: '',
  motDePasse: '',
  est_admin: false
})

onMounted(async () => {
  try {
    const users = await api('GET', '/admin/users')
    const user = users.find((u) => u.utilisateur_id === userId)
    if (!user) {
      erreurInit.value = 'Utilisateur introuvable.'
      return
    }
    form.value.pseudo = user.pseudo || ''
    form.value.email = user.email || ''
    form.value.est_admin = Boolean(user.est_admin)
  } catch (e) {
    erreurInit.value = e.message || 'Impossible de charger l’utilisateur.'
  } finally {
    chargementInit.value = false
  }
})

const enregistrer = async () => {
  succes.value = ''
  erreur.value = ''
  chargement.value = true

  try {
    const payload = {
      pseudo: form.value.pseudo,
      est_admin: form.value.est_admin
    }
    if (form.value.email) payload.email = form.value.email
    if (form.value.motDePasse) payload.motDePasse = form.value.motDePasse

    await api('PUT', `/admin/users/${userId}`, payload)
    form.value.motDePasse = ''
    succes.value = 'Utilisateur mis à jour avec succès.'
  } catch (e) {
    erreur.value = e.message || 'Impossible de mettre à jour l’utilisateur.'
  } finally {
    chargement.value = false
  }
}
</script>
