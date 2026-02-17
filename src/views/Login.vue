<template>
  <div class="min-h-screen transition-colors duration-500 bg-gray-50 dark:bg-[#0f172a] text-slate-800 dark:text-slate-100 font-sans flex flex-col items-center justify-center p-4 relative overflow-hidden">
    
    <div class="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-400/20 rounded-full blur-[100px] pointer-events-none"></div>
    <div class="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-500/20 rounded-full blur-[100px] pointer-events-none"></div>

    <div class="w-full max-w-md bg-white/80 dark:bg-[#1e293b]/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-slate-200/50 dark:shadow-none overflow-hidden transition-all duration-500 border border-white/50 dark:border-slate-700 relative z-10">
      <div class="p-8 sm:p-10">
        
        <div class="text-center mb-10">
          <div class="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-slate-900 dark:bg-blue-600 text-white font-bold text-2xl mb-4 shadow-lg">C</div>
          <h1 class="text-3xl font-extrabold tracking-tight mb-2 text-slate-900 dark:text-white">CONTAX</h1>
          <p class="text-sm font-medium text-slate-400 dark:text-slate-500">
            {{ texts[language].subtitle }}
          </p>
        </div>

        <form @submit.prevent="handleAuth" class="space-y-6">
          
          <div v-if="isRegistering">
            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 text-center">
              {{ texts[language].selectRole }}
            </label>
            <div class="grid grid-cols-3 gap-3">
              <button type="button" @click="role = 'adult'" :class="roleClass('adult')">{{ texts[language].roles.adult }}</button>
              <button type="button" @click="role = 'minor'" :class="roleClass('minor')">{{ texts[language].roles.minor }}</button>
              <button type="button" @click="role = 'company'" :class="roleClass('company')">{{ texts[language].roles.company }}</button>
            </div>
          </div>

          <div v-if="isRegistering" class="animate-fade-in space-y-1">
            <input v-model="name" type="text" required :placeholder="texts[language].namePlaceholder" class="input-minimal">
          </div>

          <div v-if="isRegistering && role === 'minor'" class="space-y-3 animate-fade-in">
            <div class="bg-blue-50/50 dark:bg-slate-800/50 p-5 rounded-2xl border border-blue-100 dark:border-slate-700 backdrop-blur-sm">
              <p class="text-[10px] font-black text-blue-600 dark:text-blue-400 mb-4 uppercase tracking-widest flex items-center gap-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path></svg> 
                {{ texts[language].linkAccount }}
              </p>
              
              <input v-model="tutorEmail" type="email" required :placeholder="texts[language].tutorEmail" class="input-minimal mb-3 bg-white dark:bg-slate-900">
              
              <input v-model="accessCode" type="text" required :placeholder="texts[language].codePlaceholder" class="input-minimal mb-3 bg-white dark:bg-slate-900 tracking-widest font-mono text-center uppercase">
              
              <input v-model="initialGoal" type="text" :placeholder="texts[language].goalPlaceholder" class="input-minimal bg-white dark:bg-slate-900">
            </div>
          </div>

          <div class="space-y-3">
            <input v-model="email" type="email" required placeholder="Email" class="input-minimal">
            
            <div class="relative">
              <input 
                v-model="password" 
                :type="showPassword ? 'text' : 'password'" 
                required 
                :placeholder="texts[language].passPlaceholder" 
                class="input-minimal pr-10"
              >
              <button type="button" @click="showPassword = !showPassword" class="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
              </button>
            </div>
          </div>

          <div v-if="isRegistering" class="flex items-center gap-2 px-1">
            <input v-model="termsAccepted" type="checkbox" id="terms" class="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer">
            <label for="terms" class="text-xs text-slate-500 cursor-pointer select-none">
              Acepto los <span class="underline hover:text-slate-800">Términos</span> y la <span class="underline hover:text-slate-800">Privacidad</span>.
            </label>
          </div>

          <div v-if="errorMessage" class="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl animate-fade-in">
              <svg class="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <p class="text-xs font-bold text-red-600 dark:text-red-400">{{ errorMessage }}</p>
          </div>

          <button 
            type="submit" 
            :disabled="isRegistering && !termsAccepted"
            :class="['w-full py-4 font-bold rounded-xl transition-all shadow-xl text-sm tracking-wide transform active:scale-[0.98]', 
              (isRegistering && !termsAccepted) 
                ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none dark:bg-slate-800 dark:text-slate-600' 
                : 'bg-slate-900 hover:bg-black dark:bg-blue-600 dark:hover:bg-blue-500 text-white shadow-slate-200/50 dark:shadow-blue-900/20']"
          >
            {{ isRegistering ? texts[language].btnRegister : texts[language].btnLogin }}
          </button>
        </form>

        <div class="mt-8 text-center border-t border-gray-100 dark:border-slate-800 pt-6">
          <button @click="isRegistering = !isRegistering; errorMessage = ''" class="text-xs text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors">
            {{ isRegistering ? texts[language].haveAccount : texts[language].noAccount }}
            <span class="font-bold text-slate-800 dark:text-white underline decoration-slate-300 dark:decoration-slate-600 underline-offset-4 ml-1">
              {{ isRegistering ? texts[language].btnLogin : texts[language].createOne }}
            </span>
          </button>
        </div>

      </div>
    </div>
    
    <p class="mt-10 text-[10px] font-bold text-slate-300 dark:text-slate-700 uppercase tracking-widest">
      © 2026 CONTAX • Secure Banking
    </p>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, deleteUser } from 'firebase/auth'; 
import { doc, setDoc, query, collection, where, getDocs, getDoc } from 'firebase/firestore'; 

