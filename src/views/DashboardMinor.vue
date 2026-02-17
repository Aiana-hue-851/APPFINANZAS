<template>
  <div class="min-h-screen transition-colors duration-500 bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-800 dark:text-slate-100 font-sans flex overflow-hidden" @click="closeDropdowns">
    
    <div v-if="loading" class="fixed inset-0 z-[100] flex items-center justify-center bg-white dark:bg-[#0F172A]">
      <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
    </div>

    <div v-if="showTransactionModal" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
        <div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl relative border border-white/10 flex flex-col max-h-[90vh]">
            <button @click="showTransactionModal = false" class="absolute top-6 right-6 text-slate-400 hover:text-slate-600 text-xl">✕</button>
            <h3 class="text-xl font-extrabold text-slate-900 dark:text-white mb-6 text-center">
                {{ transactionForm.id ? t('editMovement') : t('newMovement') }}
            </h3>
            <form @submit.prevent="saveTransaction" class="flex-1 overflow-y-auto pr-2 space-y-6">
                <div class="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                    <button type="button" @click="transactionForm.type = 'expense'" :class="['flex-1 py-3 text-sm font-bold rounded-lg transition-all', transactionForm.type === 'expense' ? 'bg-white dark:bg-slate-700 shadow text-red-500' : 'text-slate-400']">{{ t('expense') }}</button>
                    <button type="button" @click="transactionForm.type = 'income'" :class="['flex-1 py-3 text-sm font-bold rounded-lg transition-all', transactionForm.type === 'income' ? 'bg-white dark:bg-slate-700 shadow text-emerald-500' : 'text-slate-400']">{{ t('income') }}</button>
                </div>
                <div class="relative text-center">
                    <span class="absolute left-8 top-1/2 -translate-y-1/2 text-slate-400 font-light text-3xl">€</span>
                    <input v-model="transactionForm.amount" @input="transactionForm.amount = transactionForm.amount.replace(/[^0-9,.]/g, '')" type="text" inputmode="decimal" required class="w-full text-center text-6xl font-black bg-transparent outline-none text-slate-900 dark:text-white placeholder-slate-200" placeholder="0,00">
                    <p class="text-xs text-slate-400 mt-2 font-bold uppercase tracking-widest">Importe</p>
                </div>
                <div>
                    <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('concept') }}</label>
                    <input v-model="transactionForm.title" type="text" required :placeholder="t('conceptPlaceholder')" class="w-full px-4 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none text-slate-900 dark:text-white font-bold placeholder-slate-400">
                </div>
                <div>
                    <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('account') }}</label>
                    <div class="relative">
                        <select v-model="transactionForm.accountId" required class="w-full px-4 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none text-slate-900 dark:text-white font-bold appearance-none cursor-pointer">
                            <option v-for="acc in accounts.filter(a => !a.isDisabled)" :key="acc.id" :value="acc.id">{{ acc.name }} ({{ formatCurrency(acc.balance) }})</option>
                        </select>
                        <div class="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg></div>
                    </div>
                </div>
                <div>
                    <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('date') }}</label>
                    <input v-model="transactionForm.date" type="date" required class="w-full px-4 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none text-slate-900 dark:text-white font-bold text-slate-500">
                </div>
                <div class="pt-2">
                    <button type="submit" :class="['w-full py-4 text-white font-bold rounded-2xl shadow-xl active:scale-[0.98] transition-all', transactionForm.type === 'income' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-red-500 hover:bg-red-600']">{{ t('save') }}</button>
                </div>
            </form>
        </div>
    </div>

    <div v-if="!loading" class="flex w-full h-screen relative">
      
      <div v-if="isMobileMenuOpen" @click="isMobileMenuOpen = false" class="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden transition-opacity"></div>

      <aside :class="['fixed lg:static inset-y-0 left-0 z-50 w-72 bg-white dark:bg-[#1E293B] shadow-2xl lg:shadow-none border-r border-slate-100 dark:border-slate-800 lg:border-none transition-transform duration-300 ease-in-out lg:transform-none lg:flex flex-col py-8 px-6 justify-between lg:my-6 lg:ml-6 lg:rounded-[2rem]', isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full']">
        
        <button @click="isMobileMenuOpen = false" class="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 lg:hidden">✕</button>

        <div>
            <div class="mb-10 px-2 flex items-center gap-3">
                <div class="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-500/30">C</div>
                <span class="font-bold text-2xl tracking-tight text-slate-800 dark:text-white">CONTAX</span>
            </div>
            
            <nav class="flex flex-col gap-2">
                <button v-for="item in menuItems" :key="item.id" @click="selectTab(item.id)" :class="['w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group relative overflow-hidden', currentTab === item.id ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-lg scale-[1.02]' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white']">
                    <span v-if="item.id === 'dashboard'"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg></span>
                    <span v-if="item.id === 'accounts'"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg></span>
                    <span v-if="item.id === 'movements'"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg></span>
                    <span v-if="item.id === 'transfers'"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg></span>
                    <span v-if="item.id === 'savings'"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg></span>
                    <span v-if="item.id === 'profile'">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                    </span>
                    <span class="text-sm font-bold relative z-10">{{ item.label }}</span>
                </button>
            </nav>
        </div>
        
        <button @click="showLogoutConfirm = true" class="flex items-center gap-4 px-5 py-4 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-2xl transition-all font-bold group">
            <svg class="w-6 h-6 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            {{ t('logout') }}
        </button>
      </aside>

      <main class="flex-1 flex flex-col h-full overflow-hidden relative transition-all duration-300">
        
        <header class="h-24 px-6 lg:px-12 flex justify-between items-center z-20 shrink-0">
          <div class="flex items-center gap-4">
            <button @click="isMobileMenuOpen = true" class="lg:hidden p-2 -ml-2 text-slate-600 dark:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h7"></path></svg>
            </button>
            <div>
                <h2 class="text-2xl lg:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
                    {{ menuItems.find(m => m.id === currentTab)?.label }}
                </h2>
                <p class="text-xs lg:text-sm text-slate-500 font-medium hidden sm:block mt-1">
                {{ t('welcomeBack') }}, <span class="text-indigo-600 dark:text-indigo-400">{{ userData.name?.split(' ')[0] || 'Usuario' }}</span>
                </p>
            </div>
          </div>

          <div class="flex items-center gap-3 lg:gap-4">
            <button @click="hideBalance = !hideBalance" class="w-10 h-10 lg:w-12 lg:h-12 rounded-2xl bg-white dark:bg-[#1E293B] flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-all shadow-sm border border-slate-100 dark:border-slate-800">
              <svg v-if="!hideBalance" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
              <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path></svg>
            </button>
            <div class="relative z-50"> 
                <button @click.stop="showProfileMenu = !showProfileMenu" class="flex items-center gap-3 pl-1 pr-1 py-1 rounded-full bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-lg transition-all relative z-50">
                    <div class="text-right hidden md:block px-2">
                    <p class="text-xs font-bold text-slate-800 dark:text-white">{{ userData.name || 'Usuario' }}</p>
                    </div>
                    <div class="w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-indigo-500/30">
                    {{ getInitials(userData.name) }}
                    </div>
                </button>
                <div v-if="showProfileMenu" class="absolute right-0 mt-4 w-60 bg-white dark:bg-[#1E293B] rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-700 py-2 z-[9999] animate-fade-in-up origin-top-right">
                    <button @click="goToSettings" class="w-full text-left px-6 py-4 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-4 font-bold transition-colors">
                    <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                    {{ t('menu.profile') }}
                    </button>
                    <div class="h-px bg-slate-100 dark:bg-slate-700 mx-4 my-1"></div>
                    <button @click="showLogoutConfirm = true; showProfileMenu = false" class="w-full text-left px-6 py-4 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 flex items-center gap-4 font-bold transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                    {{ t('logout') }}
                    </button>
                </div>
            </div>
          </div>
        </header>

        <div class="flex-1 overflow-y-auto p-6 lg:p-12 pt-0 scroll-smooth relative" @click="closeMobileMenu">
          <div class="max-w-7xl mx-auto pb-32">
            
            <div v-if="currentTab === 'dashboard'" class="space-y-8 animate-fade-in">
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div class="lg:col-span-2 bg-slate-900 dark:bg-white rounded-[2.5rem] p-10 text-white dark:text-slate-900 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[240px]">
                        <div class="absolute top-0 right-0 opacity-10 transform translate-x-10 -translate-y-10">
                             <svg class="w-64 h-64" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
                        </div>
                        <div class="relative z-10">
                            <p class="opacity-70 text-sm font-bold uppercase tracking-widest mb-2">{{ t('totalBalance') }}</p>
                            <h2 class="text-7xl font-mono font-medium tracking-tighter mb-4">{{ hideBalance ? '••••••' : formatCurrency(totalNetWorth) }}</h2>
                            
                            <div class="flex items-center gap-2 opacity-80 bg-black/20 w-fit px-3 py-1.5 rounded-lg backdrop-blur-sm">
                                <span class="text-xs font-bold uppercase tracking-wider text-slate-300">IBAN:</span>
                                <span class="font-mono text-sm text-white tracking-widest">{{ hideBalance ? 'ES•• •••• •••• •• ••••••••••' : userIBAN }}</span>
                                <button @click="triggerNotification('Copiado', 'IBAN copiado')" class="ml-2 text-white/50 hover:text-white transition-colors">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                                </button>
                            </div>
                        </div>
                        <div class="relative z-10 flex gap-4 mt-6">
                            <div class="bg-white/10 dark:bg-slate-900/10 px-5 py-2.5 rounded-2xl text-sm font-bold backdrop-blur-md flex items-center gap-2">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                                {{ accounts.length }} {{ t('activeAccounts') }}
                            </div>
                        </div>
                    </div>
                    <div class="lg:col-span-1 bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-6 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col h-full">
                        <div class="flex justify-between items-center mb-4 px-2">
                            <h3 class="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                <span class="capitalize">{{ calendarMonthName }}</span> <span>{{ calendarYear }}</span>
                            </h3>
                            <div class="flex gap-2">
                                <button @click="changeMonth(-1)" class="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-white transition-colors"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg></button>
                                <button @click="changeMonth(1)" class="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-white transition-colors"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg></button>
                            </div>
                        </div>
                        <div class="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 mb-2">
                            <span v-for="d in daysOfWeek" :key="d">{{ d }}</span>
                        </div>
                        <div class="grid grid-cols-7 gap-1 flex-1 content-start">
                            <div v-for="blank in startDayOfWeek" :key="'b'+blank" class="h-8"></div>
                            <div v-for="day in daysInMonth" :key="day" @click="openReminderModal(day)" :class="['h-8 rounded-lg flex items-center justify-center text-xs font-medium relative transition-colors cursor-pointer group', isToday(day) ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800']">
                                {{ day }}
                                <span v-if="hasReminder(day)" class="absolute bottom-1 w-1 h-1 bg-red-500 rounded-full"></span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="grid grid-cols-3 gap-4">
                    <button @click="openActionModal('transfer')" class="bg-white dark:bg-[#1E293B] rounded-[2rem] p-5 shadow-sm border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition-all group flex flex-col items-center gap-2">
                        <div class="w-12 h-12 bg-indigo-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-white group-hover:scale-110 transition-transform"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg></div>
                        <span class="text-xs font-bold text-slate-600 dark:text-slate-300">{{ t('actions.transfer') }}</span>
                    </button>
                    <button @click="openActionModal('pay')" class="bg-white dark:bg-[#1E293B] rounded-[2rem] p-5 shadow-sm border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition-all group flex flex-col items-center gap-2">
                        <div class="w-12 h-12 bg-emerald-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-emerald-600 dark:text-white group-hover:scale-110 transition-transform"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg></div>
                        <span class="text-xs font-bold text-slate-600 dark:text-slate-300">{{ t('actions.pay') }}</span>
                    </button>
                    <button @click="openActionModal('exchange')" class="bg-white dark:bg-[#1E293B] rounded-[2rem] p-5 shadow-sm border border-slate-200 dark:border-slate-800 hover:border-orange-500 transition-all group flex flex-col items-center gap-2">
                        <div class="w-12 h-12 bg-orange-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-orange-600 dark:text-white group-hover:scale-110 transition-transform"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg></div>
                        <span class="text-xs font-bold text-slate-600 dark:text-slate-300">{{ t('actions.exchange') }}</span>
                    </button>
                </div>
                <div class="grid grid-cols-1 gap-8">
                    <div class="bg-white dark:bg-[#1E293B] p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col min-h-[300px]">
                        <h3 class="text-xl font-bold text-slate-900 dark:text-white mb-6">{{ t('recentActivity') }}</h3>
                        <div v-if="transactions.length === 0" class="flex-1 flex flex-col items-center justify-center text-slate-400 gap-4">
                            <svg class="w-12 h-12 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
                            <p class="text-xs font-medium">{{ t('noMovements') }}</p>
                        </div>
                        <div v-else class="space-y-3">
                            <div v-for="tx in transactions.slice(0, 5)" :key="tx.id" class="flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors">
                                <div class="flex items-center gap-3">
                                    <div :class="['w-10 h-10 rounded-full flex items-center justify-center text-lg', tx.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-600']">
                                        <svg v-if="tx.type === 'income'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
                                        <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>
                                    </div>
                                    <div>
                                        <p class="text-sm font-bold text-slate-900 dark:text-white">{{ tx.title }}</p>
                                        <p class="text-[10px] text-slate-500">{{ formatDate(tx.date) }}</p>
                                    </div>
                                </div>
                                <span :class="['font-mono font-bold text-sm', tx.type === 'income' ? 'text-emerald-500' : 'text-slate-900 dark:text-white']">
                                    {{ tx.type === 'income' ? '+' : '-' }}{{ formatCurrency(tx.amount) }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div v-if="currentTab === 'accounts'" class="animate-fade-in pb-40">
                <div class="mb-10 flex justify-between items-center"><h3 class="text-3xl font-extrabold text-slate-900 dark:text-white">{{ t('menu.accounts') }}</h3></div>
                <button @click="openCreateAccountModal" class="w-full mb-12 h-32 rounded-[2.5rem] border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-indigo-600 hover:border-indigo-400 hover:bg-indigo-50/20 dark:hover:bg-slate-800/30 transition-all group"><div class="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg></div><span class="font-bold text-sm">{{ t('newAccount') }}</span></button>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                    <div v-for="type in ['Banco', 'Efectivo', 'Crypto']" :key="type" class="flex flex-col relative"><h4 class="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-4">{{ type }}</h4><div v-if="getAccountsByType(type).length === 0" class="h-48 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-300 text-xs font-bold bg-slate-50/50 dark:bg-slate-900/50">Vacío</div><div v-else class="relative w-full transition-all duration-500 cubic-bezier(0.34, 1.56, 0.64, 1)" :style="{ height: openWalletType === type ? `${getAccountsByType(type).length * 210 + 20}px` : '240px' }" @click="openWalletType = (openWalletType === type ? null : type)"><div class="relative w-full h-full cursor-pointer perspective-1000"><div v-for="(acc, index) in getAccountsByType(type)" :key="acc.id" :class="['absolute w-full h-52 rounded-[2.5rem] shadow-xl p-8 flex flex-col justify-between transition-all duration-500 cubic-bezier(0.34, 1.56, 0.64, 1) border border-white/10 text-white cursor-pointer hover:brightness-105', type === 'Banco' ? 'bg-gradient-to-br from-indigo-600 to-blue-600 shadow-indigo-500/30' : type === 'Efectivo' ? 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/30' : 'bg-gradient-to-br from-orange-500 to-amber-600 shadow-orange-500/30']" :style="{ transform: openWalletType === type ? `translateY(${index * 210}px)` : `translateY(${index * 12}px) scale(${1 - (index * 0.04)})`, zIndex: 50 - index, opacity: openWalletType === type ? 1 : (index > 2 ? 0 : 1), transformOrigin: 'top center' }"><div class="absolute right-0 top-0 p-6 opacity-10 pointer-events-none transform translate-x-4 -translate-y-4"><svg class="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/></svg></div><div class="relative z-10 flex justify-between items-start"><span class="text-[10px] font-black opacity-80 uppercase tracking-widest bg-black/20 px-3 py-1 rounded-lg backdrop-blur-sm">{{ acc.type }}</span><button v-if="openWalletType === type || index === 0" @click.stop="openGlobalMenu(acc)" class="text-white/90 hover:text-white p-2 rounded-full hover:bg-white/20 transition-colors z-50"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 6v.01M12 12v.01M12 18v.01"></path></svg></button></div><div class="relative z-10 mt-4"><p class="font-bold text-lg mb-1 truncate pr-4 opacity-95">{{ acc.name }}</p><p class="font-mono text-4xl font-black tracking-tighter drop-shadow-md">{{ hideBalance ? '••••' : formatCurrency(acc.balance) }}</p></div></div><div v-if="getAccountsByType(type).length > 3 && openWalletType !== type" class="absolute top-[250px] left-0 w-full text-center text-[11px] font-bold text-slate-400 animate-pulse">+{{ getAccountsByType(type).length - 3 }} cuentas más</div></div></div></div>
                </div>
            </div>

            <div v-if="currentTab === 'movements'" class="flex flex-col h-full relative overflow-hidden">
                <div class="sticky top-0 z-40 bg-[#F8FAFC] dark:bg-[#0F172A] pb-4 pt-2 px-1 border-b border-slate-200 dark:border-slate-800"><div class="flex flex-col gap-4"><div class="relative w-full group"><div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-indigo-500 text-slate-400"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg></div><input v-model="searchQuery" type="text" :placeholder="t('searchPlaceholder')" class="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 outline-none text-sm font-bold text-slate-900 dark:text-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all shadow-sm"></div><div class="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1"><button @click="filterType = 'all'" :class="['px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border shadow-sm', filterType === 'all' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent' : 'bg-white dark:bg-[#1E293B] border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-300']">Todo</button><button @click="filterType = 'income'" :class="['px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border shadow-sm flex items-center gap-2', filterType === 'income' ? 'bg-emerald-500 text-white border-transparent' : 'bg-white dark:bg-[#1E293B] border-slate-200 dark:border-slate-700 text-slate-500 hover:border-emerald-200']"><span v-if="filterType !== 'income'" class="w-2 h-2 rounded-full bg-emerald-500"></span>{{ t('income') }}</button><button @click="filterType = 'expense'" :class="['px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border shadow-sm flex items-center gap-2', filterType === 'expense' ? 'bg-red-500 text-white border-transparent' : 'bg-white dark:bg-[#1E293B] border-slate-200 dark:border-slate-700 text-slate-500 hover:border-red-200']"><span v-if="filterType !== 'expense'" class="w-2 h-2 rounded-full bg-red-500"></span>{{ t('expense') }}</button><div class="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1"></div><div class="relative"><input type="date" v-model="filterDateStart" class="px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 outline-none focus:border-indigo-500 shadow-sm cursor-pointer"></div><button v-if="filterDateStart" @click="filterDateStart = ''" class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-red-500 transition-colors"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button></div></div></div>
                <div class="flex-1 overflow-y-auto no-scrollbar space-y-3 p-1 pb-32 animate-fade-in relative z-0"><div v-if="filteredTransactions.length === 0" class="flex flex-col items-center justify-center py-20 text-center"><div class="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6"><svg class="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg></div><p class="text-slate-400 font-bold text-lg">No se encontraron movimientos</p><p class="text-slate-500 text-xs mt-1">Prueba a cambiar los filtros de búsqueda</p></div><div v-else v-for="tx in filteredTransactions" :key="tx.id" class="group flex items-center justify-between p-5 bg-white dark:bg-[#1E293B] rounded-[1.5rem] shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-lg hover:border-indigo-100 dark:hover:border-slate-700 transition-all cursor-pointer relative overflow-hidden" @click="openTransactionDetail(tx)"><div class="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity"></div><div class="flex items-center gap-5"><div :class="['w-14 h-14 rounded-2xl flex items-center justify-center text-xl transition-colors shadow-sm', tx.type === 'income' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600' : 'bg-slate-50 dark:bg-slate-800 text-slate-500 group-hover:bg-red-50 dark:group-hover:bg-red-900/20 group-hover:text-red-500']"><svg v-if="tx.type === 'income'" class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 11l5-5m0 0l5 5m-5-5v12"></path></svg><svg v-else class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 13l-5 5m0 0l-5-5m5 5V6"></path></svg></div><div><p class="font-extrabold text-slate-900 dark:text-white text-base mb-1">{{ tx.title }}</p><div class="flex items-center gap-2"><span class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{{ formatDate(tx.date) }}</span><span class="w-1 h-1 rounded-full bg-slate-300"></span><span class="text-[10px] text-indigo-500 font-bold bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded-md">{{ getAccountName(tx.accountId) }}</span></div></div></div><div class="text-right"><span :class="['font-mono font-black text-lg block', tx.type === 'income' ? 'text-emerald-500' : 'text-slate-900 dark:text-white']">{{ tx.type === 'income' ? '+' : '-' }}{{ formatCurrency(tx.amount) }}</span></div></div></div>
                <button @click="openTransactionModal()" class="fixed bottom-6 right-6 lg:bottom-10 lg:right-10 w-16 h-16 bg-slate-900 dark:bg-indigo-600 text-white rounded-full shadow-2xl shadow-slate-900/30 dark:shadow-indigo-600/30 flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-50 hover:rotate-90"><svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg></button>
            </div>

            <div v-if="currentTab === 'transfers'" class="flex flex-col h-full relative overflow-hidden">
                <div class="sticky top-0 z-40 bg-[#F8FAFC] dark:bg-[#0F172A] pt-2 pb-4 px-1 border-b border-slate-200 dark:border-slate-800"><div class="flex p-1.5 bg-white dark:bg-[#1E293B] rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700"><button @click="transferTab = 'new'" :class="['flex-1 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2', transferTab === 'new' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800']"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg><span class="hidden sm:inline">{{ t('transfers.new') }}</span></button><button @click="transferTab = 'contacts'" :class="['flex-1 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2', transferTab === 'contacts' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800']"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg><span class="hidden sm:inline">{{ t('transfers.contacts') }}</span></button><button @click="transferTab = 'own'" :class="['flex-1 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2', transferTab === 'own' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800']"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg><span class="hidden sm:inline">{{ t('transfers.own') }}</span></button></div></div>
                <div class="flex-1 overflow-y-auto no-scrollbar pt-6 pb-32 animate-fade-in relative z-0">
                    <form v-if="transferTab === 'new'" @submit.prevent="executeTransfer" class="max-w-xl mx-auto space-y-6"><div class="bg-white dark:bg-[#1E293B] p-8 rounded-[2.5rem] shadow-sm border border-slate-200 dark:border-slate-800 space-y-6"><div><label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('transfers.selectSource') }}</label><div class="relative"><select v-model="transferData.fromAccount" class="w-full px-4 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white appearance-none outline-none focus:border-indigo-500 transition-colors cursor-pointer"><option v-for="acc in accounts.filter(a => !a.isDisabled)" :key="acc.id" :value="acc.id">{{ acc.name }} ({{ formatCurrency(acc.balance) }})</option></select><div class="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg></div></div></div><div><label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('transfers.iban') }}</label><input v-model="transferData.iban" type="text" placeholder="ES00 0000 0000 00 0000000000" class="w-full px-4 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none text-slate-900 dark:text-white font-mono font-bold placeholder-slate-400 uppercase"></div><div><label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('amount') }}</label><div class="relative"><span class="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 text-xl font-light">€</span><input v-model="transferData.amount" @input="transferData.amount = transferData.amount.replace(/[^0-9,.]/g, '')" type="text" inputmode="decimal" placeholder="0,00" class="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none text-3xl font-black text-slate-900 dark:text-white placeholder-slate-200"></div></div><div class="flex items-center gap-3 py-2 cursor-pointer" @click="saveContact = !saveContact"><div :class="['w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-colors', saveContact ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 dark:border-slate-600 text-transparent']"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path></svg></div><span class="text-xs font-bold text-slate-500">{{ t('transfers.saveContact') }}</span></div><button type="submit" class="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all">{{ t('sent') }}</button></div></form>
                    <div v-else-if="transferTab === 'contacts'"><div v-if="favoriteContacts.length === 0" class="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem]"><svg class="w-16 h-16 text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg><p class="text-slate-400 font-bold">No tienes contactos guardados</p><p class="text-slate-500 text-xs mt-1">Realiza una transferencia y guárdala.</p></div><div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"><div v-for="contact in favoriteContacts" :key="contact.id" @click="loadContact(contact)" class="bg-white dark:bg-[#1E293B] p-6 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-indigo-200 dark:hover:border-indigo-900 transition-all cursor-pointer group relative overflow-hidden"><div class="flex items-center gap-4 relative z-10"><div :class="['w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-md', contact.color || 'bg-indigo-500']">{{ contact.initials }}</div><div class="overflow-hidden"><p class="font-bold text-slate-900 dark:text-white text-lg group-hover:text-indigo-600 transition-colors truncate">{{ contact.name }}</p><p class="text-xs text-slate-400 font-mono truncate">{{ contact.iban }}</p></div></div></div></div></div>
                    <form v-else-if="transferTab === 'own'" @submit.prevent="executeTransfer" class="max-w-xl mx-auto space-y-4"><div class="bg-white dark:bg-[#1E293B] p-6 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm relative z-10"><label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{{ t('transfers.selectSource') }}</label><select v-model="ownTransferData.from" class="w-full p-0 bg-transparent text-xl font-bold text-slate-900 dark:text-white outline-none appearance-none cursor-pointer"><option value="" disabled>Selecciona cuenta</option><option v-for="acc in accounts.filter(a => !a.isDisabled)" :key="acc.id" :value="acc.id">{{ acc.name }} · {{ formatCurrency(acc.balance) }}</option></select></div><div class="flex justify-center -my-6 relative z-20"><div class="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-lg border-4 border-[#F8FAFC] dark:border-[#0F172A]"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg></div></div><div class="bg-white dark:bg-[#1E293B] p-6 pt-8 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm"><label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{{ t('transfers.selectDest') }}</label><select v-model="ownTransferData.to" class="w-full p-0 bg-transparent text-xl font-bold text-slate-900 dark:text-white outline-none appearance-none cursor-pointer"><option value="" disabled>Selecciona cuenta</option><option v-for="acc in accounts.filter(a => !a.isDisabled && a.id !== ownTransferData.from)" :key="acc.id" :value="acc.id">{{ acc.name }} · {{ formatCurrency(acc.balance) }}</option></select></div><div class="bg-white dark:bg-[#1E293B] p-8 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm text-center"><label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('amount') }}</label><input v-model="ownTransferData.amount" @input="ownTransferData.amount = ownTransferData.amount.replace(/[^0-9,.]/g, '')" type="text" inputmode="decimal" placeholder="0,00" class="w-full bg-transparent text-center text-5xl font-black text-slate-900 dark:text-white outline-none placeholder-slate-200"></div><button type="submit" class="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl shadow-xl hover:scale-[1.02] transition-transform">{{ t('confirm') }}</button></form>
                </div>
            </div>

            <div v-if="currentTab === 'savings'" class="animate-fade-in pb-32">
                <div class="flex justify-between items-center mb-6 px-1"><div><h3 class="text-3xl font-extrabold text-slate-900 dark:text-white">{{ t('savings.title') }}</h3><p class="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Gestión de Objetivos</p></div><button @click="openCreateGoalModal" class="w-12 h-12 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg></button></div>
                <div class="w-full bg-gradient-to-br from-rose-500 to-pink-600 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-rose-500/30 mb-8 relative overflow-hidden"><div class="absolute -top-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div><div class="absolute bottom-0 left-0 w-32 h-32 bg-black/10 rounded-full blur-2xl"></div><div class="relative z-10 flex items-center gap-6 pb-8 border-b border-white/20"><div class="w-20 h-20 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center text-4xl shadow-inner border border-white/10">🐷</div><div><div class="flex items-baseline gap-2"><span class="text-5xl font-black tracking-tighter">{{ savingStreak }}</span><span class="text-sm font-bold opacity-80 uppercase tracking-widest">{{ t('savings.streak') }}</span></div><p class="text-sm opacity-80 mt-1">{{ t('savings.streakDesc') }}</p></div></div><div class="relative z-10 grid grid-cols-2 gap-8 pt-8"><div class="flex flex-col gap-1"><p class="text-[10px] font-black opacity-60 uppercase tracking-[0.2em]">{{ t('savings.savedMonth') }}</p><div class="flex items-center gap-3"><div class="w-8 h-8 rounded-full bg-white text-rose-600 flex items-center justify-center shadow-sm shrink-0"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg></div><p class="text-2xl font-black tracking-tight">{{ formatCurrency(savedThisMonth) }}</p></div></div><div class="flex flex-col gap-1 border-l border-white/20 pl-8"><p class="text-[10px] font-black opacity-60 uppercase tracking-[0.2em]">{{ t('savings.lastDeposit') }}</p><div class="flex items-center gap-3"><div class="w-8 h-8 rounded-full border-2 border-white/40 text-white flex items-center justify-center shrink-0"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg></div><p class="text-2xl font-black tracking-tight">{{ formatCurrency(lastDepositAmount) }}</p></div></div></div></div>
                <div v-if="allActiveMilestones.length > 0" class="bg-white dark:bg-[#1E293B] p-6 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 mb-8"><h4 class="font-bold text-lg text-slate-900 dark:text-white mb-4 flex items-center gap-2"><span>🎯</span> Próximos Hitos</h4><div class="space-y-5"><div v-for="goal in allActiveMilestones" :key="goal.id" class="group"><div class="flex justify-between items-end mb-1"><div class="flex flex-col"><span class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">{{ goal.name }}</span><span class="text-sm font-black text-slate-900 dark:text-white">{{ formatCurrency(goal.target - goal.current) }} <span class="text-[10px] font-medium text-slate-400 font-sans normal-case">restantes</span></span></div><span class="text-xs font-bold text-indigo-500">{{ Math.round(goal.percentage) }}%</span></div><div class="h-3 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden relative"><div class="absolute inset-0 bg-white/20 w-full h-full animate-pulse"></div><div class="h-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 rounded-full transition-all duration-1000 ease-out relative" :style="{ width: `${goal.percentage}%` }"><div class="absolute right-0 top-0 bottom-0 w-1 bg-white/50 blur-[1px]"></div></div></div></div></div></div>
                <div v-if="savingsGoals.length === 0" class="flex flex-col items-center justify-center py-16 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem] bg-slate-50/50 dark:bg-slate-900/50"><div class="w-20 h-20 bg-white dark:bg-slate-800 rounded-full shadow-md flex items-center justify-center mb-4 text-3xl">🚀</div><p class="text-slate-900 dark:text-white font-bold text-lg">Empieza a ahorrar hoy</p><p class="text-slate-500 text-sm mb-6 max-w-xs text-center">Crea tu primera meta (viaje, coche, fondo de emergencia) y vincula tu cuenta.</p><button @click="openCreateGoalModal" class="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-transform text-sm">+ {{ t('savings.createGoal') }}</button></div><div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6"><div v-for="goal in savingsGoals" :key="goal.id" class="bg-white dark:bg-[#1E293B] p-6 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 relative overflow-hidden flex flex-col justify-between min-h-[240px] group hover:shadow-xl transition-all"><div class="absolute top-4 right-4 z-30"><button @click.stop="toggleGoalMenu(goal.id)" class="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 6v.01M12 12v.01M12 18v.01"></path></svg></button><div v-if="openGoalMenuId === goal.id" class="absolute right-0 top-10 w-40 bg-white dark:bg-[#0F172A] rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 py-2 animate-fade-in-up origin-top-right overflow-hidden"><button @click.stop="openEditGoalModal(goal); openGoalMenuId = null" class="w-full text-left px-4 py-3 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors"><svg class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>{{ t('edit') }}</button><div class="h-px bg-slate-100 dark:bg-slate-800 mx-2"></div><button @click.stop="confirmDeleteGoal(goal)" class="w-full text-left px-4 py-3 text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2 transition-colors"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>{{ t('delete') }}</button></div></div><div class="flex justify-between items-start z-10 relative"><div><div class="flex items-center gap-2 mb-2"><span class="text-xs font-black uppercase tracking-widest px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">Meta</span></div><h4 class="text-xl font-black text-slate-900 dark:text-white leading-tight w-3/4">{{ goal.name }}</h4></div><div class="relative w-16 h-16 flex items-center justify-center"><svg class="w-full h-full transform -rotate-90" viewBox="0 0 36 36"><path class="text-slate-100 dark:text-slate-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" stroke-width="3" /><path class="text-indigo-500 transition-all duration-1000 ease-out" :stroke-dasharray="`${Math.min((Math.max(0, parseFloat(goal.current)) / parseFloat(goal.target)) * 100, 100)}, 100`" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" /></svg><div class="absolute text-lg"><span v-if="goal.icon === 'travel'">✈️</span><span v-else-if="goal.icon === 'car'">🚗</span><span v-else-if="goal.icon === 'home'">🏠</span><span v-else-if="goal.icon === 'gift'">🎁</span><span v-else>💰</span></div></div></div><div class="mt-4 mb-6 z-10 relative"><p class="text-4xl font-mono font-black text-slate-900 dark:text-white tracking-tighter">{{ formatCurrency(Math.max(0, parseFloat(goal.current))) }}</p><div class="flex justify-between items-center mt-1"><p class="text-xs text-slate-400 font-bold">Objetivo: {{ formatCurrency(goal.target) }}</p><p class="text-xs text-indigo-500 font-black bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded">{{ Math.round(Math.min((Math.max(0, parseFloat(goal.current)) / parseFloat(goal.target)) * 100, 100)) }}%</p></div></div><div class="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 z-10 relative"><button @click="openGoalModal(goal, 'deposit')" class="py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl text-xs hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"><svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>{{ t('savings.deposit') }}</button><button @click="openGoalModal(goal, 'withdraw')" class="py-3 bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-white font-bold rounded-xl text-xs hover:border-slate-300 dark:hover:border-slate-600 transition-colors flex items-center justify-center gap-2"><svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>{{ t('savings.withdraw') }}</button></div></div></div>
            </div>

            <div v-if="currentTab === 'profile'" class="animate-fade-in max-w-2xl mx-auto">
                <h3 class="text-3xl font-extrabold text-slate-900 dark:text-white mb-8">{{ t('settingsTitle') }}</h3>

                <div v-if="supervisorData" class="bg-white dark:bg-[#1E293B] rounded-[2rem] p-8 shadow-sm border border-slate-200 dark:border-slate-800 mb-8 overflow-hidden relative">
                    <div class="absolute top-0 right-0 w-32 h-32 bg-indigo-50 dark:bg-indigo-900/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
                    <h4 class="font-bold text-lg text-slate-900 dark:text-white mb-6 relative z-10">Cuenta Supervisada</h4>
                    <div class="flex items-center gap-5 relative z-10">
                        <div class="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-indigo-500/20">{{ getInitials(supervisorData.name) }}</div>
                        <div>
                            <p class="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-1">Tu Tutor/a Legal</p>
                            <p class="font-bold text-xl text-slate-900 dark:text-white tracking-tight">{{ supervisorData.name }}</p>
                            <p class="text-sm text-slate-500 font-medium">{{ supervisorData.email }}</p>
                        </div>
                    </div>
                    <div class="mt-6 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <p class="text-xs text-slate-500 text-center">Esta cuenta está vinculada y gestionada por tu tutor. Si necesitas cambios en los permisos, contacta con él/ella.</p>
                    </div>
                </div>

                <div class="bg-white dark:bg-[#1E293B] rounded-[2rem] p-8 shadow-sm border border-slate-200 dark:border-slate-800 mb-8">
                     <h4 class="font-bold text-lg text-slate-900 dark:text-white mb-6">{{ t('appearanceLang') }}</h4>
                     <div class="flex justify-between items-center mb-6">
                        <span class="text-sm font-medium text-slate-600 dark:text-slate-300">{{ t('language') }}</span>
                        <div class="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
                            <button @click="changeLanguage('es')" :class="['px-4 py-2 rounded-lg text-xs font-bold transition-all', currentLanguage === 'es' ? 'bg-white dark:bg-[#161e2e] text-indigo-600 shadow' : 'text-slate-500']">ES</button>
                            <button @click="changeLanguage('en')" :class="['px-4 py-2 rounded-lg text-xs font-bold transition-all', currentLanguage === 'en' ? 'bg-white dark:bg-[#161e2e] text-indigo-600 shadow' : 'text-slate-500']">EN</button>
                            <button @click="changeLanguage('pt')" :class="['px-4 py-2 rounded-lg text-xs font-bold transition-all', currentLanguage === 'pt' ? 'bg-white dark:bg-[#161e2e] text-indigo-600 shadow' : 'text-slate-500']">PT</button>
                        </div>
                     </div>
                     <div class="flex justify-between items-center">
                        <span class="text-sm font-medium text-slate-600 dark:text-slate-300">{{ t('darkMode') }}</span>
                        <button @click="toggleTheme" class="bg-slate-100 dark:bg-slate-800 p-2 rounded-xl text-slate-600 dark:text-slate-300">
                            <svg v-if="!isDarkMode" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>
                            <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                        </button>
                     </div>
                </div>
                <div class="bg-white dark:bg-[#1E293B] rounded-[2rem] p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-6">
                    <h4 class="font-bold text-lg text-slate-900 dark:text-white">{{ t('securityTitle') }}</h4>
                    <div class="flex items-center justify-between"><div><p class="font-bold text-sm text-slate-900 dark:text-white">{{ t('emailLabel') }}</p><p class="text-xs text-slate-500">{{ userData.email }}</p></div></div>
                    <div class="border-t border-slate-100 dark:border-slate-700"></div>
                    <div class="flex items-center justify-between"><div><p class="font-bold text-sm text-slate-900 dark:text-white">{{ t('passwordLabel') }}</p><p class="text-xs text-slate-500">********</p></div><button @click="showPasswordModal = true" class="text-xs font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1.5 rounded-lg">{{ t('updateBtn') }}</button></div>
                </div>
            </div>

          </div>
        </div>
      </main>
    </div>

    <Transition name="fade"><div v-if="showGlobalMenu" class="fixed inset-0 z-[999] flex flex-col justify-end sm:justify-center items-center bg-black/60 backdrop-blur-sm" @click="showGlobalMenu = false"><div class="bg-white dark:bg-[#1E293B] w-full sm:w-80 rounded-t-[2.5rem] sm:rounded-[2.5rem] p-6 shadow-2xl border-t sm:border border-white/20 transform transition-all animate-slide-up" @click.stop><div class="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-6"></div><h3 class="text-center font-bold text-lg mb-6 text-slate-900 dark:text-white">{{ selectedAccountForMenu?.name }}</h3><div class="space-y-3"><button @click="openEditModal(selectedAccountForMenu); showGlobalMenu = false" class="w-full py-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-2xl flex items-center justify-center gap-3 transition-colors text-slate-700 dark:text-white font-bold"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg> {{ t('edit') }}</button><button @click="confirmDelete(selectedAccountForMenu); showGlobalMenu = false" class="w-full py-4 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-2xl flex items-center justify-center gap-3 transition-colors text-red-500 font-bold"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg> {{ t('delete') }}</button></div><button @click="showGlobalMenu = false" class="w-full py-4 mt-6 text-slate-400 font-bold text-sm hover:text-slate-600 dark:hover:text-slate-200">{{ t('cancel') }}</button></div></div></Transition>
    <div v-if="showLogoutConfirm" class="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in"><div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 max-w-xs w-full shadow-2xl text-center transform transition-all scale-100 border border-slate-200 dark:border-slate-800"><div class="w-16 h-16 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4"><svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg></div><h3 class="text-xl font-black mb-2 text-slate-900 dark:text-white">{{ t('logoutTitle') }}</h3><p class="text-slate-500 text-sm mb-8">{{ t('logoutDesc') }}</p><div class="flex flex-col gap-3"><button @click="logout" class="w-full py-3.5 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl shadow-lg shadow-red-500/30 transition-all">{{ t('logoutConfirm') }}</button><button @click="showLogoutConfirm = false" class="w-full py-3.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-white font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all">{{ t('logoutCancel') }}</button></div></div></div>
    <div v-if="showPasswordModal" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in"><div class="bg-white dark:bg-[#1e293b] rounded-3xl p-8 max-w-sm w-full shadow-2xl"><h3 class="text-xl font-bold mb-4 text-slate-900 dark:text-white">{{ t('changePassTitle') }}</h3><form @submit.prevent="changePassword" class="space-y-4"><div><label class="block text-xs font-bold text-slate-500 uppercase mb-1">{{ t('currPass') }}</label><input v-model="pwdForm.current" type="password" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none text-slate-900 dark:text-white"></div><div><label class="block text-xs font-bold text-slate-500 uppercase mb-1">{{ t('newPass') }}</label><input v-model="pwdForm.new" type="password" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none text-slate-900 dark:text-white"></div><div><label class="block text-xs font-bold text-slate-500 uppercase mb-1">{{ t('confirmPass') }}</label><input v-model="pwdForm.confirm" type="password" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none text-slate-900 dark:text-white"></div><div class="flex gap-3 pt-2"><button type="button" @click="showPasswordModal = false" class="flex-1 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white font-bold rounded-xl transition-all">{{ t('cancel') }}</button><button type="submit" class="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all">{{ t('updateBtn') }}</button></div></form></div></div>
    <div v-if="showActionModal" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in"><div class="bg-white dark:bg-[#161e2e] rounded-[2.5rem] p-8 max-w-lg w-full shadow-2xl relative border border-white/10 flex flex-col max-h-[90vh]"><div class="flex justify-between items-center mb-6 shrink-0"><h3 class="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">{{ showActionModal === 'transfer' ? t('actions.transfer') : showActionModal === 'pay' ? t('actions.pay') : t('actions.exchange') }}</h3><button @click="showActionModal = null" class="text-slate-400 hover:text-slate-600 text-xl font-bold bg-slate-100 dark:bg-slate-800 w-8 h-8 rounded-full flex items-center justify-center transition-colors">✕</button></div><div class="flex-1 overflow-y-auto pr-1"><form v-if="showActionModal === 'transfer'" @submit.prevent="executeTransfer" class="space-y-6"><div><label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('transfers.selectSource') }}</label><select v-model="transferData.fromAccount" class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white"><option v-for="acc in accounts" :key="acc.id" :value="acc.id">{{ acc.name }} ({{ formatCurrency(acc.balance) }})</option></select></div><div><label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('transfers.iban') }}</label><div class="relative"><input v-model="transferData.iban" type="text" placeholder="ES00 0000 0000 00 0000000000" class="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-bold text-slate-800 dark:text-white uppercase" required><div class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg></div></div></div><div><label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('amount') }}</label><div class="relative"><input v-model="transferData.amount" type="number" step="0.01" class="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-black text-xl text-slate-800 dark:text-white" placeholder="0.00"><span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">€</span></div></div><button type="submit" class="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl shadow-lg hover:opacity-90 transition-opacity">{{ t('sent') }}</button></form><div v-if="showActionModal === 'pay'" class="space-y-6"><div class="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-6"><button @click="payMode = 'now'" :class="['flex-1 py-2 text-xs font-bold rounded-lg transition-all', payMode === 'now' ? 'bg-white dark:bg-slate-700 shadow text-slate-900 dark:text-white' : 'text-slate-500']">{{ t('payNow') }}</button><button @click="payMode = 'periodic'" :class="['flex-1 py-2 text-xs font-bold rounded-lg transition-all', payMode === 'periodic' ? 'bg-white dark:bg-slate-700 shadow text-slate-900 dark:text-white' : 'text-slate-500']">{{ t('periodic') }}</button></div><form @submit.prevent="handlePayment" class="space-y-6"><div><label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('recipient') }}</label><input v-model="transferData.recipient" type="text" placeholder="Comercio / Persona" class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white"></div><div><label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('concept') }}</label><input v-model="actionConcept" type="text" :placeholder="t('conceptPlaceholder')" class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white"></div><div><label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('amount') }}</label><div class="relative"><input v-model="actionAmount" type="number" step="0.01" class="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-black text-xl text-slate-800 dark:text-white" placeholder="0.00"><span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">€</span></div></div><div v-if="payMode === 'periodic'" class="grid grid-cols-2 gap-4"><div><label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('frequency') }}</label><select class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white"><option>{{ t('weekly') }}</option><option>{{ t('monthly') }}</option></select></div><div><label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('day') }}</label><input v-model="paymentDay" type="number" min="1" max="31" class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white" placeholder="1-31"></div></div><button type="submit" class="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl shadow-lg transition-colors">{{ payMode === 'periodic' ? t('schedulePay') : t('payNow') }}</button></form></div><div v-if="showActionModal === 'exchange'" class="space-y-6"><p class="text-center text-xs text-slate-500 font-medium">{{ t('calcInfo') }}</p><div class="flex items-center gap-4 bg-slate-50 dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-700"><input v-model="exchangeAmount" @input="calculateExchange" type="number" class="bg-transparent text-4xl font-mono font-black w-full outline-none text-slate-900 dark:text-white placeholder-slate-300" placeholder="0"><div class="relative min-w-[80px]"><select v-model="exchangeFrom" @change="calculateExchange" class="bg-transparent font-bold text-xl text-slate-600 dark:text-slate-400 outline-none appearance-none pr-6 cursor-pointer w-full text-right"><option value="EUR">EUR</option><option value="USD">USD</option><option value="GBP">GBP</option></select></div></div><div class="flex justify-center -my-4 relative z-10 text-orange-500"><svg class="w-8 h-8 bg-white dark:bg-[#1E293B] rounded-full p-1 border dark:border-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg></div><div class="flex items-center gap-4 bg-slate-50 dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-700"><input type="text" :value="exchangeResult" disabled class="bg-transparent text-4xl font-mono font-black w-full outline-none text-indigo-500"><div class="relative min-w-[80px]"><select v-model="exchangeTo" @change="calculateExchange" class="bg-transparent font-bold text-xl text-orange-500 outline-none appearance-none pr-6 cursor-pointer w-full text-right"><option value="EUR">EUR</option><option value="USD">USD</option><option value="GBP">GBP</option></select></div></div></div></div></div></div>
    <div v-if="showReminderModal" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in"><div class="bg-white dark:bg-[#161e2e] rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl relative border border-white/10 flex flex-col max-h-[80vh]"><button @click="showReminderModal = false" class="absolute top-6 right-6 text-slate-400 hover:text-slate-600 text-xl">✕</button><h3 class="text-xl font-extrabold text-slate-900 dark:text-white mb-1">{{ t('reminders') }}</h3><p class="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-6">{{ selectedDateForReminder }} de {{ calendarMonthName }}</p><div class="flex-1 overflow-y-auto mb-6 space-y-3 pr-2"><div v-if="dayReminders.length === 0" class="text-center py-10 text-slate-400"><p class="text-xs">{{ t('noReminders') }}</p></div><div v-else v-for="rem in dayReminders" :key="rem.id" class="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800"><div class="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs shrink-0">{{ rem.time }}</div><p class="text-sm font-bold text-slate-800 dark:text-white flex-1">{{ rem.title }}</p><button @click="deleteReminder(rem.id)" class="text-slate-300 hover:text-red-500 transition-colors">✕</button></div></div><form @submit.prevent="addReminder" class="pt-4 border-t border-slate-100 dark:border-slate-700"><p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{{ t('addReminder') }}</p><div class="flex gap-2 mb-3"><input v-model="newReminder.time" type="time" required class="w-24 px-3 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none text-slate-900 dark:text-white font-bold text-center"><input v-model="newReminder.title" type="text" required :placeholder="t('reminderTitle')" class="flex-1 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none text-slate-900 dark:text-white font-medium text-sm"></div><button type="submit" class="w-full py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all text-sm">+ {{ t('addReminder') }}</button></form></div></div>
    <div v-if="showAddAccountModal" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in"><div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl relative"><button @click="showAddAccountModal = false" class="absolute top-6 right-6 text-slate-400 hover:text-slate-600">✕</button><h3 class="text-2xl font-bold mb-6 text-slate-900 dark:text-white text-center">{{ t('newAccount') }}</h3><form @submit.prevent="createAccount" class="space-y-6"><div class="grid grid-cols-3 gap-2"><button type="button" @click="newAccount.type = 'Banco'" :class="['p-3 rounded-xl border-2 text-xs font-bold uppercase transition-all flex flex-col items-center gap-1', newAccount.type === 'Banco' ? 'border-indigo-500 bg-indigo-50 text-indigo-600' : 'border-slate-200 text-slate-400']"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>{{ t('bank') }}</button><button type="button" @click="newAccount.type = 'Efectivo'" :class="['p-3 rounded-xl border-2 text-xs font-bold uppercase transition-all flex flex-col items-center gap-1', newAccount.type === 'Efectivo' ? 'border-indigo-500 bg-indigo-50 text-indigo-600' : 'border-slate-200 text-slate-400']"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>{{ t('cash') }}</button><button type="button" @click="newAccount.type = 'Crypto'" :class="['p-3 rounded-xl border-2 text-xs font-bold uppercase transition-all flex flex-col items-center gap-1', newAccount.type === 'Crypto' ? 'border-indigo-500 bg-indigo-50 text-indigo-600' : 'border-slate-200 text-slate-400']"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>Crypto</button></div><input v-model="newAccount.name" type="text" :placeholder="t('accountNamePlaceholder')" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white"><div class="relative"><input v-model="newAccount.balance" type="text" inputmode="decimal" placeholder="0,00" required class="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-xl font-bold text-slate-800 dark:text-white"><span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">€</span></div><button type="submit" class="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl shadow-lg hover:bg-indigo-700 transition-colors">{{ t('create') }}</button></form></div></div>
    <div v-if="showCreateGoalModal" class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in"><div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl relative border border-white/10"><button @click="showCreateGoalModal = false" class="absolute top-6 right-6 text-slate-400 hover:text-slate-600">✕</button><h3 class="text-2xl font-black mb-8 text-slate-900 dark:text-white text-center">{{ isEditingGoal ? t('savings.editGoal') : t('savings.createGoal') }}</h3><form @submit.prevent="saveGoal" class="space-y-6"><div><label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('savings.goalName') }}</label><input v-model="newGoal.name" type="text" placeholder="Ej: Viaje a Japón" required class="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white outline-none focus:border-indigo-500 transition-colors"></div><div><label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('savings.targetAmount') }}</label><div class="relative"><input v-model="newGoal.target" @input="newGoal.target = newGoal.target.toString().replace(/[^0-9,.]/g, '')" type="text" inputmode="decimal" placeholder="0,00" required class="w-full pl-5 pr-12 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-bold text-xl text-slate-800 dark:text-white outline-none focus:border-indigo-500 transition-colors"><span class="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 font-bold">€</span></div></div><div><label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Icono</label><div class="flex gap-3 justify-center"><button type="button" v-for="icon in ['travel','car','home','gift','general']" :key="icon" @click="newGoal.icon = icon" :class="['w-12 h-12 rounded-xl flex items-center justify-center border-2 transition-all', newGoal.icon === icon ? 'border-indigo-500 bg-indigo-50 text-indigo-600' : 'border-slate-200 dark:border-slate-700 text-slate-400']"><svg v-if="icon === 'travel'" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg><svg v-else-if="icon === 'car'" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg><svg v-else-if="icon === 'home'" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg><svg v-else-if="icon === 'gift'" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path></svg><svg v-else class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg></button></div></div><button type="submit" class="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all">{{ isEditingGoal ? t('save') : t('create') }}</button></form></div></div>
    <div v-if="showGoalTransactionModal" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in"><div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl relative"><button @click="showGoalTransactionModal = false" class="absolute top-6 right-6 text-slate-400 hover:text-slate-600">✕</button><div class="text-center mb-6"><div class="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-500 mx-auto mb-4"><svg v-if="goalTxType === 'deposit'" class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg><svg v-else class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"></path></svg></div><h3 class="text-xl font-bold text-slate-900 dark:text-white">{{ goalTxType === 'deposit' ? t('deposit') : t('withdraw') }} {{ selectedGoal.name }}</h3></div><form @submit.prevent="handleGoalTransaction" class="space-y-6"><div class="relative"><label class="block text-xs font-bold text-slate-400 uppercase mb-2 text-center">{{ t('amount') }}</label><input v-model="goalTxAmount" type="number" step="0.01" required class="w-full text-center text-4xl font-mono font-black bg-transparent border-b-2 border-slate-200 dark:border-slate-700 focus:border-indigo-500 outline-none pb-2 text-slate-900 dark:text-white" placeholder="0.00"></div><div><label class="block text-xs font-bold text-slate-400 uppercase mb-2 text-center">{{ goalTxType === 'deposit' ? t('transfers.selectSource') : t('transfers.selectDest') }}</label><select v-model="selectedAccountForGoal" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold appearance-none text-center text-slate-800 dark:text-white"><option v-for="acc in accounts" :key="acc.id" :value="acc.id">{{ acc.name }} ({{ formatCurrency(acc.balance) }})</option></select></div><div v-if="goalTxType === 'deposit'" class="flex items-center justify-center gap-2"><input type="checkbox" id="periodic" v-model="isPeriodicGoal" class="w-4 h-4 text-indigo-600 rounded border-slate-300"><label for="periodic" class="text-sm font-bold text-slate-600 dark:text-slate-300">{{ t('periodic') }}</label></div><button type="submit" :class="['w-full py-4 text-white font-bold rounded-2xl shadow-lg transition-colors', goalTxType === 'deposit' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-red-500 hover:bg-red-600']">{{ t('confirm') }}</button></form></div></div>
    <div v-if="showDeleteGoalConfirm" class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in"><div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-center relative"><div class="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500 animate-bounce-small"><svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></div><h3 class="text-xl font-black text-slate-900 dark:text-white mb-2">¿Eliminar esta hucha?</h3><p class="text-sm text-slate-500 dark:text-slate-400 mb-8 font-medium">Estás a punto de borrar <span class="text-slate-900 dark:text-white font-bold">"{{ goalToDelete?.name }}"</span>. Esta acción no se puede deshacer.</p><div class="flex flex-col gap-3"><button @click="executeDeleteGoal" class="w-full py-4 bg-red-500 hover:bg-red-600 text-white font-bold rounded-2xl shadow-lg shadow-red-500/30 transition-all active:scale-[0.98]">SÍ, ELIMINAR</button><button @click="showDeleteGoalConfirm = false" class="w-full py-4 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-white font-bold rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">NO, CANCELAR</button></div></div></div>

    <Transition name="slide-fade"><div v-if="showNotification" class="fixed top-6 left-1/2 transform -translate-x-1/2 z-[200] w-full max-w-sm px-4"><div :class="['shadow-2xl rounded-2xl p-4 flex items-center gap-4 backdrop-blur-xl border border-white/10', notificationType === 'error' ? 'bg-red-500 text-white' : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900']"><div class="p-2 bg-white/20 rounded-full shrink-0"><svg v-if="notificationType !== 'error'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path></svg><svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M6 18L18 6M6 6l12 12"></path></svg></div><div class="flex-1"><h4 class="font-bold text-sm leading-tight">{{ notificationTitle }}</h4><p class="text-xs opacity-90 leading-tight mt-1">{{ notificationBody }}</p></div><button @click="showNotification = false" class="opacity-60 hover:opacity-100 transition-opacity">✕</button></div></div></Transition>

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { auth, db } from '../firebase';
import { signOut, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { doc, getDoc, collection, addDoc, onSnapshot, updateDoc, increment, deleteDoc, getDocs, query, orderBy, serverTimestamp } from 'firebase/firestore';
const router = useRouter();

// ================= ESTADO DE LA APP =================
const loading = ref(true);
const userData = ref({});
const supervisorData = ref(null); // NUEVO: Datos del Tutor
const currentTab = ref('dashboard');
const hideBalance = ref(false);
const showProfileMenu = ref(false);
const showLogoutConfirm = ref(false);
const showPasswordModal = ref(false);
const showActionModal = ref(null);
const isDarkMode = ref(false);
const currentLanguage = ref('es');
const pwdForm = ref({ current: '', new: '', confirm: '' });

// MENÚ MÓVIL
const isMobileMenuOpen = ref(false);

const closeDropdowns = () => { 
    if (showProfileMenu.value) showProfileMenu.value = false;
    if (openGoalMenuId.value) openGoalMenuId.value = null;
}

const closeMobileMenu = () => { isMobileMenuOpen.value = false; }
const selectTab = (id) => { currentTab.value = id; isMobileMenuOpen.value = false; }
// Función para ir a Configuración desde el Avatar
const goToSettings = () => {
    currentTab.value = 'profile'; // Cambia la vista principal a Configuración
    showProfileMenu.value = false; // Cierra el menú desplegable
    isMobileMenuOpen.value = false; // Cierra el menú móvil si está abierto
};
// Listas de Datos
const accounts = ref([]);        
const transactions = ref([]);    
const savingsGoals = ref([]);    
const reminders = ref([]);
const favoriteContacts = ref([]);
// --- VARIABLES QUE FALTABAN PARA MOVIMIENTOS ---
const searchQuery = ref('');
const filterType = ref('all');
const filterDateStart = ref('');

// Función para abrir el detalle (usa la misma modal que ya tienes)
const openTransactionDetail = (tx) => {
    openTransactionModal(tx);
};
// Modales
const showAddAccountModal = ref(false);
const showCreateGoalModal = ref(false);
const showGoalTransactionModal = ref(false);
const showReminderModal = ref(false);
const showGlobalMenu = ref(false);
const showTransactionModal = ref(false);
const showDeleteGoalConfirm = ref(false);

const openWalletType = ref(null);
const openGoalMenuId = ref(null);
const goalToDelete = ref(null);

// Formularios
const newAccount = ref({ name: '', type: 'Banco', balance: '' });
const isEditing = ref(false);
const editingAccountId = ref(null);
const newGoal = ref({ name: '', target: '', icon: 'general' });
const isEditingGoal = ref(false);
const editingGoalId = ref(null);
const newReminder = ref({ title: '', time: '' });
const exchangeAmount = ref('');
const exchangeResult = ref('0.00');
const exchangeFrom = ref('EUR');
const exchangeTo = ref('USD');
const actionAmount = ref('');
const actionConcept = ref('');
const payMode = ref('now');
const paymentDay = ref('');

const selectedGoal = ref(null);
const selectedAccountForMenu = ref(null);
const goalTxType = ref('deposit'); 
const goalTxAmount = ref('');
const selectedAccountForGoal = ref('');
const isPeriodicGoal = ref(false);

const currentCalendarDate = ref(new Date());
const selectedDateForReminder = ref(null);

const showNotification = ref(false);
const notificationTitle = ref('');
const notificationBody = ref('');
const notificationType = ref('success');

const transactionForm = ref({ 
    id: null,
    type: 'expense', 
    amount: '', 
    title: '', 
    category: 'general', 
    accountId: '', 
    date: new Date().toISOString().split('T')[0] 
});

const transferTab = ref('new'); 
const saveContact = ref(false);
const transferData = ref({ fromAccount: '', recipient: '', iban: '', amount: '' });
const ownTransferData = ref({ from: '', to: '', amount: '' });

// DICCIONARIO
const texts = {
  es: {
    menu: { dashboard: 'Resumen', accounts: 'Cuentas', movements: 'Movimientos', transfers: 'Transferencias', savings: 'Ahorro', invest: 'Inversión', profile: 'Configuración' },
    welcomeBack: 'Bienvenido de nuevo',
    logout: 'Salir', cancel: 'Cancelar', confirm: 'Confirmar', save: 'Guardar', create: 'Crear', edit: 'Editar', delete: 'Eliminar', updateBtn: 'Actualizar',
    totalBalance: 'Patrimonio Total', activeAccounts: 'Cuentas activas', recentActivity: 'Actividad Reciente', noMovements: 'No hay movimientos recientes.', familySummary: 'Resumen Familiar',
    newAccount: 'Nueva Cuenta', accountNamePlaceholder: 'Nombre (ej. Principal)', bank: 'Banco', cash: 'Efectivo', empty: 'Vacío', currentBalance: 'Saldo Actual', accCreated: 'Cuenta creada correctamente.', changesSaved: 'Cambios guardados.', accountDeleted: 'Cuenta eliminada.', cannotDelete: 'No se pudo eliminar la cuenta.',
    searchPlaceholder: 'Buscar movimientos...', income: 'Ingresos', expense: 'Gastos', newMovement: 'Nuevo Movimiento', editMovement: 'Editar Movimiento', concept: 'Concepto', conceptPlaceholder: 'Ej: Cena, Regalo...', date: 'Fecha', account: 'Cuenta',
    transfers: { new: 'Nuevo Destinatario', contacts: 'Favoritos', own: 'Entre mis cuentas', selectSource: 'Cuenta de Origen', selectDest: 'Cuenta de Destino', name: 'Beneficiario', iban: 'IBAN / Cuenta', saveContact: 'Guardar como favorito' },
    actions: { transfer: 'Transferir', pay: 'Pagar', exchange: 'Cambio' }, amount: 'Cantidad', sent: 'Enviar', payNow: 'Pagar Ahora', periodic: 'Periódico', schedulePay: 'Programar Pago', frequency: 'Frecuencia', weekly: 'Semanal', monthly: 'Mensual', day: 'Día', recipient: 'Destinatario', calcInfo: 'Tasa de cambio informativa (aprox.)',
    savings: { title: 'Mis Huchas', streak: 'Racha de depósitos', streakDesc: '¡Tu mejor racha hasta ahora!', savedMonth: 'Ahorrado este mes', lastDeposit: 'Último depósito', leftMilestone: 'para el siguiente hito', create: 'Crear Hucha', createGoal: 'Nueva Hucha', editGoal: 'Editar Meta', goalName: 'Nombre de la meta', targetAmount: 'Objetivo (€)', deposit: 'Ingresar', withdraw: 'Retirar', confirm: 'Confirmar' },
    settingsTitle: 'Configuración', familyManagement: 'Gestión Familiar', familyDesc: 'Controla las cuentas de los menores.', codeDesc: 'Genera un código para vincular dispositivo.', linkNew: 'Generar', accessCode: 'CÓDIGO DE ACCESO', appearanceLang: 'Apariencia e Idioma', language: 'Idioma', darkMode: 'Modo Oscuro', securityTitle: 'Seguridad', emailLabel: 'Correo Electrónico', passwordLabel: 'Contraseña', changePassTitle: 'Cambiar Contraseña', currPass: 'Contraseña Actual', newPass: 'Nueva Contraseña', confirmPass: 'Confirmar', logoutTitle: '¿Cerrar sesión?', logoutDesc: 'Tendrás que volver a ingresar tus credenciales.', logoutConfirm: 'SÍ, SALIR', logoutCancel: 'NO, VOLVER', reminders: 'Recordatorios', noReminders: 'No hay recordatorios para hoy.', addReminder: 'Añadir Recordatorio', reminderTitle: 'Título (ej. Pagar Netflix)', reminderAdded: 'Recordatorio añadido.'
  },
  en: {
    menu: { dashboard: 'Overview', accounts: 'Accounts', movements: 'Transactions', transfers: 'Transfers', savings: 'Savings', invest: 'Invest', profile: 'Settings' },
    welcomeBack: 'Welcome back', logout: 'Log Out', cancel: 'Cancel', confirm: 'Confirm', save: 'Save', create: 'Create', edit: 'Edit', delete: 'Delete', updateBtn: 'Update',
    totalBalance: 'Total Balance', activeAccounts: 'Active accounts', recentActivity: 'Recent Activity', noMovements: 'No recent transactions.', familySummary: 'Family Overview',
    newAccount: 'New Account', accountNamePlaceholder: 'Name (e.g. Main)', bank: 'Bank', cash: 'Cash', empty: 'Empty', currentBalance: 'Current Balance', accCreated: 'Account created successfully.', changesSaved: 'Changes saved.', accountDeleted: 'Account deleted.', cannotDelete: 'Could not delete account.',
    searchPlaceholder: 'Search transactions...', income: 'Income', expense: 'Expense', newMovement: 'New Transaction', editMovement: 'Edit Transaction', concept: 'Concept', conceptPlaceholder: 'Ex: Dinner, Gift...', date: 'Date', account: 'Account',
    transfers: { new: 'New Recipient', contacts: 'Favorites', own: 'Between my accounts', selectSource: 'From Account', selectDest: 'To Account', name: 'Beneficiary', iban: 'IBAN / Account', saveContact: 'Save as favorite' },
    actions: { transfer: 'Transfer', pay: 'Pay', exchange: 'Exchange' }, amount: 'Amount', sent: 'Send', payNow: 'Pay Now', periodic: 'Recurring', schedulePay: 'Schedule Pay', frequency: 'Frequency', weekly: 'Weekly', monthly: 'Monthly', day: 'Day', recipient: 'Recipient', calcInfo: 'Indicative exchange rate (approx.)',
    savings: { title: 'My Goals', streak: 'Deposit streak', streakDesc: 'Your best streak so far!', savedMonth: 'Saved this month', lastDeposit: 'Last deposit', leftMilestone: 'left to next milestone', create: 'Create Goal', createGoal: 'New Goal', editGoal: 'Edit Goal', goalName: 'Goal Name', targetAmount: 'Target Amount', deposit: 'Deposit', withdraw: 'Withdraw', confirm: 'Confirm' },
    settingsTitle: 'Settings', familyManagement: 'Family Management', familyDesc: 'Manage minor accounts.', codeDesc: 'Generate code to link device.', linkNew: 'Generate', accessCode: 'ACCESS CODE', appearanceLang: 'Appearance & Language', language: 'Language', darkMode: 'Dark Mode', securityTitle: 'Security', emailLabel: 'Email Address', passwordLabel: 'Password', changePassTitle: 'Change Password', currPass: 'Current Password', newPass: 'New Password', confirmPass: 'Confirm', logoutTitle: 'Log Out?', logoutDesc: 'You will need to sign in again.', logoutConfirm: 'YES, EXIT', logoutCancel: 'NO, RETURN', reminders: 'Reminders', noReminders: 'No reminders for today.', addReminder: 'Add Reminder', reminderTitle: 'Title (e.g. Pay Netflix)', reminderAdded: 'Reminder added.'
  },
  pt: {
    menu: { dashboard: 'Resumo', accounts: 'Contas', movements: 'Transações', transfers: 'Transferências', savings: 'Poupança', invest: 'Investimentos', profile: 'Configurações' },
    welcomeBack: 'Bem-vindo de volta', logout: 'Sair', cancel: 'Cancelar', confirm: 'Confirmar', save: 'Salvar', create: 'Criar', edit: 'Editar', delete: 'Excluir', updateBtn: 'Atualizar',
    totalBalance: 'Patrimônio Total', activeAccounts: 'Contas ativas', recentActivity: 'Atividade Recente', noMovements: 'Sem movimentos recentes.', familySummary: 'Resumo Familiar',
    newAccount: 'Nova Conta', accountNamePlaceholder: 'Nome (ex. Principal)', bank: 'Banco', cash: 'Dinheiro', empty: 'Vazio', currentBalance: 'Saldo Atual', accCreated: 'Conta criada com sucesso.', changesSaved: 'Alterações salvas.', accountDeleted: 'Conta excluída.', cannotDelete: 'Não foi possível excluir.',
    searchPlaceholder: 'Buscar transações...', income: 'Receitas', expense: 'Despesas', newMovement: 'Novo Movimento', editMovement: 'Editar Movimento', concept: 'Conceito', conceptPlaceholder: 'Ex: Jantar, Presente...', date: 'Data', account: 'Conta',
    transfers: { new: 'Novo Destinatário', contacts: 'Favoritos', own: 'Entre minhas contas', selectSource: 'Da Conta', selectDest: 'Para Conta', name: 'Beneficiário', iban: 'IBAN / Conta', saveContact: 'Salvar como favorito' },
    actions: { transfer: 'Transferir', pay: 'Pagar', exchange: 'Câmbio' }, amount: 'Valor', sent: 'Enviar', payNow: 'Pagar Agora', periodic: 'Recorrente', schedulePay: 'Agendar Pagamento', frequency: 'Frequência', weekly: 'Semanal', monthly: 'Mensual', day: 'Dia', recipient: 'Destinatário', calcInfo: 'Taxa de câmbio informativa (aprox.)',
    savings: { title: 'Minhas Metas', streak: 'Sequência de depósitos', streakDesc: 'Sua melhor sequência!', savedMonth: 'Salvo este mês', lastDeposit: 'Último depósito', leftMilestone: 'para o próximo marco', create: 'Criar Meta', createGoal: 'Nova Meta', editGoal: 'Editar Meta', goalName: 'Nome da Meta', targetAmount: 'Objetivo', deposit: 'Depositar', withdraw: 'Sacar', confirm: 'Confirmar' },
    settingsTitle: 'Configurações', familyManagement: 'Gestão Familiar', familyDesc: 'Gerenciar contas de menores.', codeDesc: 'Gerar código para vincular.', linkNew: 'Gerar', accessCode: 'CÓDIGO DE ACESSO', appearanceLang: 'Aparência e Idioma', language: 'Idioma', darkMode: 'Modo Escuro', securityTitle: 'Segurança', emailLabel: 'E-mail', passwordLabel: 'Senha', changePassTitle: 'Mudar Senha', currPass: 'Senha Atual', newPass: 'Nova Senha', confirmPass: 'Confirmar', logoutTitle: 'Sair?', logoutDesc: 'Você precisará fazer login novamente.', logoutConfirm: 'SIM, SAIR', logoutCancel: 'NÃO, VOLTAR', reminders: 'Lembretes', noReminders: 'Sem lembretes hoje.', addReminder: 'Adicionar', reminderTitle: 'Título (ex. Pagar Netflix)', reminderAdded: 'Lembrete adicionado.'
  }
};

// MENÚ (Con Configuración)
const menuItems = computed(() => [
    { id: 'dashboard', label: t('menu.dashboard') },
    { id: 'accounts', label: t('menu.accounts') },
    { id: 'movements', label: t('menu.movements') },
    { id: 'transfers', label: t('menu.transfers') },
    { id: 'savings', label: t('menu.savings') },
]);

// CÁLCULOS
const totalNetWorth = computed(() => {
    const accTotal = accounts.value.reduce((sum, acc) => sum + (parseFloat(acc.balance) || 0), 0);
    const goalsTotal = savingsGoals.value.reduce((sum, goal) => sum + (parseFloat(goal.current) || 0), 0);
    return accTotal + goalsTotal;
});

// IBAN FICTICIO (COMPUTED)
const userIBAN = computed(() => {
    return "ES21 1465 0100 72 2030876293"; // Mismo que el adulto
});

const totalSavedInGoals = computed(() => {
    return savingsGoals.value.reduce((sum, goal) => sum + (isNaN(parseFloat(goal.current)) ? 0 : Math.max(0, parseFloat(goal.current))), 0);
});

const savedThisMonth = computed(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    return transactions.value.filter(t => {
        const d = t.date.toDate ? t.date.toDate() : new Date(t.date);
        return t.type === 'expense' && (t.category === 'savings' || t.title.toLowerCase().includes('ahorro')) && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    }).reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
});

const lastDepositAmount = computed(() => {
    const last = transactions.value.find(t => t.type === 'expense' && (t.category === 'savings' || t.title.toLowerCase().includes('ahorro')));
    return last ? Math.abs(parseFloat(last.amount)) : 0;
});

const allActiveMilestones = computed(() => {
    return savingsGoals.value
        .map(g => {
            const current = Math.max(0, parseFloat(g.current) || 0);
            const target = parseFloat(g.target) || 1;
            return { 
                ...g, current, target,
                percentage: Math.min((current / target) * 100, 100),
                remaining: Math.max(0, target - current)
            };
        })
        .filter(g => g.percentage < 100).sort((a, b) => a.percentage - b.percentage);
});

const savingStreak = computed(() => { return userData.value.streak || (transactions.value.length > 0 ? 1 : 0); });

const daysOfWeek = computed(() => ['L', 'M', 'X', 'J', 'V', 'S', 'D']);
const startDayOfWeek = computed(() => { const d = new Date(currentCalendarDate.value.getFullYear(), currentCalendarDate.value.getMonth(), 1); let day = d.getDay(); return day === 0 ? 6 : day - 1; });
const daysInMonth = computed(() => { return new Date(currentCalendarDate.value.getFullYear(), currentCalendarDate.value.getMonth() + 1, 0).getDate(); });
const calendarMonthName = computed(() => { return currentCalendarDate.value.toLocaleString(currentLanguage.value === 'es' ? 'es-ES' : currentLanguage.value === 'en' ? 'en-US' : 'pt-BR', { month: 'long' }); });
const calendarYear = computed(() => currentCalendarDate.value.getFullYear());
const dayReminders = computed(() => { if (!selectedDateForReminder.value) return []; return reminders.value.filter(r => r.day === selectedDateForReminder.value && r.month === currentCalendarDate.value.getMonth() && r.year === currentCalendarDate.value.getFullYear()).sort((a, b) => a.time.localeCompare(b.time)); });

const filteredTransactions = computed(() => {
    let filtered = transactions.value;
    if (searchQuery.value) { const query = searchQuery.value.toLowerCase(); filtered = filtered.filter(t => t.title.toLowerCase().includes(query)); }
    if (filterType.value !== 'all') { filtered = filtered.filter(t => t.type === filterType.value); }
    if (filterDateStart.value) { filtered = filtered.filter(t => t.date === filterDateStart.value); }
    return filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
});

// FUNCIONES AUXILIARES
const t = (key) => { const keys = key.split('.'); let val = texts[currentLanguage.value] || texts['es']; keys.forEach(k => { val = val ? val[k] : key }); return val || key; };
const formatCurrency = (val) => { const currency = currentLanguage.value === 'en' ? 'USD' : 'EUR'; const locale = currentLanguage.value === 'en' ? 'en-US' : 'es-ES'; return new Intl.NumberFormat(locale, { style: 'currency', currency: currency }).format(val || 0); };
const getInitials = (name) => name ? name.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase() : '??';
const formatDate = (dateInput) => { if (!dateInput) return ''; const d = dateInput.toDate ? dateInput.toDate() : new Date(dateInput); return d.toLocaleDateString(); };
const getAccountName = (id) => accounts.value.find(a => a.id === id)?.name || 'Cuenta Externa';
const getAccountsByType = (type) => accounts.value.filter(acc => acc.type === type);
const triggerNotification = (title, body, type = 'success') => { notificationTitle.value = title; notificationBody.value = body; notificationType.value = type; showNotification.value = true; setTimeout(() => showNotification.value = false, 4000); };
const changeMonth = (delta) => { const newDate = new Date(currentCalendarDate.value); newDate.setMonth(newDate.getMonth() + delta); currentCalendarDate.value = newDate; };
const isToday = (day) => { const today = new Date(); return day === today.getDate() && currentCalendarDate.value.getMonth() === today.getMonth() && currentCalendarDate.value.getFullYear() === today.getFullYear(); };
const hasReminder = (day) => { return reminders.value.some(r => r.day === day && r.month === currentCalendarDate.value.getMonth() && r.year === currentCalendarDate.value.getFullYear()); };
const changeLanguage = (lang) => { currentLanguage.value = lang; };

// ACCIONES
const openActionModal = (type) => { showActionModal.value = type; transferData.value = { fromAccount: '', recipient: '', iban: '', amount: '' }; exchangeAmount.value = ''; exchangeResult.value = '0.00'; actionAmount.value = ''; actionConcept.value = ''; };
const handlePayment = async () => { if (!actionAmount.value) return; triggerNotification('Operación simulada', 'Pago realizado correctamente'); showActionModal.value = null; };
const calculateExchange = () => { if (!exchangeAmount.value) { exchangeResult.value = '0.00'; return; } const amount = parseFloat(exchangeAmount.value); let rate = 1; if (exchangeFrom.value === 'EUR' && exchangeTo.value === 'USD') rate = 1.10; else if (exchangeFrom.value === 'USD' && exchangeTo.value === 'EUR') rate = 0.92; else if (exchangeFrom.value === 'EUR' && exchangeTo.value === 'GBP') rate = 0.85; exchangeResult.value = (amount * rate).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
const openReminderModal = (day) => { selectedDateForReminder.value = day; newReminder.value = { title: '', time: '' }; showReminderModal.value = true; };
const openCreateAccountModal = () => { isEditing.value = false; newAccount.value = { name: '', type: 'Banco', balance: '' }; showAddAccountModal.value = true; };
const openEditModal = (acc) => { isEditing.value = true; editingAccountId.value = acc.id; newAccount.value = { ...acc }; showGlobalMenu.value = false; showAddAccountModal.value = true; };
const openGlobalMenu = (acc) => { selectedAccountForMenu.value = acc; showGlobalMenu.value = true; };
const createAccount = async () => { if (!newAccount.value.name || !newAccount.value.balance) return; let balanceString = newAccount.value.balance.toString().replace(',', '.'); const balanceFinal = parseFloat(balanceString); if (isNaN(balanceFinal)) { triggerNotification('Error', 'Importe no válido', 'error'); return; } try { if (isEditing.value) { await updateDoc(doc(db, "users", auth.currentUser.uid, "accounts", editingAccountId.value), { name: newAccount.value.name, type: newAccount.value.type, balance: balanceFinal }); triggerNotification('Actualizado', t('changesSaved')); } else { await addDoc(collection(db, "users", auth.currentUser.uid, "accounts"), { name: newAccount.value.name, type: newAccount.value.type, balance: balanceFinal, createdAt: new Date() }); triggerNotification('Creado', t('accCreated')); } showAddAccountModal.value = false; newAccount.value = { name: '', type: 'Banco', balance: '' }; } catch (e) { console.error(e); triggerNotification('Error', 'No se pudo guardar la cuenta', 'error'); } };
const confirmDelete = async (acc) => { if (!acc) return; try { await deleteDoc(doc(db, "users", auth.currentUser.uid, "accounts", acc.id)); triggerNotification('Eliminado', t('accountDeleted')); } catch (e) { triggerNotification('Error', t('cannotDelete'), 'error'); } showGlobalMenu.value = false; };

// HUCHAS (CRUD Completo)
const openCreateGoalModal = () => { isEditingGoal.value = false; editingGoalId.value = null; newGoal.value = { name: '', target: '', icon: 'general' }; showCreateGoalModal.value = true; };
const openEditGoalModal = (goal) => { isEditingGoal.value = true; editingGoalId.value = goal.id; newGoal.value = { name: goal.name, target: goal.target.toString().replace('.', ','), icon: goal.icon }; showCreateGoalModal.value = true; };
const saveGoal = async () => { if (!newGoal.value.name || !newGoal.value.target) { triggerNotification('Faltan datos', 'Pon un nombre y objetivo.', 'error'); return; } let targetString = newGoal.value.target.toString().replace(',', '.'); const targetVal = parseFloat(targetString); if (isNaN(targetVal) || targetVal <= 0) { triggerNotification('Error', 'Objetivo inválido', 'error'); return; } try { if (isEditingGoal.value) { await updateDoc(doc(db, "users", auth.currentUser.uid, "savingsGoals", editingGoalId.value), { name: newGoal.value.name, target: targetVal, icon: newGoal.value.icon }); triggerNotification('Actualizado', 'Meta modificada correctamente'); } else { await addDoc(collection(db, "users", auth.currentUser.uid, "savingsGoals"), { name: newGoal.value.name, target: targetVal, current: 0, icon: newGoal.value.icon || 'general', createdAt: new Date().toISOString() }); triggerNotification('Éxito', 'Hucha creada correctamente'); } showCreateGoalModal.value = false; newGoal.value = { name: '', target: '', icon: 'general' }; } catch (e) { console.error(e); triggerNotification('Error', 'No se pudo guardar', 'error'); } };
const toggleGoalMenu = (id) => { openGoalMenuId.value = openGoalMenuId.value === id ? null : id; };
const confirmDeleteGoal = (goal) => { goalToDelete.value = goal; showDeleteGoalConfirm.value = true; openGoalMenuId.value = null; };
const executeDeleteGoal = async () => { if (!goalToDelete.value) return; try { await deleteDoc(doc(db, "users", auth.currentUser.uid, "savingsGoals", goalToDelete.value.id)); triggerNotification('Eliminado', 'La hucha ha sido eliminada'); } catch (e) { console.error(e); triggerNotification('Error', 'No se pudo eliminar', 'error'); } finally { showDeleteGoalConfirm.value = false; goalToDelete.value = null; } };
const openGoalModal = (goal, type) => { selectedGoal.value = goal; goalTxType.value = type; goalTxAmount.value = ''; selectedAccountForGoal.value = accounts.value[0]?.id || ''; showGoalTransactionModal.value = true; };

const handleGoalTransaction = async () => { let rawAmount = goalTxAmount.value.toString().replace(',', '.'); const amount = Math.abs(parseFloat(rawAmount)); if (isNaN(amount) || amount <= 0) { triggerNotification('Error', 'Importe incorrecto', 'error'); return; } const userUid = auth.currentUser.uid; const accId = selectedAccountForGoal.value; const goalId = selectedGoal.value.id; const acc = accounts.value.find(a => a.id === accId); const currentGoalBalance = Math.max(0, parseFloat(selectedGoal.value.current) || 0); try { if (goalTxType.value === 'deposit') { if (acc.balance < amount) { triggerNotification('Error', 'No tienes saldo en el banco', 'error'); return; } await updateDoc(doc(db, "users", userUid, "accounts", accId), { balance: increment(-amount) }); await updateDoc(doc(db, "users", userUid, "savingsGoals", goalId), { current: increment(amount) }); const goalIndex = savingsGoals.value.findIndex(g => g.id === goalId); if (goalIndex !== -1) { savingsGoals.value[goalIndex].current = currentGoalBalance + amount; } await addDoc(collection(db, "users", userUid, "transactions"), { title: `Ahorro: ${selectedGoal.value.name}`, amount: amount, type: 'expense', category: 'savings', accountId: accId, date: new Date().toISOString(), createdAt: new Date() }); if (currentGoalBalance + amount >= parseFloat(selectedGoal.value.target)) { triggerNotification('¡OBJETIVO CONSEGUIDO! 🏆', `Has completado la meta: ${selectedGoal.value.name}`, 'success'); } else { triggerNotification('Ahorrado', 'Dinero movido a la hucha'); } } else { if (currentGoalBalance < amount) { triggerNotification('Error', 'No puedes retirar más de lo que tienes', 'error'); return; } await updateDoc(doc(db, "users", userUid, "savingsGoals", goalId), { current: increment(-amount) }); await updateDoc(doc(db, "users", userUid, "accounts", accId), { balance: increment(amount) }); const goalIndex = savingsGoals.value.findIndex(g => g.id === goalId); if (goalIndex !== -1) { savingsGoals.value[goalIndex].current = Math.max(0, currentGoalBalance - amount); } await addDoc(collection(db, "users", userUid, "transactions"), { title: `Retiro Hucha: ${selectedGoal.value.name}`, amount: amount, type: 'income', category: 'savings_withdrawal', accountId: accId, date: new Date().toISOString(), createdAt: new Date() }); triggerNotification('Retirado', 'Dinero devuelto a tu cuenta'); } showGoalTransactionModal.value = false; goalTxAmount.value = ''; } catch (e) { console.error(e); triggerNotification('Error', 'Falló la operación', 'error'); } };

// MOVIMIENTOS
const openTransactionModal = (tx = null) => { if (tx) { transactionForm.value = { ...tx, amount: tx.amount.toString().replace('.', ','), date: typeof tx.date === 'string' ? tx.date : new Date(tx.date.seconds * 1000).toISOString().split('T')[0] }; } else { const defaultAcc = accounts.value.find(a => !a.isDisabled && a.type !== 'Hucha'); transactionForm.value = { id: null, type: 'expense', amount: '', title: '', category: 'general', accountId: defaultAcc ? defaultAcc.id : '', date: new Date().toISOString().split('T')[0] }; } showTransactionModal.value = true; };
const saveTransaction = async () => { if (!transactionForm.value.amount || !transactionForm.value.accountId || !transactionForm.value.title) { triggerNotification('Error', 'Rellena importe, concepto y cuenta', 'error'); return; } let amountString = transactionForm.value.amount.toString().replace(',', '.'); const amountVal = parseFloat(amountString); if (isNaN(amountVal) || amountVal <= 0) { triggerNotification('Error', 'Importe no válido', 'error'); return; } const isIncome = transactionForm.value.type === 'income'; const incrementAmount = isIncome ? amountVal : -amountVal; try { await addDoc(collection(db, "users", auth.currentUser.uid, "transactions"), { type: transactionForm.value.type, amount: amountVal, title: transactionForm.value.title, category: transactionForm.value.category || 'general', accountId: transactionForm.value.accountId, date: transactionForm.value.date, createdAt: new Date() }); await updateDoc(doc(db, "users", auth.currentUser.uid, "accounts", transactionForm.value.accountId), { balance: increment(incrementAmount) }); showTransactionModal.value = false; triggerNotification('Éxito', 'Movimiento guardado correctamente'); } catch (e) { console.error(e); triggerNotification('Error', 'No se pudo guardar', 'error'); } };

// TRANSFERENCIAS
const fetchContacts = async () => { if (!auth.currentUser) return; try { const q = query(collection(db, "users", auth.currentUser.uid, "contacts"), orderBy('createdAt', 'desc')); const querySnapshot = await getDocs(q); favoriteContacts.value = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })); } catch (e) { console.error("Error cargando contactos:", e); } };
const executeTransfer = async () => { let amountVal = 0; let fromId = ''; let toId = ''; let title = ''; if (transferTab.value === 'own') { if (!ownTransferData.value.from || !ownTransferData.value.to || !ownTransferData.value.amount) { triggerNotification('Error', 'Completa todos los campos', 'error'); return; } if (ownTransferData.value.from === ownTransferData.value.to) { triggerNotification('Error', 'Las cuentas deben ser distintas', 'error'); return; } amountVal = parseFloat(ownTransferData.value.amount.replace(',', '.')); fromId = ownTransferData.value.from; toId = ownTransferData.value.to; const toAccountName = accounts.value.find(a => a.id === toId)?.name; title = `Traspaso a ${toAccountName}`; } else { 
    // NUEVA LÓGICA SOLO IBAN
    if (!transferData.value.fromAccount || !transferData.value.amount || !transferData.value.iban) { triggerNotification('Error', 'Faltan datos (IBAN o Cantidad)', 'error'); return; } amountVal = parseFloat(transferData.value.amount.toString().replace(',', '.')); fromId = transferData.value.fromAccount; const formattedIban = transferData.value.iban.toUpperCase(); title = `Transf. a ${formattedIban}`; } 
    const fromAcc = accounts.value.find(a => a.id === fromId); if (!fromAcc || fromAcc.balance < amountVal) { triggerNotification('Error', 'Saldo insuficiente', 'error'); return; } try { const uid = auth.currentUser.uid; await updateDoc(doc(db, "users", uid, "accounts", fromId), { balance: increment(-amountVal) }); await addDoc(collection(db, "users", uid, "transactions"), { title: title, amount: amountVal, type: 'expense', category: 'transfers', accountId: fromId, date: new Date().toISOString(), createdAt: new Date() }); if (transferTab.value === 'own') { await updateDoc(doc(db, "users", uid, "accounts", toId), { balance: increment(amountVal) }); const fromAccountName = accounts.value.find(a => a.id === fromId)?.name; await addDoc(collection(db, "users", uid, "transactions"), { title: `Traspaso desde ${fromAccountName}`, amount: amountVal, type: 'income', category: 'transfers', accountId: toId, date: new Date().toISOString(), createdAt: new Date() }); } 
    // GUARDAR CONTACTO
    if (transferTab.value === 'new' && saveContact.value) { const contactName = transferData.value.recipient || transferData.value.iban; const colors = ['bg-pink-500', 'bg-indigo-500', 'bg-orange-500', 'bg-emerald-500', 'bg-blue-500']; await addDoc(collection(db, "users", uid, "contacts"), { name: contactName, iban: transferData.value.iban, initials: getInitials(contactName), color: colors[Math.floor(Math.random() * colors.length)], createdAt: serverTimestamp() }); fetchContacts(); triggerNotification('Guardado', 'Añadido a favoritos'); } triggerNotification('Éxito', 'Transferencia enviada correctamente'); showActionModal.value = null; transferData.value = { fromAccount: '', recipient: '', iban: '', amount: '' }; ownTransferData.value = { from: '', to: '', amount: '' }; saveContact.value = false; } catch (e) { console.error(e); triggerNotification('Error', 'Falló la operación', 'error'); } };
