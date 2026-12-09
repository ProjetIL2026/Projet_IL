<template>
  <div v-if="modelValue" class="modal fade show d-block" tabindex="-1" style="background-color: rgba(0, 0, 0, 0.75); backdrop-filter: blur(4px);" @click.self="fermer">
    <div class="modal-dialog modal-dialog-centered" style="max-width: 420px;">
      <div class="modal-content clean-card border-secondary border-opacity-25 p-2">
        
        <div class="modal-header border-0 pb-1">
          <h5 class="modal-title fw-bold text-white fs-5">{{ titre }}</h5>
          <button v-if="fermable" type="button" class="btn-close btn-close-white shadow-none" aria-label="Fermer" @click="fermer"></button>
        </div>

        <form @submit.prevent="validerPseudo">
          <div class="modal-body pt-2">
            <p class="text-muted small mb-3">
              Choisissez un pseudonyme temporaire pour participer au salon et discuter dans le chat.
            </p>

            <div v-if="erreur" class="alert alert-danger py-2 px-3 small mb-3">
              {{ erreur }}
            </div>

            <label for="guestPseudoModalInput" class="form-label text-white fw-semibold small mb-2">
              Votre pseudo
            </label>
            <div class="input-group">
              <input id="guestPseudoModalInput" ref="inputRef" v-model.trim="pseudo" type="text" class="form-control" placeholder="Ex: Alex" minlength="2" maxlength="20" required>
              <button type="button" class="btn btn-secondary-custom" title="Générer un autre pseudo" :disabled="chargementPseudo" @click="genererPseudoAleatoire">
                <i class="bi bi-arrow-clockwise"></i>
              </button>
            </div>
          </div>

          <div class="modal-footer border-0 pt-1 d-flex justify-content-between align-items-center">
            <router-link to="/connexion" class="text-muted small text-decoration-none hover-white">
              J'ai déjà un compte
            </router-link>

            <div class="d-flex gap-2">
              <button v-if="fermable" type="button" class="btn btn-secondary-custom btn-sm px-3" @click="fermer">
                Annuler
              </button>
              <button type="submit" class="btn btn-primary btn-sm fw-semibold px-4 py-2" :disabled="chargement || !pseudo">
                {{ chargement ? 'Connexion...' : 'Continuer' }}
              </button>
            </div>
          </div>
        </form>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import { useAuthStore } from '@/stores/auth'

const props = defineProps({
  modelValue: { type: Boolean, required: true },
  titre: { type: String, default: 'Rejoindre en tant qu’invité' },
  fermable: { type: Boolean, default: true }
})

const emit = defineEmits(['update:modelValue', 'success'])

const auth = useAuthStore()
const pseudo = ref('')
const erreur = ref('')
const chargement = ref(false)
const chargementPseudo = ref(false)
const inputRef = ref(null)

const genererPseudoSecours = () => {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let suffix = ''
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)]
  }
  return `Invite_${suffix}`
}

const genererPseudoAleatoire = async () => {
  chargementPseudo.value = true
  try {
    const reponse = await fetch('https://randomuser.me/api/')
    if (!reponse.ok) throw new Error()
    const donnees = await reponse.json()
    const username = donnees?.results?.[0]?.login?.username
    pseudo.value = username ? username.slice(0, 20) : genererPseudoSecours()
  } catch {
    pseudo.value = genererPseudoSecours()
  } finally {
    chargementPseudo.value = false
  }
}

// Pré-remplir avec un pseudo aléatoire et focus à l'ouverture
watch(() => props.modelValue, async (ouvert) => {
  if (ouvert) {
    erreur.value = ''
    genererPseudoAleatoire()
    await nextTick()
    inputRef.value?.focus()
  }
})

const fermer = () => {
  if (!props.fermable || chargement.value) return
  emit('update:modelValue', false)
}

const validerPseudo = async () => {
  if (!pseudo.value || chargement.value) return
  erreur.value = ''
  chargement.value = true

  try {
    await auth.connexionInvite(pseudo.value)
    emit('update:modelValue', false)
    emit('success')
  } catch (e) {
    erreur.value = e.message || 'Impossible de créer la session invité.'
  } finally {
    chargement.value = false
  }
}
</script>