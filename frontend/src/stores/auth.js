import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { api, CLE_TOKEN } from '@/services/api'

const CLE_UTILISATEUR = 'utilisateur'

// Utilisateur connecté (compte ou invité), gardé dans le localStorage
// pour rester connecté après un rechargement de la page.
export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem(CLE_TOKEN))
  const utilisateur = ref(JSON.parse(localStorage.getItem(CLE_UTILISATEUR) || 'null'))

  const estConnecte = computed(() => Boolean(token.value))
  const estInvite = computed(() => Boolean(utilisateur.value?.est_invite))
  const estAdmin = computed(() => Boolean(utilisateur.value?.est_admin))

  function enregistrer(donnees) {
    token.value = donnees.token
    utilisateur.value = donnees.user
    localStorage.setItem(CLE_TOKEN, donnees.token)
    localStorage.setItem(CLE_UTILISATEUR, JSON.stringify(donnees.user))
  }

  async function connexion(email, motDePasse) {
    enregistrer(await api('POST', '/users/login', { email, motDePasse }))
  }

  async function connexionInvite(pseudo) {
    enregistrer(await api('POST', '/users/guest', { pseudo }))
  }

  // après une modification du profil (le token, lui, garde l'ancien pseudo)
  function modifierUtilisateur(champs) {
    utilisateur.value = { ...utilisateur.value, ...champs }
    localStorage.setItem(CLE_UTILISATEUR, JSON.stringify(utilisateur.value))
  }

  function deconnexion() {
    token.value = null
    utilisateur.value = null
    localStorage.removeItem(CLE_TOKEN)
    localStorage.removeItem(CLE_UTILISATEUR)
  }

  return { token, utilisateur, estConnecte, estInvite, estAdmin, connexion, connexionInvite, modifierUtilisateur, deconnexion }
})
