<template>
  <div class="container my-auto py-5" style="max-width: 640px;">
    
    <!-- En-tête -->
    <div class="text-center mb-4">
      <h1 class="fw-bold text-white fs-3 mb-2">Créer un compte</h1>
      <p class="text-muted small mb-0">Rejoignez Watch4Ever et créez vos propres salons.</p>
    </div>

    <div class="card p-4 p-md-5">
      <form @submit.prevent="registerForm">
        
        <!-- Nom d'utilisateur -->
        <div class="mb-3">
          <label for="usernameInput" class="form-label text-white fw-semibold small mb-2">
            Nom d'utilisateur
          </label>
          <input id="usernameInput" v-model="username" type="text" class="form-control" placeholder="YxaSpy" autocomplete="username" required>
        </div>

        <!-- Adresse e-mail -->
        <div class="mb-3">
          <label for="emailInput" class="form-label text-white fw-semibold small mb-2">
            Adresse e-mail
          </label>
          <input id="emailInput" v-model="email" type="email" class="form-control" placeholder="nom@exemple.fr" autocomplete="email" required>
        </div>

        <!-- Mot de passe -->
        <div class="mb-3">
          <label for="passwordInput" class="form-label text-white fw-semibold small mb-2">
            Mot de passe
          </label>
          <input id="passwordInput" v-model="password" type="password" class="form-control" placeholder="Votre mot de passe" autocomplete="new-password" required>
        </div>

        <!-- Confirmation du mot de passe -->
        <div class="mb-4">
          <label for="confirmPasswordInput" class="form-label text-white fw-semibold small mb-2">
            Confirmer le mot de passe
          </label>
          <input id="confirmPasswordInput" v-model="confirmPassword" type="password" class="form-control" placeholder="Répétez votre mot de passe" autocomplete="new-password" required>
        </div>

        <div v-if="erreur" class="alert alert-danger py-2 small rounded-3">{{ erreur }}</div>

        <button type="submit" class="btn btn-primary fw-semibold w-100 py-2 d-flex align-items-center justify-content-center gap-2" :disabled="enCours">
          <span v-if="enCours" class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
          <span>S'inscrire</span>
        </button>

      </form>

      <!-- Lien vers la connexion -->
      <div class="text-center mt-4 pt-3 border-top border-secondary border-opacity-25">
        <span class="text-muted small">Déjà un compte ? </span>
        <router-link to="/connexion" class="text-white fw-semibold text-decoration-none small">
          Se connecter
        </router-link>
      </div>

    </div>

  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '@/services/api'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const username = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const erreur = ref('')
const enCours = ref(false)

// création du compte, puis connexion directe (l'inscription ne renvoie pas de token)
const registerForm = async () => {
  erreur.value = ''
  if (password.value !== confirmPassword.value) {
    erreur.value = 'Les deux mots de passe ne sont pas identiques.'
    return
  }
  enCours.value = true
  try {
    const corps = { pseudo: username.value.trim(), email: email.value.trim(), motDePasse: password.value }
    await api('POST', '/users/register', corps)
    await auth.connexion(corps.email, corps.motDePasse)
    router.push('/compte/mes-salons')
  } catch (e) {
    erreur.value = e.message
  } finally {
    enCours.value = false
  }
}
</script>