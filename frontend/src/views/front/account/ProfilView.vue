<template>
  <div class="container py-5" style="max-width: 640px;">
    <div class="d-flex align-items-center gap-3 mb-4">
      <div class="bg-primary text-white fw-bold rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style="width: 56px; height: 56px; font-size: 1.4rem;">
        {{ initiale }}
      </div>
      <div>
        <div class="d-flex align-items-center gap-2">
          <h1 class="fw-bold text-white fs-4 mb-0">{{ auth.utilisateur?.pseudo }}</h1>
          <span v-if="auth.estAdmin" class="badge bg-danger">Admin</span>
          <span v-else class="badge bg-primary">Membre</span>
        </div>
        <p class="text-muted small mb-0 mt-1">{{ auth.utilisateur?.email }}</p>
      </div>
    </div>

    <!-- Informations personnelles -->
    <div class="card p-4 mb-4">
      <h2 class="fw-bold text-white fs-6 mb-3">Informations personnelles</h2>

      <div v-if="succes" class="alert alert-success py-2 px-3 small mb-3">{{ succes }}</div>
      <div v-if="erreur" class="alert alert-danger py-2 px-3 small mb-3">{{ erreur }}</div>

      <form @submit.prevent="changerPseudo">
        <div class="mb-3">
          <label for="profilPseudo" class="form-label text-white small fw-semibold">Pseudo</label>
          <input id="profilPseudo" v-model.trim="nouveauPseudo" type="text" class="form-control" placeholder="Nouveau pseudo" minlength="2" maxlength="20" required>
        </div>

        <div class="mb-3">
          <label for="profilEmail" class="form-label text-white small fw-semibold">Adresse e-mail</label>
          <input id="profilEmail" :value="auth.utilisateur?.email" type="email" class="form-control" disabled title="L'adresse e-mail ne peut pas être modifiée">
        </div>

        <div class="d-flex justify-content-end">
          <button type="submit" class="btn btn-primary btn-sm fw-semibold px-4 py-2" :disabled="chargement || !nouveauPseudo">
            {{ chargement ? '...' : 'Enregistrer' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Changer le mot de passe -->
    <div class="card p-4 mb-4">
      <h2 class="fw-bold text-white fs-6 mb-3">Changer le mot de passe</h2>

      <div v-if="succesMdp" class="alert alert-success py-2 px-3 small mb-3">{{ succesMdp }}</div>
      <div v-if="erreurMdp" class="alert alert-danger py-2 px-3 small mb-3">{{ erreurMdp }}</div>

      <form @submit.prevent="changerMotDePasse">
        <div class="mb-3">
          <label for="mdpActuel" class="form-label text-white small fw-semibold">Mot de passe actuel</label>
          <input id="mdpActuel" v-model="mdp.actuel" type="password" class="form-control" required>
        </div>

        <div class="mb-3">
          <label for="nouveauMdp" class="form-label text-white small fw-semibold">Nouveau mot de passe</label>
          <input id="nouveauMdp" v-model="mdp.nouveau" type="password" class="form-control" minlength="6" required>
        </div>

        <div class="mb-3">
          <label for="confirmationMdp" class="form-label text-white small fw-semibold">Confirmer le nouveau mot de passe</label>
          <input id="confirmationMdp" v-model="mdp.confirmation" type="password" class="form-control" minlength="6" required>
        </div>

        <div class="d-flex justify-content-end">
          <button type="submit" class="btn btn-primary btn-sm fw-semibold px-4 py-2" :disabled="chargementMdp">
            {{ chargementMdp ? '...' : 'Mettre à jour le mot de passe' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Actions / Navigation -->
    <div class="card p-4">
      <h2 class="fw-bold text-white fs-6 mb-3">Mon compte</h2>

      <div class="d-flex flex-wrap gap-2 mb-3">
        <router-link to="/compte/mes-salons" class="btn btn-secondary-custom btn-sm d-flex align-items-center gap-2 px-3 py-2">
          <i class="bi bi-collection-play"></i> Mes salons
        </router-link>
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

const mdp = ref({ actuel: '', nouveau: '', confirmation: '' })
const chargementMdp = ref(false)
const succesMdp = ref('')
const erreurMdp = ref('')

const initiale = computed(() => (auth.utilisateur?.pseudo || '?').charAt(0).toUpperCase())

const changerPseudo = async () => {
  if (!nouveauPseudo.value || chargement.value) return
  succes.value = ''
  erreur.value = ''
  chargement.value = true

  try {
    await api('PUT', '/users/profile', { pseudo: nouveauPseudo.value })
    auth.modifierUtilisateur({ pseudo: nouveauPseudo.value })
    succes.value = 'Pseudo mis à jour.'
  } catch (e) {
    erreur.value = e.message || 'Impossible de mettre à jour le pseudo.'
  } finally {
    chargement.value = false
  }
}

const changerMotDePasse = async () => {
  succesMdp.value = ''
  erreurMdp.value = ''

  if (mdp.value.nouveau !== mdp.value.confirmation) {
    erreurMdp.value = 'Les deux nouveaux mots de passe ne sont pas identiques.'
    return
  }

  chargementMdp.value = true
  try {
    await api('POST', '/users/login', { email: auth.utilisateur?.email, motDePasse: mdp.value.actuel })
      .catch(() => { throw new Error('Mot de passe actuel incorrect.') })
    await api('PUT', '/users/profile', { motDePasse: mdp.value.nouveau })
    mdp.value = { actuel: '', nouveau: '', confirmation: '' }
    succesMdp.value = 'Mot de passe mis à jour.'
  } catch (e) {
    erreurMdp.value = e.message || 'Impossible de mettre à jour le mot de passe.'
  } finally {
    chargementMdp.value = false
  }
}

const seDeconnecter = () => {
  auth.deconnexion()
  router.push('/accueil')
}
</script>
