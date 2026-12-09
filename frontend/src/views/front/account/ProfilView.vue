<template>
  <div class="container py-5" style="max-width: 640px;">
    <div class="d-flex align-items-center gap-3 mb-4">
      <div
        class="bg-primary text-white fw-bold rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
        style="width: 56px; height: 56px; font-size: 1.4rem;"
      >
        {{ initiale }}
      </div>
      <div>
        <div class="d-flex align-items-center gap-2">
          <h1 class="fw-bold text-white fs-4 mb-0">{{ auth.utilisateur?.pseudo }}</h1>
          <span v-if="auth.estInvite" class="badge bg-secondary">Invité</span>
          <span v-else-if="auth.estAdmin" class="badge bg-danger">Admin</span>
          <span v-else class="badge bg-primary">Membre</span>
        </div>
        <p class="text-muted small mb-0 mt-1">
          {{ auth.estInvite ? 'Session invité temporaire' : auth.utilisateur?.email }}
        </p>
      </div>
    </div>

    <div v-if="succes" class="alert alert-success py-2 px-3 small mb-3">{{ succes }}</div>
    <div v-if="erreur" class="alert alert-danger py-2 px-3 small mb-3">{{ erreur }}</div>

    <!-- Modifier le pseudo -->
    <div class="card p-4 mb-4">
      <h2 class="fw-bold text-white fs-6 mb-3">Modifier mon pseudo</h2>
      <form @submit.prevent="changerPseudo" class="d-flex gap-2">
        <input v-model.trim="nouveauPseudo" type="text" class="form-control" placeholder="Nouveau pseudo" minlength="2" maxlength="20" required>
        <button type="submit" class="btn btn-primary fw-semibold px-4" :disabled="chargement || !nouveauPseudo">
          {{ chargement ? '...' : 'Enregistrer' }}
        </button>
      </form>
    </div>

    <!-- Actions / Navigation -->
    <div class="card p-4">
      <h2 class="fw-bold text-white fs-6 mb-3">Mon compte</h2>

      <div v-if="!auth.estInvite" class="d-flex flex-wrap gap-2 mb-3">
        <router-link to="/compte/mes-salons" class="btn btn-secondary-custom btn-sm d-flex align-items-center gap-2 px-3 py-2">
          <i class="bi bi-collection-play"></i> Mes salons
        </router-link>
        <router-link to="/compte/parametres" class="btn btn-secondary-custom btn-sm d-flex align-items-center gap-2 px-3 py-2">
          <i class="bi bi-gear"></i> Paramètres
        </router-link>
      </div>

      <div v-else class="mb-3">
        <p class="text-muted small mb-2">
          Vous utilisez une session invité temporaire. Créez un compte pour sauvegarder vos salons.
        </p>
        <div class="d-flex gap-2">
          <router-link to="/inscription" class="btn btn-primary btn-sm px-3 py-2 fw-semibold">
            Créer un compte
          </router-link>
          <router-link to="/connexion" class="btn btn-secondary-custom btn-sm px-3 py-2">
            Se connecter
          </router-link>
        </div>
      </div>

      <hr class="border-secondary border-opacity-25 my-3">

      <button type="button" class="btn btn-outline-danger btn-sm d-flex align-items-center gap-2" @click="seDeconnecter">
        <i class="bi bi-box-arrow-right"></i> Se déconnecter
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { api } from '@/services/api'

const router = useRouter()
const auth = useAuthStore()

const nouveauPseudo = ref(auth.utilisateur?.pseudo || '')
const chargement = ref(false)
const succes = ref('')
const erreur = ref('')

const initiale = computed(() => (auth.utilisateur?.pseudo || '?').charAt(0).toUpperCase())

const changerPseudo = async () => {
  if (!nouveauPseudo.value || chargement.value) return
  succes.value = ''
  erreur.value = ''
  chargement.value = true

  try {
    if (auth.estInvite) {
      const res = await api('PUT', '/users/guest/pseudo', { pseudo: nouveauPseudo.value })
      auth.modifierUtilisateur({ pseudo: res.pseudo || nouveauPseudo.value })
    } else {
      await api('PUT', '/users/profile', { pseudo: nouveauPseudo.value })
      auth.modifierUtilisateur({ pseudo: nouveauPseudo.value })
    }
    succes.value = 'Pseudo mis à jour.'
  } catch (e) {
    erreur.value = e.message || 'Impossible de mettre à jour le pseudo.'
  } finally {
    chargement.value = false
  }
}

const seDeconnecter = () => {
  auth.deconnexion()
  router.push('/accueil')
}
</script>
