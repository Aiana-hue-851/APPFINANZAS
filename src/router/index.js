import { createRouter, createWebHistory } from 'vue-router';
import { getAuth, onAuthStateChanged } from 'firebase/auth';

// Importa tus componentes
import Login from '../views/Login.vue'; // O donde tengas tu Login
import DashboardAdult from '../views/DashboardAdult.vue';
import DashboardMinor from '../views/DashboardMinor.vue';
import DashboardCompany from '../views/DashboardCompany.vue'; // <--- IMPORTANTE

const routes = [
  {
    path: '/',
    name: 'Login',
    component: Login
  },
  {
    path: '/dashboard',
    name: 'DashboardAdult',
    component: DashboardAdult,
    meta: { requiresAuth: true }
  },
  {
    path: '/dashboard-minor',
    name: 'DashboardMinor',
    component: DashboardMinor,
    meta: { requiresAuth: true }
  },
  // --- NUEVA RUTA EMPRESA ---
  {
    path: '/company-dashboard',
    name: 'DashboardCompany',
    component: DashboardCompany,
    meta: { requiresAuth: true }
  },
  // ---------------------------
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Guardia de Navegación (Protección básica)
const getCurrentUser = () => {
  return new Promise((resolve, reject) => {
    const removeListener = onAuthStateChanged(
      getAuth(),
      (user) => {
        removeListener();
        resolve(user);
      },
      reject
    );
  });
};

router.beforeEach(async (to, from, next) => {
  if (to.matched.some((record) => record.meta.requiresAuth)) {
    if (await getCurrentUser()) {
      next();
    } else {
      next('/');
    }
  } else {
    next();
  }
});

export default router;