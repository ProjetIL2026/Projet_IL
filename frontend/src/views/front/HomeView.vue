<template>
  <div class="container my-auto py-5" style="max-width: 640px;">
    
    <div class="text-center mb-5">
      <h1 class="fw-bold text-white fs-3 mb-2">Avec Watch4Ever, regardez des vidéos ensemble.</h1>
      <p class="text-muted small">Synchronisation vidéo instantanée avec vos amis.</p>
    </div>

    <div v-if="erreur" class="alert alert-danger py-2 px-3 small mb-4">
      {{ erreur }}
    </div>

    <div class="card p-4">
      
      <!-- 1. Créer un salon -->
      <div class="mb-4 pb-4 border-bottom border-secondary border-opacity-25">
        <label class="form-label text-white fw-semibold small mb-1">Nouveau salon</label>
        <p class="text-muted small mb-3">Créez un salon privé et partagez le lien généré.</p>
        <button 
          type="button" 
          class="btn btn-primary fw-semibold w-100 py-2" 
          :disabled="chargementCreation"
          @click="lancerCreationSalon"
        >
          {{ chargementCreation ? 'Création en cours...' : 'Créer un salon' }}
        </button>
      </div>

      <!-- 2. Rejoindre un salon -->
      <div>
        <label for="roomCodeInput" class="form-label text-white fw-semibold small mb-3">Rejoindre un salon</label>
        
        <form @submit.prevent="lancerRejoindreSalon" class="d-flex gap-2">
          <input 
            id="roomCodeInput"
            v-model.trim="codeSalon" 
            type="text" 
            class="form-control form-control-lg fs-6 text-uppercase" 
            placeholder="Ex: X9A2B" 
            maxlength="10" 
            required
          >
          <button 
            type="submit" 
            class="btn btn-secondary text-white fw-semibold px-4"
            :disabled="chargementRejoindre"
          >
            {{ chargementRejoindre ? '...' : 'Rejoindre' }}
          </button>
        </form>
      </div>

    </div>

    <!-- Pop-up choix du pseudo invité -->
    <GuestPseudoModal 
      v-model="modalePseudoOuverte" 
      :titre="titreModale"
      @success="executerActionEnAttente"
    />

  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/services/api'
import { useAuthStore } from '@/stores/auth'
import GuestPseudoModal from '@/components/GuestPseudoModal.vue'

const router = useRouter()
const auth = useAuthStore()

const codeSalon = ref('')
const erreur = ref('')
const chargementCreation = ref(false)
const chargementRejoindre = ref(false)

// Gestion de la pop-up invité
const modalePseudoOuverte = ref(false)
const titreModale = ref('')
const actionEnAttente = ref(null) // 'creer' ou 'rejoindre'

const lancerCreationSalon = () => {
  if (!auth.estConnecte) {
    actionEnAttente.value = 'creer'
    titreModale.value = 'Créer un salon en tant qu’invité'
    modalePseudoOuverte.value = true
    return
  }
  creerSalonRapide()
}

const lancerRejoindreSalon = () => {
  if (!codeSalon.value) return
  if (!auth.estConnecte) {
    actionEnAttente.value = 'rejoindre'
    titreModale.value = 'Rejoindre un salon en tant qu’invité'
    modalePseudoOuverte.value = true
    return
  }
  rejoindreSalon()
}

const executerActionEnAttente = () => {
  if (actionEnAttente.value === 'creer') creerSalonRapide()
  if (actionEnAttente.value === 'rejoindre') rejoindreSalon()
  actionEnAttente.value = null
}

const creerSalonRapide = async () => {
  erreur.value = ''
  chargementCreation.value = true
  try {
    const { code } = await api('POST', '/salons', {
      nom: 'Salon rapide',
      estSauvegarde: false
    })
    router.push(`/salon/${code}`)
  } catch (e) {
    erreur.value = e.message
  } finally {
    chargementCreation.value = false
  }
}

const rejoindreSalon = async () => {
  const code = codeSalon.value.toUpperCase()
  if (!code) return

  erreur.value = ''
  chargementRejoindre.value = true
  try {
    await api('GET', `/salons/${code}`)
    router.push(`/salon/${code}`)
  } catch (e) {
    erreur.value = e.status === 404 ? 'Ce salon n’existe pas ou a été fermé.' : e.message
  } finally {
    chargementRejoindre.value = false
  }
}
</script>