const loadContact = (contact) => { transferTab.value = 'new'; transferData.value.recipient = contact.name; transferData.value.iban = contact.iban; };

// RECORDATORIOS
const addReminder = async () => { if (!newReminder.value.title || !newReminder.value.time) return; try { await addDoc(collection(db, "users", auth.currentUser.uid, "reminders"), { title: newReminder.value.title, time: newReminder.value.time, day: selectedDateForReminder.value, month: currentCalendarDate.value.getMonth(), year: currentCalendarDate.value.getFullYear(), createdAt: new Date() }); triggerNotification('Recordatorio', 'Añadido al calendario'); newReminder.value = { title: '', time: '' }; } catch (e) { console.error(e); } };
const deleteReminder = async (id) => { try { await deleteDoc(doc(db, "users", auth.currentUser.uid, "reminders", id)); triggerNotification('Borrado', 'Recordatorio eliminado'); } catch(e) { console.error(e); } };

// CONFIG Y SESIÓN
const toggleTheme = () => { isDarkMode.value = !isDarkMode.value; if (isDarkMode.value) { document.documentElement.classList.add('dark'); localStorage.setItem('theme', 'dark'); } else { document.documentElement.classList.remove('dark'); localStorage.setItem('theme', 'light'); } };
const changePassword = async () => { if (pwdForm.value.new !== pwdForm.value.confirm) { triggerNotification('Error', 'Las contraseñas no coinciden', 'error'); return; } const user = auth.currentUser; const credential = EmailAuthProvider.credential(user.email, pwdForm.value.current); try { await reauthenticateWithCredential(user, credential); await updatePassword(user, pwdForm.value.new); triggerNotification('Éxito', 'Contraseña actualizada'); showPasswordModal.value = false; pwdForm.value = { current: '', new: '', confirm: '' }; } catch (error) { triggerNotification('Error', 'No se pudo cambiar la contraseña', 'error'); } };
const logout = async () => { await signOut(auth); router.push('/'); };

