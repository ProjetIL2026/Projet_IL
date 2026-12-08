<template>
  <div class="container py-5">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-6">

        <div class="text-center mb-4">
          <h1 class="fw-bold mb-1">Paramètres du profil</h1>
          <p class="text-body-secondary mb-0">
            Modifiez vos informations personnelles et votre mot de passe.
          </p>
        </div>

        <!-- pseudo et email -->
        <div class="card rounded-4 shadow-sm mb-4">
          <div class="card-body p-4">
            <div class="d-flex align-items-center gap-3 mb-4">
              <div class="bg-primary text-white fw-bold rounded-circle d-flex align-items-center justify-content-center" style="width: 40px; height: 40px; font-size: 0.8rem;">{{ (profil.pseudo || '?').charAt(0).toUpperCase() }}</div>
              <div>
                <h5 class="card-title fw-bold mb-0">{{ profil.pseudo }}</h5>
                <small class="text-body-secondary">{{ profil.email }}</small>
              </div>
            </div>

            <div v-if="alerte.message" :class="`alert alert-${alerte.type} py-2 small rounded-3`">
              {{ alerte.message }}
            </div>

            <form @submit.prevent="sauvegarderInfos">
              <div class="mb-3">
                <label for="pseudo" class="form-label fw-medium">Pseudo</label>
                <input id="pseudo" v-model.trim="nouveauPseudo" type="text" class="form-control" placeholder="Votre pseudo" required />
              </div>

              <div class="mb-4">
                <label for="email" class="form-label fw-medium">Adresse e-mail</label>
                <input id="email" :value="profil.email" type="email" class="form-control" disabled title="L'adresse e-mail ne peut pas être modifiée" />
              </div>

              <div class="d-flex justify-content-end">
                <button type="submit" class="btn btn-primary rounded-pill px-4">
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- Changer mdp -->
        <div class="card rounded-4 shadow-sm">
          <div class="card-body p-4">
            <h5 class="card-title fw-bold mb-3">Changer le mot de passe</h5>

            <div v-if="alerteMdp.message" :class="`alert alert-${alerteMdp.type} py-2 small rounded-3`">
              {{ alerteMdp.message }}
            </div>

            <form @submit.prevent="changerMotDePasse">
              <div class="mb-3">
                <label for="mdpActuel" class="form-label fw-medium">Mot de passe actuel</label>
                <input id="mdpActuel" v-model="mdp.actuel" type="password" class="form-control" required />
              </div>

              <div class="mb-3">
                <label for="nouveauMdp" class="form-label fw-medium">Nouveau mot de passe</label>
                <input id="nouveauMdp" v-model="mdp.nouveau" type="password" class="form-control" minlength="6" required />
              </div>

              <div class="mb-4">
                <label for="confirmationMdp" class="form-label fw-medium">Confirmer le nouveau mot de passe</label>
                <input id="confirmationMdp" v-model="mdp.confirmation" type="password" class="form-control" minlength="6" required />
              </div>

              <div class="d-flex justify-content-end">
                <button type="submit" class="btn btn-outline-primary rounded-pill px-4">
                  Mettre à jour le mot de passe
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { api } from '@/services/api';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();

const profil = ref({ pseudo: '', email: '' });
const nouveauPseudo = ref('');
const alerte = ref({ type: '', message: '' });
const mdp = ref({ actuel: '', nouveau: '', confirmation: '' });
const alerteMdp = ref({ type: '', message: '' });

onMounted(async () => {
  try {
    profil.value = await api('GET', '/users/profile');
    nouveauPseudo.value = profil.value.pseudo;
  } catch (e) {
    alerte.value = { type: 'danger', message: e.message };
  }
});

const sauvegarderInfos = async () => {
  try {
    await api('PUT', '/users/profile', { pseudo: nouveauPseudo.value });
    profil.value.pseudo = nouveauPseudo.value;
    auth.modifierUtilisateur({ pseudo: nouveauPseudo.value });
    alerte.value = { type: 'success', message: 'Pseudo mis à jour.' };
  } catch (e) {
    alerte.value = { type: 'danger', message: e.message };
  }
};

const changerMotDePasse = async () => {
  if (mdp.value.nouveau !== mdp.value.confirmation) {
    alerteMdp.value = { type: 'danger', message: 'Les deux nouveaux mots de passe ne sont pas identiques.' };
    return;
  }
  try {
    // le backend ne vérifie pas l'ancien mot de passe : on le vérifie en se reconnectant avec
    await api('POST', '/users/login', { email: profil.value.email, motDePasse: mdp.value.actuel })
      .catch(() => { throw new Error('Mot de passe actuel incorrect.'); });
    await api('PUT', '/users/profile', { motDePasse: mdp.value.nouveau });
    mdp.value = { actuel: '', nouveau: '', confirmation: '' };
    alerteMdp.value = { type: 'success', message: 'Mot de passe mis à jour.' };
  } catch (e) {
    alerteMdp.value = { type: 'danger', message: e.message };
  }
};
</script>