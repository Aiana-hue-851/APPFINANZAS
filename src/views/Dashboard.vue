<template>
  <div class="min-h-screen bg-[#F3F4F6] dark:bg-[#0B1120]">
    
    <div v-if="loading" class="fixed inset-0 z-[100] flex items-center justify-center bg-white dark:bg-[#0B1120]">
      <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
    </div>

    <div v-else>
      
      <DashboardAdult v-if="['adult', 'company', 'tutor'].includes(userData.role)" />

      <DashboardMinor v-else-if="userData.role === 'minor'" />

      <div v-else class="flex flex-col items-center justify-center h-screen text-slate-500">
        <h3 class="text-xl font-bold text-slate-800 dark:text-white mb-2">Acceso no reconocido</h3>
        <p>No hemos podido identificar tu tipo de cuenta.</p>
        <button @click="logout" class="mt-6 px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors">
            Volver al inicio
        </button>
      </div>

    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { auth, db } from '../firebase'; 
import { signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

// --- IMPORTACIÓN DE LOS DASHBOARDS ---
import DashboardAdult from './DashboardAdult.vue';
import DashboardMinor from './DashboardMinor.vue'; // <--- DESCOMENTADO

// Dejamos este comentado hasta que crees el de empresa:
// import DashboardCompany from './DashboardCompany.vue'; 

const router = useRouter();
const loading = ref(true);
const userData = ref({});

onMounted(async () => {
  auth.onAuthStateChanged(async (user) => {
    if (user) {
      try {
        const docSnap = await getDoc(doc(db, "users", user.uid));
        
        if (docSnap.exists()) {
          userData.value = docSnap.data();
          // console.log("Usuario cargado:", userData.value.role); 
        } else {
          console.error("No se encontró el perfil");
        }
      } catch (error) {
        console.error("Error al cargar usuario:", error);
      } finally {
        loading.value = false;
      }
    } else {
      router.push('/');
    }
  });
});

const logout = async () => {
  await signOut(auth);
  router.push('/');
};
</script>