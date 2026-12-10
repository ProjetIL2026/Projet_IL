import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

//layout
import MainLayout from '../layouts/MainLayout.vue'
import AdminLayout from '../layouts/AdminLayout.vue'

//views front
import HomeView from '../views/front/HomeView.vue'
import LoginView from '../views/front/LoginView.vue'
import RegisterView from '../views/front/RegisterView.vue'
import SalonView from '../views/front/SalonView.vue'
import MesSalonsView from '../views/front/account/MesSalonsView.vue'
import ProfilView from '../views/front/account/ProfilView.vue'
import SitemapView from '../views/front/SitemapView.vue'
import LegalView from '../views/front/LegalView.vue'


//views back
import AdminUsersView from '../views/back/AdminUsersView.vue'
import AdminUserEditView from '../views/back/AdminUserEditView.vue'
import AdminRoomsView from '../views/back/AdminRoomsView.vue'

const routes = [
  {
    path: '/',
    redirect: '/accueil'
  },
  { 
    path: '/',
    component: MainLayout,
    children: [
      {
        path: 'accueil',
        name: 'home',
        component: HomeView,
        meta: { title: 'Accueil' }
      },
      {
        path: 'connexion',
        name: 'login',
        component: LoginView,
        meta: { title: 'Connexion' }
      },
      {
        path: 'inscription',
        name: 'register',
        component: RegisterView,
        meta: { title: 'Inscription' }
      },
      {
        path: 'salon/:code',
        name: 'room',
        component: SalonView,
        meta: { title: 'Salon' }
      },
      {
        path: 'profil',
        name: 'profile',
        component: ProfilView,
        meta: { title: 'Mon profil', compteRequis: true }
      },
      {
        path: 'plan-du-site',
        name: 'sitemap',
        component: SitemapView,
        meta: { title: 'Plan du site' }
      },
      {
        path: 'mentions-legales',
        name: 'legal',
        component: LegalView,
        meta: { title: 'Mentions légales' }
      }
    ]
  },
  {
    path: '/compte',
    component: MainLayout,
    meta: { compteRequis: true },
    children: [
      {
        path: 'mes-salons',
        name: 'my-rooms',
        component: MesSalonsView,
        meta: { title: 'Mes salons' }
      }
    ]
  },
  {
    path: '/admin',
    component: AdminLayout,
    meta: { adminRequis: true },
    children: [
      {
        path: '',
        redirect: '/admin/utilisateurs'
      },
      {
        path: 'utilisateurs',
        name: 'admin-users',
        component: AdminUsersView,
        meta: { title: 'Utilisateurs' }
      },
      {
        path: 'utilisateurs/:id',
        name: 'admin-user-edit',
        component: AdminUserEditView,
        meta: { title: 'Modifier un utilisateur' }
      },
      {
        path: 'salons',
        name: 'admin-rooms',
        component: AdminRoomsView,
        meta: { title: 'Salons' }
      }
    ]
  }
]


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: routes,
})

router.beforeEach((to, from) => {
  document.title = to.meta?.title + " - Watch4Ever " ?? 'Watch4Ever'

  // pages réservées : /compte aux comptes enregistrés, /admin aux administrateurs
  const auth = useAuthStore()
  if (to.matched.some((r) => r.meta.authRequis) && !auth.estConnecte) {
    return { path: '/connexion', query: { redirect: to.fullPath } }
  }
  if (to.matched.some((r) => r.meta.compteRequis) && (!auth.estConnecte || auth.estInvite)) {
    return { path: '/connexion', query: { redirect: to.fullPath } }
  }
  if (to.matched.some((r) => r.meta.adminRequis) && !auth.estAdmin) {
    return { path: '/accueil' }
  }
})

export default router
