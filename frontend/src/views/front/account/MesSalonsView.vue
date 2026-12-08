<template>
  <div class="container py-5">
    <!-- En-tête simple sans hero header -->
    <div class="text-center mb-5">
      <h1 class="fw-bold mb-3">Mes salons</h1>
      <button type="button" class="btn btn-primary fw-bold rounded-pill px-4 d-inline-flex align-items-center gap-2" @click="ouvrirModale">
        <i class="bi bi-plus-lg"></i>
        <span>Créer un salon</span>
      </button>
    </div>

    <div v-if="erreur" class="alert alert-danger py-2 small rounded-3">{{ erreur }}</div>

    <!-- Salons -->
    <div v-if="tousLesSalons.length" class="row g-4">
      <div v-for="salon in tousLesSalons" :key="salon.id" class="col-12 col-sm-6 col-lg-3">
        <div class="card h-100 rounded-4 shadow-sm">
          <div class="card-body p-4 d-flex flex-column justify-content-between">
            <div>
              <div class="small fw-bold text-uppercase font-monospace salon-code-spacing mb-1">
                {{ salon.code }}
              </div>
              <h5 class="card-title fw-bold mb-4 d-flex align-items-start justify-content-between gap-2">
                <span>{{ salon.nom }}</span>
                <span class="d-flex gap-1">
                  <button type="button" class="btn btn-sm btn-link p-0" title="Renommer" @click="renommerSalon(salon)"><i class="bi bi-pencil"></i></button>
                  <button type="button" class="btn btn-sm btn-link p-0 text-danger" title="Supprimer" @click="supprimerSalon(salon)"><i class="bi bi-trash"></i></button>
                </span>
              </h5>
            </div>

            <div>
              <!-- Code et bouton copier -->
              <div class="d-flex align-items-center justify-content-between gap-2 mb-3">
                <span class="small fw-medium">{{ salon.code }}</span>
                <button type="button" class="btn btn-outline-primary btn-sm rounded-pill px-3" @click="copierCode(salon)">
                  {{ codeCopieId === salon.id ? 'Copié !' : 'Copier le code' }}
                </button>
              </div>

              <!-- Bouton Rejoindre -->
              <button type="button" class="btn btn-primary rounded-pill w-100" @click="router.push(`/salon/${salon.code}`)">
                Rejoindre
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- si il n'y a pas de salons -->
    <div v-else-if="!chargement" class="text-center py-5">
      <p class="text-body-secondary mb-3">Vous n'avez encore créé aucun salon.</p>
      <button type="button" class="btn btn-primary rounded-pill px-4" @click="ouvrirModale">
        Créer mon premier salon
      </button>
    </div>

    <!-- Modale -->
    <div v-if="modaleOuverte" class="modal fade show d-block bg-dark bg-opacity-50" tabindex="-1" @click.self="modaleOuverte = false">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content rounded-4">
          <div class="modal-header border-0 pb-0">
            <h5 class="modal-title fw-bold">Créer un salon</h5>
            <button type="button" class="btn-close" @click="modaleOuverte = false"></button>
          </div>
          <form @submit.prevent="creerSalon">
            <div class="modal-body">
              <label class="form-label">Nom du salon</label>
              <input v-model.trim="nouveauNomSalon" type="text" class="form-control" placeholder="Ex: GAMING" required/>
            </div>
            <div class="modal-footer border-0 pt-0">
              <button type="button" class="btn btn-outline-secondary rounded-pill" @click="modaleOuverte = false">
                Annuler
              </button>
              <button type="submit" class="btn btn-primary rounded-pill px-4">
                Créer
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '@/services/api';

const router = useRouter();

const tousLesSalons = ref([]);
const chargement = ref(true);
const erreur = ref('');

// salons dont l'utilisateur connecté est l'hôte
const chargerSalons = async () => {
  try {
    const salons = await api('GET', '/salons/mes-salons');
    tousLesSalons.value = salons.map((s) => ({ id: s.salon_id, code: s.code_unique, nom: s.nom }));
  } catch (e) {
    erreur.value = e.message;
  } finally {
    chargement.value = false;
  }
};

onMounted(chargerSalons);

const codeCopieId = ref(null);
const modaleOuverte = ref(false);
const nouveauNomSalon = ref('');

const copierCode = async (salon) => {
  try {
    await navigator.clipboard.writeText(salon.code);
    codeCopieId.value = salon.id;
    setTimeout(() => {
      codeCopieId.value = null;
    }, 1800);
  } catch (err) {
    console.error('Erreur lors de la copie :', err);
  }
};

const ouvrirModale = () => {
  nouveauNomSalon.value = '';
  modaleOuverte.value = true;
};

// un salon créé depuis "Mes salons" est sauvegardé (il reste quand il est vide)
const creerSalon = async () => {
  erreur.value = '';
  try {
    const { code } = await api('POST', '/salons', { nom: nouveauNomSalon.value, estSauvegarde: true });
    modaleOuverte.value = false;
    router.push(`/salon/${code}`);
  } catch (e) {
    erreur.value = e.message;
  }
};

const renommerSalon = async (salon) => {
  const nom = window.prompt('Nouveau nom du salon :', salon.nom)?.trim();
  if (!nom || nom === salon.nom) return;
  erreur.value = '';
  try {
    await api('PUT', `/salons/${salon.code}`, { nom });
    salon.nom = nom;
  } catch (e) {
    erreur.value = e.message;
  }
};

const supprimerSalon = async (salon) => {
  if (!window.confirm(`Supprimer le salon « ${salon.nom} » et tous ses messages ?`)) return;
  erreur.value = '';
  try {
    await api('DELETE', `/salons/${salon.code}`);
    tousLesSalons.value = tousLesSalons.value.filter((s) => s.code !== salon.code);
  } catch (e) {
    erreur.value = e.message;
  }
};

</script>