const router = useRouter();
const language = ref('es');
const isDarkMode = ref(false); 
const isRegistering = ref(false);
const role = ref('adult');
const name = ref('');
const email = ref('');
const password = ref('');
const tutorEmail = ref('');
const accessCode = ref('');
const initialGoal = ref('');
const errorMessage = ref('');
const showPassword = ref(false);
const termsAccepted = ref(false); 

onMounted(() => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    isDarkMode.value = true;
    document.documentElement.classList.add('dark');
  }
});

const texts = {
  es: {
    subtitle: 'Finanzas personales y familiares.',
    selectRole: 'Selecciona tu Perfil',
    namePlaceholder: 'Nombre Completo',
    linkAccount: 'Vincular a Tutor',
    tutorEmail: 'Email del Tutor',
    codePlaceholder: 'CÓDIGO',
    goalPlaceholder: '¿Meta de ahorro?',
    passPlaceholder: 'Contraseña',
    btnRegister: 'Crear Cuenta',
    btnLogin: 'Acceder',
    haveAccount: '¿Ya tienes cuenta?',
    noAccount: '¿Eres nuevo aquí?',
    createOne: 'Regístrate',
    roles: { adult: 'Adulto', minor: 'Supervisada', company: 'Empresa' }
  },
  en: { 
    subtitle: 'Personal & Family Finance.', selectRole: 'Select Profile', namePlaceholder: 'Full Name', linkAccount: 'Link to Guardian', tutorEmail: 'Guardian Email', codePlaceholder: 'CODE', goalPlaceholder: 'Savings Goal?', passPlaceholder: 'Password', btnRegister: 'Sign Up', btnLogin: 'Sign In', haveAccount: 'Have an account?', noAccount: 'New here?', createOne: 'Register', 
    roles: { adult: 'Adult', minor: 'Supervised', company: 'Company' } 
  },
  pt: { 
    subtitle: 'Finanças Pessoais e Familiares.', selectRole: 'Selecione Perfil', namePlaceholder: 'Nome Completo', linkAccount: 'Vincular ao Tutor', tutorEmail: 'Email do Tutor', codePlaceholder: 'CÓDIGO', goalPlaceholder: 'Meta de economia?', passPlaceholder: 'Senha', btnRegister: 'Criar Conta', btnLogin: 'Acessar', haveAccount: 'Já tem conta?', noAccount: 'Novo aqui?', createOne: 'Registrar', 
    roles: { adult: 'Adulto', minor: 'Supervisionada', company: 'Empresa' } 
  }
};

const roleClass = (targetRole) => {
  const base = "py-3 rounded-xl text-[10px] font-bold transition-all border uppercase tracking-wide ";
  if (role.value === targetRole) return base + "border-slate-800 bg-slate-900 text-white dark:bg-blue-600 dark:border-blue-600 shadow-md transform scale-[1.02]";
  return base + "border-slate-200 text-slate-400 hover:text-slate-600 bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-slate-400";
};

const handleAuth = async () => {
  errorMessage.value = '';
  if (isRegistering.value && !termsAccepted.value) {
    errorMessage.value = "Debes aceptar los términos y privacidad.";
    return;
  }

  try {
    if (isRegistering.value) {
      // --- REGISTRO ---
      const userCredential = await createUserWithEmailAndPassword(auth, email.value, password.value);
      const user = userCredential.user;

      let userData = {
        name: name.value,
        email: email.value,
        role: role.value,
        language: language.value,
        createdAt: new Date(),
        balance: 0 
      };

      if (role.value === 'minor') {
        if (!tutorEmail.value) {
            await deleteUser(user);
            errorMessage.value = "Debes indicar el email de tu tutor."; 
            return;
        }
        const q = query(collection(db, "users"), where("email", "==", tutorEmail.value));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
            userData.supervisorUid = querySnapshot.docs[0].id;
            userData.linkedTutorEmail = tutorEmail.value;
            userData.usedInviteCode = accessCode.value;
            userData.initialGoal = initialGoal.value;
            userData.isVerified = false;
        } else {
            await deleteUser(user);
            errorMessage.value = "No encontramos un tutor con ese email. Verifica que esté registrado."; 
            return;
        }
      }
      
      if (role.value === 'adult') {
        userData.linkedMinors = []; 
        userData.generatedCodes = [];
        userData.isFamilyActive = false; 
      }

      await setDoc(doc(db, "users", user.uid), userData);

      // Redirección post-registro
      if (role.value === 'company') router.push('/company-dashboard');
      else if (role.value === 'minor') router.push('/dashboard-minor');
      else router.push('/dashboard');

    } else {
      // --- LOGIN ---
      const userCredential = await signInWithEmailAndPassword(auth, email.value, password.value);
      const user = userCredential.user;

      // Consultar rol para redirigir
      const docSnap = await getDoc(doc(db, "users", user.uid));
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.role === 'company' || data.role === 'empresa') router.push('/company-dashboard');
        else if (data.role === 'minor') router.push('/dashboard-minor');
        else router.push('/dashboard');
      } else {
        router.push('/dashboard'); // Fallback
      }
    }
  } catch (error) {
    console.error(error);
    if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') errorMessage.value = "Credenciales incorrectas.";
    else if (error.code === 'auth/email-already-in-use') errorMessage.value = "Este correo ya está registrado.";
    else if (error.code === 'auth/weak-password') errorMessage.value = "La contraseña debe tener al menos 6 caracteres.";
    else errorMessage.value = "Error: " + error.message;
  }
};
</script>

<style scoped>
.input-minimal { @apply w-full px-5 py-4 rounded-xl border-0 bg-gray-50 text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-slate-200 focus:bg-white transition-all outline-none text-sm font-medium dark:bg-slate-900/50 dark:text-slate-100 dark:focus:ring-slate-600 dark:placeholder-slate-500; }
.animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
</style>