// CARGAR TUTOR
const fetchSupervisor = async () => {
    if (!userData.value.supervisorUid) return;
    try {
        const supDoc = await getDoc(doc(db, "users", userData.value.supervisorUid));
        if (supDoc.exists()) {
            supervisorData.value = supDoc.data();
        }
    } catch (e) { console.error("Error al cargar tutor", e); }
};

// ON MOUNTED
onMounted(async () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        isDarkMode.value = true;
        document.documentElement.classList.add('dark');
    }

    auth.onAuthStateChanged(async (user) => {
        if (user) {
            try {
                const docSnap = await getDoc(doc(db, "users", user.uid));
                if (docSnap.exists()) {
                    userData.value = docSnap.data();
                    // CARGAR TUTOR SI EXISTE
                    fetchSupervisor();
                }

                onSnapshot(collection(db, "users", user.uid, "accounts"), (snap) => { accounts.value = snap.docs.map(d => ({ id: d.id, ...d.data() })); });
                onSnapshot(collection(db, "users", user.uid, "transactions"), (snap) => { const list = snap.docs.map(d => ({ id: d.id, ...d.data() })); transactions.value = list.sort((a, b) => new Date(b.date) - new Date(a.date)); });
                onSnapshot(collection(db, "users", user.uid, "savingsGoals"), (snap) => { savingsGoals.value = snap.docs.map(d => ({ id: d.id, ...d.data(), current: parseFloat(d.data().current) || 0 })); });
                onSnapshot(collection(db, "users", user.uid, "reminders"), (snap) => { reminders.value = snap.docs.map(d => ({ id: d.id, ...d.data() })); });
                onSnapshot(collection(db, "users", user.uid, "contacts"), (snap) => { favoriteContacts.value = snap.docs.map(d => ({ id: d.id, ...d.data() })); });

            } catch (e) {
                console.error("Error cargando datos:", e);
            } finally {
                loading.value = false;
            }
        } else {
            router.push('/');
        }
    });
});
</script>

<style scoped>
.animate-fade-in { animation: fadeIn 0.5s ease-out forwards; }
.animate-fade-in-up { animation: fadeInUp 0.4s ease-out forwards; }
.slide-fade-enter-active, .slide-fade-leave-active { transition: all 0.4s ease; }
.slide-fade-enter-from, .slide-fade-leave-to { transform: translateX(-50%) translateY(-20px); opacity: 0; }
.perspective-1000 { perspective: 1000px; }
.animate-ping { animation: ping 1s cubic-bezier(0, 0, 0.2, 1) infinite; }
.animate-bounce-small { animation: bounceSmall 1.5s infinite; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
@keyframes bounceSmall { 0%, 100% { transform: translateY(-5%); } 50% { transform: translateY(0); } }
@keyframes ping { 75%, 100% { transform: scale(2); opacity: 0; } }
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
.pb-safe { padding-bottom: env(safe-area-inset-bottom); }
</style>