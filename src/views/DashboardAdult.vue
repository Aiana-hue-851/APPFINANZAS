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
                    <button type="button" @click="transactionForm.type = 'expense'" :class="['flex-1 py-3 text-sm font-bold rounded-lg transition-all', transactionForm.type === 'expense' ? 'bg-white dark:bg-slate-700 shadow text-red-500' : 'text-slate-400']">
                        {{ t('expense') }}
                    </button>
                    <button type="button" @click="transactionForm.type = 'income'" :class="['flex-1 py-3 text-sm font-bold rounded-lg transition-all', transactionForm.type === 'income' ? 'bg-white dark:bg-slate-700 shadow text-emerald-500' : 'text-slate-400']">
                        {{ t('income') }}
                    </button>
                </div>

                <div class="relative text-center">
                    <span class="absolute left-8 top-1/2 -translate-y-1/2 text-slate-400 font-light text-3xl">€</span>
                    
                    <input v-model="transactionForm.amount" 
                           @input="transactionForm.amount = transactionForm.amount.replace(/[^0-9,.]/g, '')"
                           type="text" 
                           inputmode="decimal"
                           required 
                           class="w-full text-center text-6xl font-black bg-transparent outline-none text-slate-900 dark:text-white placeholder-slate-200" 
                           placeholder="0,00">
                           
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
                            <option v-for="acc in accounts.filter(a => !a.isDisabled)" :key="acc.id" :value="acc.id">
                                {{ acc.name }} ({{ formatCurrency(acc.balance) }})
                            </option>
                        </select>
                        <div class="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                        </div>
                    </div>
                </div>

                <div>
                    <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('date') }}</label>
                    <input v-model="transactionForm.date" type="date" required class="w-full px-4 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none text-slate-900 dark:text-white font-bold text-slate-500">
                </div>

                <div class="pt-2">
                    <button type="submit" :class="['w-full py-4 text-white font-bold rounded-2xl shadow-xl active:scale-[0.98] transition-all', transactionForm.type === 'income' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-red-500 hover:bg-red-600']">
                        {{ t('save') }}
                    </button>
                </div>
            </form>
        </div>
    </div>

    <Transition name="slide-fade">
      <div v-if="showNotification" class="fixed top-6 left-1/2 transform -translate-x-1/2 z-[200] w-full max-w-sm px-4">
        <div :class="['shadow-2xl rounded-2xl p-4 flex items-center gap-4 backdrop-blur-xl border border-white/10', 
          notificationType === 'error' ? 'bg-red-500 text-white' : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900']">
          <div class="p-2 bg-white/20 rounded-full shrink-0">
            <svg v-if="notificationType !== 'error'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path></svg>
            <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M6 18L18 6M6 6l12 12"></path></svg>
          </div>
          <div class="flex-1">
            <h4 class="font-bold text-sm leading-tight">{{ notificationTitle }}</h4>
            <p class="text-xs opacity-90 leading-tight mt-1">{{ notificationBody }}</p>
          </div>
          <button @click="showNotification = false" class="opacity-60 hover:opacity-100 transition-opacity">✕</button>
        </div>
      </div>
    </Transition>

    <div v-if="!loading" class="flex w-full h-screen relative">
      <div v-if="isMobileMenuOpen" 
           @click="isMobileMenuOpen = false"
           class="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden transition-opacity">
      </div>
      <aside :class="['fixed lg:static inset-y-0 left-0 z-50 w-72 bg-white dark:bg-[#1E293B] shadow-2xl lg:shadow-none border-r border-slate-100 dark:border-slate-800 lg:border-none transition-transform duration-300 ease-in-out lg:transform-none lg:flex flex-col py-8 px-6 justify-between lg:my-6 lg:ml-6 lg:rounded-[2rem]', 
             isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full']">
        
        <button @click="isMobileMenuOpen = false" class="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 lg:hidden">✕</button>

        <div>
            <div class="mb-10 px-2 flex items-center gap-3">
                <div class="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-500/30">C</div>
                <span class="font-bold text-2xl tracking-tight text-slate-800 dark:text-white">CONTAX</span>
            </div>
            
            <nav class="flex flex-col gap-2">
                <button v-for="item in menuItems" :key="item.id" @click="selectTab(item.id)"
                    :class="['w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group relative overflow-hidden', 
                    currentTab === item.id 
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-lg scale-[1.02]' 
                        : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white']">
                    
                    <span v-if="item.id === 'dashboard'"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg></span>
                    <span v-if="item.id === 'accounts'"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg></span>
                    <span v-if="item.id === 'movements'"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg></span>
                    <span v-if="item.id === 'transfers'"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg></span>
                    <span v-if="item.id === 'savings'"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg></span>
                    <span v-if="item.id === 'invest'"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg></span>
                    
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
                            
                            <h2 class="text-7xl font-mono font-medium tracking-tighter mb-4">
                                {{ hideBalance ? '••••••' : formatCurrency(totalNetWorth) }}
                            </h2>

                            <div class="flex items-center gap-2 opacity-80 bg-black/20 w-fit px-3 py-1.5 rounded-lg backdrop-blur-sm">
                                <span class="text-xs font-bold uppercase tracking-wider text-slate-300">IBAN:</span>
                                <span class="font-mono text-sm text-white tracking-widest">
                                    {{ hideBalance ? 'ES•• •••• •••• •• ••••••••••' : displayIBAN }}
                                </span>
                                <button @click="copyToClipboard" class="ml-2 text-white/50 hover:text-white transition-colors">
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
                                <span class="capitalize">{{ calendarMonthName }}</span>
                                <span>{{ calendarYear }}</span>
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
                            <div v-for="day in daysInMonth" :key="day" 
                                @click="openReminderModal(day)"
                                :class="['h-8 rounded-lg flex items-center justify-center text-xs font-medium relative transition-colors cursor-pointer group', 
                                isToday(day) ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800']">
                                {{ day }}
                                <span v-if="hasReminder(day)" class="absolute bottom-1 w-1 h-1 bg-red-500 rounded-full"></span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-3 gap-4">
                    <button @click="openActionModal('transfer')" class="bg-white dark:bg-[#1E293B] rounded-[2rem] p-5 shadow-sm border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition-all group flex flex-col items-center gap-2">
                        <div class="w-12 h-12 bg-indigo-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-white group-hover:scale-110 transition-transform">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
                        </div>
                        <span class="text-xs font-bold text-slate-600 dark:text-slate-300">{{ t('actions.transfer') }}</span>
                    </button>
                    <button @click="openActionModal('pay')" class="bg-white dark:bg-[#1E293B] rounded-[2rem] p-5 shadow-sm border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition-all group flex flex-col items-center gap-2">
                        <div class="w-12 h-12 bg-emerald-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-emerald-600 dark:text-white group-hover:scale-110 transition-transform">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                        </div>
                        <span class="text-xs font-bold text-slate-600 dark:text-slate-300">{{ t('actions.pay') }}</span>
                    </button>
                    <button @click="openActionModal('exchange')" class="bg-white dark:bg-[#1E293B] rounded-[2rem] p-5 shadow-sm border border-slate-200 dark:border-slate-800 hover:border-orange-500 transition-all group flex flex-col items-center gap-2">
                        <div class="w-12 h-12 bg-orange-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-orange-600 dark:text-white group-hover:scale-110 transition-transform">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
                        </div>
                        <span class="text-xs font-bold text-slate-600 dark:text-slate-300">{{ t('actions.exchange') }}</span>
                    </button>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div class="bg-white dark:bg-[#1E293B] p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col min-h-[300px]">
                        <h3 class="text-xl font-bold text-slate-900 dark:text-white mb-6">{{ t('recentActivity') }}</h3>
                        <div v-if="transactions.length === 0" class="flex-1 flex flex-col items-center justify-center text-slate-400 gap-4">
                            <svg class="w-12 h-12 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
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
                                <span :class="['font-mono font-bold text-sm', tx.type === 'income' ? 'text-emerald-500' : 'text-red-500']">
                                    {{ tx.type === 'income' ? '+' : '-' }}{{ formatCurrency(tx.amount) }}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div v-if="userData.isFamilyActive" class="bg-white dark:bg-[#1E293B] p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm">
                        <h3 class="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-3">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                            {{ t('familySummary') }}
                        </h3>
                        
                        <div v-if="familyList.length === 0" class="text-center text-slate-400 py-10">
                            <p class="text-xs">No hay cuentas vinculadas.</p>
                        </div>
                        
                        <div v-else class="space-y-4">
                            <div v-for="child in familyList" :key="child.id" class="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                                <div class="flex items-center gap-4">
                                    <div class="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-md">{{ getInitials(child.name) }}</div>
                                    <div>
                                        <p class="font-bold text-base text-slate-900 dark:text-white">{{ child.name }}</p>
                                        <p class="text-xs text-slate-500 uppercase font-bold tracking-wide">{{ hideBalance ? '••••' : formatCurrency(child.balance || 0) }}</p>
                                    </div>
                                </div>
                                <div class="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-black rounded-lg uppercase tracking-wide">OK</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div v-if="currentTab === 'accounts'" class="animate-fade-in pb-40">
                <div class="mb-10 flex justify-between items-center">
                    <h3 class="text-3xl font-extrabold text-slate-900 dark:text-white">{{ t('menu.accounts') }}</h3>
                    <p class="text-sm text-slate-500 dark:text-slate-400 hidden md:block">Gestión de activos.</p>
                </div>

                <button @click="openCreateAccountModal" class="w-full mb-12 h-32 rounded-[2.5rem] border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-indigo-600 hover:border-indigo-400 hover:bg-indigo-50/20 dark:hover:bg-slate-800/30 transition-all group">
                     <div class="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                     </div>
                     <span class="font-bold text-sm">{{ t('newAccount') }}</span>
                </button>

                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                    <div v-for="type in ['Banco', 'Efectivo', 'Crypto']" :key="type" class="flex flex-col relative">
                        <h4 class="text-xs font-bold text-slate-400 uppercase tracking-widest px-2 mb-4">{{ type }}</h4>
                        
                        <div v-if="getAccountsByType(type).length === 0" class="h-48 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-300 text-xs font-bold bg-slate-50/50 dark:bg-slate-900/50">
                            Vacío
                        </div>

                        <div v-else 
                             class="relative w-full transition-all duration-500 cubic-bezier(0.34, 1.56, 0.64, 1)" 
                             :style="{ 
                                height: openWalletType === type 
                                    ? `${getAccountsByType(type).length * 210 + 20}px` /* Altura suficiente para que no se corten */
                                    : '240px' /* Altura cerrado */
                             }"
                             @click="openWalletType = (openWalletType === type ? null : type)">
                             
                             <div class="relative w-full h-full cursor-pointer perspective-1000">
                                 
                                 <div v-for="(acc, index) in getAccountsByType(type)" :key="acc.id" 
                                      :class="['absolute w-full h-52 rounded-[2.5rem] shadow-xl p-8 flex flex-col justify-between transition-all duration-500 cubic-bezier(0.34, 1.56, 0.64, 1) border border-white/10 text-white cursor-pointer hover:brightness-105', 
                                         type === 'Banco' ? 'bg-gradient-to-br from-indigo-600 to-blue-600 shadow-indigo-500/30' : 
                                         type === 'Efectivo' ? 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/30' : 
                                         'bg-gradient-to-br from-orange-500 to-amber-600 shadow-orange-500/30']"
                                      :style="{ 
                                          /* ABIERTO: Separación de 210px (cabe la tarjeta entera) */
                                          /* CERRADO: Separación de 10px y escala para efecto mazo */
                                          transform: openWalletType === type 
                                              ? `translateY(${index * 210}px)` 
                                              : `translateY(${index * 12}px) scale(${1 - (index * 0.04)})`,
                                          
                                          /* Orden: La primera (índice 0) siempre encima */
                                          zIndex: 50 - index,
                                          
                                          /* Si está cerrado, ocultamos las tarjetas profundas para limpieza */
                                          opacity: openWalletType === type ? 1 : (index > 2 ? 0 : 1),
                                          
                                          /* Origen de la transformación para que escalen desde arriba */
                                          transformOrigin: 'top center'
                                      }">
                                      
                                      <div class="absolute right-0 top-0 p-6 opacity-10 pointer-events-none transform translate-x-4 -translate-y-4">
                                         <svg class="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/></svg>
                                      </div>

                                      <div class="relative z-10 flex justify-between items-start">
                                          <span class="text-[10px] font-black opacity-80 uppercase tracking-widest bg-black/20 px-3 py-1 rounded-lg backdrop-blur-sm">{{ acc.type }}</span>
                                          
                                          <button v-if="openWalletType === type || index === 0" @click.stop="openGlobalMenu(acc)" class="text-white/90 hover:text-white p-2 rounded-full hover:bg-white/20 transition-colors z-50">
                                              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 6v.01M12 12v.01M12 18v.01"></path></svg>
                                          </button>
                                      </div>

                                      <div class="relative z-10 mt-4">
                                          <p class="font-bold text-lg mb-1 truncate pr-4 opacity-95">{{ acc.name }}</p>
                                          <p class="font-mono text-4xl font-black tracking-tighter drop-shadow-md">
                                              {{ hideBalance ? '••••' : formatCurrency(acc.balance) }}
                                          </p>
                                      </div>
                                 </div>
                                 
                                 <div v-if="getAccountsByType(type).length > 3 && openWalletType !== type" class="absolute top-[250px] left-0 w-full text-center text-[11px] font-bold text-slate-400 animate-pulse">
                                     +{{ getAccountsByType(type).length - 3 }} cuentas más
                                 </div>
                             </div>
                        </div>
                    </div>
                </div>
            </div>

            <div v-if="currentTab === 'movements'" class="flex flex-col h-full relative overflow-hidden">
                
                <div class="sticky top-0 z-40 bg-[#F8FAFC] dark:bg-[#0F172A] pb-4 pt-2 px-1 border-b border-slate-200 dark:border-slate-800">
                    
                    <div class="flex flex-col gap-4">
                        <div class="relative w-full group">
                            <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-indigo-500 text-slate-400">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                            </div>
                            <input v-model="searchQuery" 
                                   type="text" 
                                   :placeholder="t('searchPlaceholder')" 
                                   class="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 outline-none text-sm font-bold text-slate-900 dark:text-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all shadow-sm">
                        </div>

                        <div class="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
                            <button @click="filterType = 'all'" :class="['px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border shadow-sm', filterType === 'all' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent' : 'bg-white dark:bg-[#1E293B] border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-300']">
                                Todo
                            </button>
                            <button @click="filterType = 'income'" :class="['px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border shadow-sm flex items-center gap-2', filterType === 'income' ? 'bg-emerald-500 text-white border-transparent' : 'bg-white dark:bg-[#1E293B] border-slate-200 dark:border-slate-700 text-slate-500 hover:border-emerald-200']">
                                <span v-if="filterType !== 'income'" class="w-2 h-2 rounded-full bg-emerald-500"></span>
                                {{ t('income') }}
                            </button>
                            <button @click="filterType = 'expense'" :class="['px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border shadow-sm flex items-center gap-2', filterType === 'expense' ? 'bg-red-500 text-white border-transparent' : 'bg-white dark:bg-[#1E293B] border-slate-200 dark:border-slate-700 text-slate-500 hover:border-red-200']">
                                <span v-if="filterType !== 'expense'" class="w-2 h-2 rounded-full bg-red-500"></span>
                                {{ t('expense') }}
                            </button>
                            
                            <div class="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1"></div>

                            <div class="relative">
                                <input type="date" v-model="filterDateStart" class="px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 outline-none focus:border-indigo-500 shadow-sm cursor-pointer">
                            </div>
                            
                            <button v-if="filterDateStart" @click="filterDateStart = ''" class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-red-500 transition-colors">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                            </button>
                        </div>
                    </div>
                </div>

                <div class="flex-1 overflow-y-auto no-scrollbar space-y-3 p-1 pb-32 animate-fade-in relative z-0">
                    
                    <div v-if="filteredTransactions.length === 0" class="flex flex-col items-center justify-center py-20 text-center">
                        <div class="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
                            <svg class="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                        </div>
                        <p class="text-slate-400 font-bold text-lg">No se encontraron movimientos</p>
                        <p class="text-slate-500 text-xs mt-1">Prueba a cambiar los filtros de búsqueda</p>
                    </div>

                    <div v-else v-for="tx in filteredTransactions" :key="tx.id" class="group flex items-center justify-between p-5 bg-white dark:bg-[#1E293B] rounded-[1.5rem] shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-lg hover:border-indigo-100 dark:hover:border-slate-700 transition-all cursor-pointer relative overflow-hidden" @click="openTransactionDetail(tx)">
                        
                        <div class="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>

                        <div class="flex items-center gap-5">
                            <div :class="['w-14 h-14 rounded-2xl flex items-center justify-center text-xl transition-colors shadow-sm', tx.type === 'income' ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600' : 'bg-slate-50 dark:bg-slate-800 text-slate-500 group-hover:bg-red-50 dark:group-hover:bg-red-900/20 group-hover:text-red-500']">
                                <svg v-if="tx.type === 'income'" class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 11l5-5m0 0l5 5m-5-5v12"></path></svg>
                                <svg v-else class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 13l-5 5m0 0l-5-5m5 5V6"></path></svg>
                            </div>
                            <div>
                                <p class="font-extrabold text-slate-900 dark:text-white text-base mb-1">{{ tx.title }}</p>
                                <div class="flex items-center gap-2">
                                    <span class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{{ formatDate(tx.date) }}</span>
                                    <span class="w-1 h-1 rounded-full bg-slate-300"></span>
                                    <span class="text-[10px] text-indigo-500 font-bold bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded-md">{{ getAccountName(tx.accountId) }}</span>
                                </div>
                            </div>
                        </div>
                        <div class="text-right">
                            <span :class="['font-mono font-black text-lg block', tx.type === 'income' ? 'text-emerald-500' : 'text-red-500']">
                            {{ tx.type === 'income' ? '+' : '-' }}{{ formatCurrency(tx.amount) }}
                            </span>
                        </div>
                    </div>
                </div>

                <button @click="openTransactionModal()" class="fixed bottom-6 right-6 lg:bottom-10 lg:right-10 w-16 h-16 bg-slate-900 dark:bg-indigo-600 text-white rounded-full shadow-2xl shadow-slate-900/30 dark:shadow-indigo-600/30 flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-50 hover:rotate-90">
                    <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                </button>

            </div>

            <div v-if="currentTab === 'transfers'" class="flex flex-col h-full relative overflow-hidden">
                
                <div class="sticky top-0 z-40 bg-[#F8FAFC] dark:bg-[#0F172A] pt-2 pb-4 px-1 border-b border-slate-200 dark:border-slate-800">
                    <div class="flex p-1.5 bg-white dark:bg-[#1E293B] rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                        <button @click="transferTab = 'new'" :class="['flex-1 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2', transferTab === 'new' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800']">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                            <span class="hidden sm:inline">{{ t('transfers.new') }}</span>
                        </button>
                        <button @click="transferTab = 'contacts'" :class="['flex-1 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2', transferTab === 'contacts' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800']">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                            <span class="hidden sm:inline">{{ t('transfers.contacts') }}</span>
                        </button>
                        <button @click="transferTab = 'own'" :class="['flex-1 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2', transferTab === 'own' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800']">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
                            <span class="hidden sm:inline">{{ t('transfers.own') }}</span>
                        </button>
                    </div>
                </div>

                <div class="flex-1 overflow-y-auto no-scrollbar pt-6 pb-32 animate-fade-in relative z-0">
                    
                    <form v-if="transferTab === 'new'" @submit.prevent="executeTransfer" class="max-w-xl mx-auto space-y-6">
                        <div class="bg-white dark:bg-[#1E293B] p-8 rounded-[2.5rem] shadow-sm border border-slate-200 dark:border-slate-800 space-y-6">
                            
                            <div>
                                <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('transfers.selectSource') }}</label>
                                <div class="relative">
                                    <select v-model="transferData.fromAccount" class="w-full px-4 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white appearance-none outline-none focus:border-indigo-500 transition-colors cursor-pointer">
                                        <option v-for="acc in accounts.filter(a => !a.isDisabled)" :key="acc.id" :value="acc.id">
                                            {{ acc.name }} ({{ formatCurrency(acc.balance) }})
                                        </option>
                                    </select>
                                    <div class="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                </div>
                            </div>

                            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('transfers.name') }}</label>
                                    <input v-model="transferData.recipient" type="text" placeholder="Nombre completo" class="w-full px-4 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none text-slate-900 dark:text-white font-bold placeholder-slate-400">
                                </div>
                                <div>
                                    <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('transfers.iban') }}</label>
                                    <input v-model="transferData.iban" type="text" placeholder="ES00 0000..." class="w-full px-4 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none text-slate-900 dark:text-white font-mono font-bold placeholder-slate-400">
                                </div>
                            </div>

                            <div>
                                <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('amount') }}</label>
                                <div class="relative">
                                    <span class="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 text-xl font-light">€</span>
                                    <input v-model="transferData.amount" 
                                           @input="transferData.amount = transferData.amount.replace(/[^0-9,.]/g, '')"
                                           type="text" 
                                           inputmode="decimal" 
                                           placeholder="0,00" 
                                           class="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none text-3xl font-black text-slate-900 dark:text-white placeholder-slate-200">
                                </div>
                            </div>

                            <div class="flex items-center gap-3 py-2 cursor-pointer" @click="saveContact = !saveContact">
                                <div :class="['w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-colors', saveContact ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 dark:border-slate-600 text-transparent']">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path></svg>
                                </div>
                                <span class="text-xs font-bold text-slate-500">{{ t('transfers.saveContact') }}</span>
                            </div>

                            <button type="submit" class="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-500/20 active:scale-[0.98] transition-all">
                                {{ t('sent') }}
                            </button>
                        </div>
                    </form>

                    <div v-else-if="transferTab === 'contacts'">
                        <div v-if="favoriteContacts.length === 0" class="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem]">
                            <svg class="w-16 h-16 text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                            <p class="text-slate-400 font-bold">No tienes contactos guardados</p>
                            <p class="text-slate-500 text-xs mt-1">Realiza una transferencia y guárdala.</p>
                        </div>

                        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div v-for="contact in favoriteContacts" :key="contact.id" @click="loadContact(contact)" class="bg-white dark:bg-[#1E293B] p-6 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-indigo-200 dark:hover:border-indigo-900 transition-all cursor-pointer group relative overflow-hidden">
                                <div class="flex items-center gap-4 relative z-10">
                                    <div :class="['w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-md', contact.color || 'bg-indigo-500']">
                                        {{ contact.initials }}
                                    </div>
                                    <div class="overflow-hidden">
                                        <p class="font-bold text-slate-900 dark:text-white text-lg group-hover:text-indigo-600 transition-colors truncate">{{ contact.name }}</p>
                                        <p class="text-xs text-slate-400 font-mono truncate">{{ contact.iban }}</p>
                                    </div>
                                </div>
                                <div class="absolute right-6 top-1/2 -translate-y-1/2 text-slate-200 dark:text-slate-700 group-hover:translate-x-1 transition-transform">
                                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                                </div>
                            </div>
                        </div>
                    </div>

                    <form v-else-if="transferTab === 'own'" @submit.prevent="executeTransfer" class="max-w-xl mx-auto space-y-4">
                        
                        <div class="bg-white dark:bg-[#1E293B] p-6 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm relative z-10">
                            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{{ t('transfers.selectSource') }}</label>
                            <select v-model="ownTransferData.from" class="w-full p-0 bg-transparent text-xl font-bold text-slate-900 dark:text-white outline-none appearance-none cursor-pointer">
                                <option value="" disabled>Selecciona cuenta</option>
                                <option v-for="acc in accounts.filter(a => !a.isDisabled)" :key="acc.id" :value="acc.id">
                                    {{ acc.name }} · {{ formatCurrency(acc.balance) }}
                                </option>
                            </select>
                        </div>

                        <div class="flex justify-center -my-6 relative z-20">
                            <div class="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center shadow-lg border-4 border-[#F8FAFC] dark:border-[#0F172A]">
                                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
                            </div>
                        </div>

                        <div class="bg-white dark:bg-[#1E293B] p-6 pt-8 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm">
                            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{{ t('transfers.selectDest') }}</label>
                            <select v-model="ownTransferData.to" class="w-full p-0 bg-transparent text-xl font-bold text-slate-900 dark:text-white outline-none appearance-none cursor-pointer">
                                <option value="" disabled>Selecciona cuenta</option>
                                <option v-for="acc in accounts.filter(a => !a.isDisabled && a.id !== ownTransferData.from)" :key="acc.id" :value="acc.id">
                                    {{ acc.name }} · {{ formatCurrency(acc.balance) }}
                                </option>
                            </select>
                        </div>

                        <div class="bg-white dark:bg-[#1E293B] p-8 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm text-center">
                            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('amount') }}</label>
                            <input v-model="ownTransferData.amount" 
                                   @input="ownTransferData.amount = ownTransferData.amount.replace(/[^0-9,.]/g, '')"
                                   type="text" 
                                   inputmode="decimal" 
                                   placeholder="0,00" 
                                   class="w-full bg-transparent text-center text-5xl font-black text-slate-900 dark:text-white outline-none placeholder-slate-200">
                        </div>

                        <button type="submit" class="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl shadow-xl hover:scale-[1.02] transition-transform">
                            {{ t('confirm') }}
                        </button>
                    </form>

                </div>
            </div>

            <div v-if="currentTab === 'savings'" class="animate-fade-in pb-32">
                
                <div class="flex justify-between items-center mb-6 px-1">
                    <div>
                        <h3 class="text-3xl font-extrabold text-slate-900 dark:text-white">{{ t('savings.title') }}</h3>
                        <p class="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Gestión de Objetivos</p>
                    </div>
                    <button @click="openCreateGoalModal" class="w-12 h-12 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                    </button>
                </div>

                <div class="w-full bg-gradient-to-br from-rose-500 to-pink-600 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-rose-500/30 mb-8 relative overflow-hidden">
                    <div class="absolute -top-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                    <div class="absolute bottom-0 left-0 w-32 h-32 bg-black/10 rounded-full blur-2xl"></div>

                    <div class="relative z-10 flex items-center gap-6 pb-8 border-b border-white/20">
                        <div class="w-20 h-20 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center text-4xl shadow-inner border border-white/10">🐷</div>
                        <div>
                            <div class="flex items-baseline gap-2">
                                <span class="text-5xl font-black tracking-tighter">{{ savingStreak }}</span>
                                <span class="text-sm font-bold opacity-80 uppercase tracking-widest">{{ t('savings.streak') }}</span>
                            </div>
                            <p class="text-sm opacity-80 mt-1">{{ t('savings.streakDesc') }}</p>
                        </div>
                    </div>

                    <div class="relative z-10 grid grid-cols-2 gap-8 pt-8">
                        <div class="flex flex-col gap-1">
                            <p class="text-[10px] font-black opacity-60 uppercase tracking-[0.2em]">{{ t('savings.savedMonth') }}</p>
                            <div class="flex items-center gap-3">
                                <div class="w-8 h-8 rounded-full bg-white text-rose-600 flex items-center justify-center shadow-sm shrink-0"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg></div>
                                <p class="text-2xl font-black tracking-tight">{{ formatCurrency(savedThisMonth) }}</p>
                            </div>
                        </div>
                        <div class="flex flex-col gap-1 border-l border-white/20 pl-8">
                            <p class="text-[10px] font-black opacity-60 uppercase tracking-[0.2em]">{{ t('savings.lastDeposit') }}</p>
                            <div class="flex items-center gap-3">
                                <div class="w-8 h-8 rounded-full border-2 border-white/40 text-white flex items-center justify-center shrink-0"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg></div>
                                <p class="text-2xl font-black tracking-tight">{{ formatCurrency(lastDepositAmount) }}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-if="allActiveMilestones.length > 0" class="bg-white dark:bg-[#1E293B] p-6 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 mb-8">
                    <h4 class="font-bold text-lg text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                        <span>🎯</span> Próximos Hitos
                    </h4>
                    
                    <div class="space-y-5">
                        <div v-for="goal in allActiveMilestones" :key="goal.id" class="group">
                            <div class="flex justify-between items-end mb-1">
                                <div class="flex flex-col">
                                    <span class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-0.5">{{ goal.name }}</span>
                                    <span class="text-sm font-black text-slate-900 dark:text-white">{{ formatCurrency(goal.target - goal.current) }} <span class="text-[10px] font-medium text-slate-400 font-sans normal-case">restantes</span></span>
                                </div>
                                <span class="text-xs font-bold text-indigo-500">{{ Math.round(goal.percentage) }}%</span>
                            </div>
                            
                            <div class="h-3 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden relative">
                                <div class="absolute inset-0 bg-white/20 w-full h-full animate-pulse"></div>
                                <div class="h-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 rounded-full transition-all duration-1000 ease-out relative" 
                                     :style="{ width: `${goal.percentage}%` }">
                                     <div class="absolute right-0 top-0 bottom-0 w-1 bg-white/50 blur-[1px]"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-if="savingsGoals.length === 0" class="flex flex-col items-center justify-center py-16 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem] bg-slate-50/50 dark:bg-slate-900/50">
                    <div class="w-20 h-20 bg-white dark:bg-slate-800 rounded-full shadow-md flex items-center justify-center mb-4 text-3xl">🚀</div>
                    <p class="text-slate-900 dark:text-white font-bold text-lg">Empieza a ahorrar hoy</p>
                    <p class="text-slate-500 text-sm mb-6 max-w-xs text-center">Crea tu primera meta (viaje, coche, fondo de emergencia) y vincula tu cuenta.</p>
                    
                    <button @click="openCreateGoalModal" class="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-transform text-sm">
                        + {{ t('savings.createGoal') }}
                    </button>
                </div>

                <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div v-for="goal in savingsGoals" :key="goal.id" class="bg-white dark:bg-[#1E293B] p-6 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 relative overflow-hidden flex flex-col justify-between min-h-[240px] group hover:shadow-xl transition-all">
    
   <div class="absolute top-4 right-4 z-30">
                        <button @click.stop="toggleGoalMenu(goal.id)" class="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 6v.01M12 12v.01M12 18v.01"></path></svg>
                        </button>

                        <div v-if="openGoalMenuId === goal.id" class="absolute right-0 top-10 w-40 bg-white dark:bg-[#0F172A] rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 py-2 animate-fade-in-up origin-top-right overflow-hidden">
                            <button @click.stop="openEditGoalModal(goal); openGoalMenuId = null" class="w-full text-left px-4 py-3 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors">
                                <svg class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg>
                                {{ t('edit') }}
                            </button>
                            <div class="h-px bg-slate-100 dark:bg-slate-800 mx-2"></div>
                            <button @click.stop="confirmDeleteGoal(goal)" class="w-full text-left px-4 py-3 text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2 transition-colors">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                {{ t('delete') }}
                            </button>
                        </div>
                    </div>

    <div class="flex justify-between items-start z-10 relative">
        <div>
            <div class="flex items-center gap-2 mb-2">
                <span class="text-xs font-black uppercase tracking-widest px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">Meta</span>
            </div>
            <h4 class="text-xl font-black text-slate-900 dark:text-white leading-tight w-3/4">{{ goal.name }}</h4>
        </div>
        <div class="relative w-16 h-16 flex items-center justify-center">
            <svg class="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path class="text-slate-100 dark:text-slate-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" stroke-width="3" />
                <path class="text-indigo-500 transition-all duration-1000 ease-out" 
                      :stroke-dasharray="`${Math.min((Math.max(0, parseFloat(goal.current)) / parseFloat(goal.target)) * 100, 100)}, 100`" 
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                      fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
            </svg>
            <div class="absolute text-lg">
                <span v-if="goal.icon === 'travel'">✈️</span>
                <span v-else-if="goal.icon === 'car'">🚗</span>
                <span v-else-if="goal.icon === 'home'">🏠</span>
                <span v-else-if="goal.icon === 'gift'">🎁</span>
                <span v-else>💰</span>
            </div>
        </div>
    </div>

    <div class="mt-4 mb-6 z-10 relative">
        <p class="text-4xl font-mono font-black text-slate-900 dark:text-white tracking-tighter">
            {{ formatCurrency(Math.max(0, parseFloat(goal.current))) }}
        </p>
        <div class="flex justify-between items-center mt-1">
            <p class="text-xs text-slate-400 font-bold">Objetivo: {{ formatCurrency(goal.target) }}</p>
            <p class="text-xs text-indigo-500 font-black bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded">
                {{ Math.round(Math.min((Math.max(0, parseFloat(goal.current)) / parseFloat(goal.target)) * 100, 100)) }}%
            </p>
        </div>
    </div>

    <div class="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 z-10 relative">
        <button @click="openGoalModal(goal, 'deposit')" class="py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl text-xs hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
            {{ t('savings.deposit') }}
        </button>
        <button @click="openGoalModal(goal, 'withdraw')" class="py-3 bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-white font-bold rounded-xl text-xs hover:border-slate-300 dark:hover:border-slate-600 transition-colors flex items-center justify-center gap-2">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>
            {{ t('savings.withdraw') }}
        </button>
    </div>
</div>
                </div>
            </div>

            <div v-if="currentTab === 'invest' || currentTab === 'investment'" class="animate-fade-in pb-32">
                
                <div class="flex justify-between items-end mb-8 px-2">
                    <div>
                        <h3 class="text-3xl font-extrabold text-slate-900 dark:text-white">{{ t('investment.title') }}</h3>
                        <div class="flex items-center gap-2 mt-2">
                            <span class="relative flex h-3 w-3">
                              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                              <span class="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                            </span>
                            <span class="text-xs font-bold text-emerald-600 dark:text-emerald-400 tracking-widest uppercase">{{ t('investment.marketOpen') }}</span>
                        </div>
                    </div>
                    <div class="text-right">
                        <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{{ t('investment.portfolioValue') }}</p>
                        <p class="text-4xl font-mono font-black text-slate-900 dark:text-white tracking-tighter">
                            {{ formatCurrency(portfolioValue) }}
                        </p>
                        <p class="text-sm font-bold text-slate-400 flex justify-end items-center gap-1">
                            Valor Actual
                        </p>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    
                    <div v-for="asset in investmentAssets" :key="asset.id" class="bg-white dark:bg-[#1E293B] p-6 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-xl transition-all group flex flex-col h-64 justify-between">
                        
                        <div class="flex justify-between items-start z-10">
                            <div class="flex items-center gap-3">
                                <div class="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center font-black text-xs text-slate-600 dark:text-slate-300">
                                    {{ asset.symbol.substring(0,2) }}
                                </div>
                                <div>
                                    <p class="font-black text-slate-900 dark:text-white text-lg">{{ asset.symbol }}</p>
                                    <p class="text-[10px] font-bold text-slate-400 uppercase">{{ asset.name }}</p>
                                </div>
                            </div>
                            <div class="text-right">
                                <p class="font-mono font-black text-lg text-slate-900 dark:text-white transition-colors duration-300">{{ formatCurrency(asset.price) }}</p>
                                <p :class="['text-xs font-bold transition-colors duration-300', parseFloat(asset.change) >= 0 ? 'text-emerald-500' : 'text-red-500']">
                                    {{ parseFloat(asset.change) > 0 ? '+' : '' }}{{ parseFloat(asset.change).toFixed(2) }}%
                                </p>
                            </div>
                        </div>

                        <div class="h-20 w-full relative my-2">
                            <svg class="w-full h-full overflow-visible" viewBox="0 0 200 50" preserveAspectRatio="none">
                                <path 
                                    :d="getChartPath(asset.history)" 
                                    fill="none" 
                                    :stroke="parseFloat(asset.change) >= 0 ? '#10B981' : '#EF4444'" 
                                    stroke-width="3" 
                                    stroke-linecap="round" 
                                    stroke-linejoin="round"
                                    class="transition-all duration-1000 ease-linear"
                                />
                            </svg>
                        </div>

                        <div class="grid grid-cols-2 gap-3 z-10">
                            <button @click="openTradeModal(asset, 'sell')" class="py-3 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                                {{ t('investment.sell') }}
                            </button>
                            <button @click="openTradeModal(asset, 'buy')" class="py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all">
                                {{ t('investment.buy') }}
                            </button>
                        </div>

                    </div>

                </div>
            </div>

            <div v-if="showTradeModal" class="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
                <div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl relative border border-white/10">
                    <button @click="showTradeModal = false" class="absolute top-6 right-6 text-slate-400 hover:text-slate-600">✕</button>
                    
                    <div class="text-center mb-6">
                        <span :class="['px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest', tradeType === 'buy' ? 'bg-indigo-100 text-indigo-600' : 'bg-red-100 text-red-600']">
                            {{ tradeType === 'buy' ? t('investment.buyOrder') : t('investment.sellOrder') }}
                        </span>
                        <h3 class="text-2xl font-black mt-2 text-slate-900 dark:text-white">{{ selectedAsset?.symbol }}</h3>
                        <p class="text-4xl font-mono font-black mt-2 text-slate-900 dark:text-white">{{ formatCurrency(selectedAsset?.price) }}</p>
                    </div>

                    <form @submit.prevent="executeTrade" class="space-y-4">
                        <div v-if="tradeType === 'buy'">
                            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('investment.sourceAccount') }}</label>
                            <select v-model="selectedAccountForInvest" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white text-xs">
                                <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
                                    {{ acc.name }} ({{ formatCurrency(acc.balance) }})
                                </option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('investment.quantity') }}</label>
                            <input v-model="tradeAmount" type="number" step="0.01" min="0.01" placeholder="0" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-bold text-xl text-center text-slate-900 dark:text-white outline-none focus:border-indigo-500">
                        </div>

                        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl space-y-2">
                            <div class="flex justify-between text-xs text-slate-500">
                                <span>{{ t('investment.estimated') }}</span>
                                <span class="font-bold">{{ formatCurrency(selectedAsset?.price * (parseFloat(tradeAmount) || 0)) }}</span>
                            </div>
                            <div class="flex justify-between text-xs text-slate-500">
                                <span>{{ t('investment.commission') }}</span>
                                <span class="font-bold">{{ formatCurrency(2.50) }}</span>
                            </div>
                            <div class="border-t border-slate-200 dark:border-slate-700 my-2"></div>
                            <div class="flex justify-between text-sm font-black text-slate-900 dark:text-white">
                                <span>{{ t('investment.total') }}</span>
                                <span>{{ formatCurrency((selectedAsset?.price * (parseFloat(tradeAmount) || 0)) + (tradeType === 'buy' ? 2.50 : -2.50)) }}</span>
                            </div>
                        </div>

                        <button type="submit" :class="['w-full py-4 text-white font-bold rounded-2xl shadow-xl transition-all', tradeType === 'buy' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-red-500 hover:bg-red-600']">
                            {{ tradeType === 'buy' ? t('investment.confirmBuy') : t('investment.confirmSell') }}
                        </button>
                    </form>
                </div>
            </div>

            <div v-if="showTradeModal" class="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
                <div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl relative border border-white/10">
                    <button @click="showTradeModal = false" class="absolute top-6 right-6 text-slate-400 hover:text-slate-600">✕</button>
                    
                    <div class="text-center mb-6">
                        <span :class="['px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest', tradeType === 'buy' ? 'bg-indigo-100 text-indigo-600' : 'bg-red-100 text-red-600']">
                            {{ tradeType === 'buy' ? 'Orden de Compra' : 'Orden de Venta' }}
                        </span>
                        <h3 class="text-2xl font-black mt-2 text-slate-900 dark:text-white">{{ selectedAsset?.symbol }}</h3>
                        <p class="text-4xl font-mono font-black mt-2 text-slate-900 dark:text-white">{{ formatCurrency(selectedAsset?.price) }}</p>
                    </div>

                    <form @submit.prevent="executeTrade" class="space-y-4">
                        <div v-if="tradeType === 'buy'">
                            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Cuenta de Origen</label>
                            <select v-model="selectedAccountForInvest" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white text-xs">
                                <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
                                    {{ acc.name }} ({{ formatCurrency(acc.balance) }})
                                </option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Cantidad (Acciones)</label>
                            <input v-model="tradeAmount" type="number" step="0.01" min="0.01" placeholder="0" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-bold text-xl text-center text-slate-900 dark:text-white outline-none focus:border-indigo-500">
                        </div>

                        <div class="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl space-y-2">
                            <div class="flex justify-between text-xs text-slate-500">
                                <span>Estimado</span>
                                <span class="font-bold">{{ formatCurrency(selectedAsset?.price * (parseFloat(tradeAmount) || 0)) }}</span>
                            </div>
                            <div class="flex justify-between text-xs text-slate-500">
                                <span>Comisión</span>
                                <span class="font-bold">{{ formatCurrency(2.50) }}</span>
                            </div>
                            <div class="border-t border-slate-200 dark:border-slate-700 my-2"></div>
                            <div class="flex justify-between text-sm font-black text-slate-900 dark:text-white">
                                <span>TOTAL</span>
                                <span>{{ formatCurrency((selectedAsset?.price * (parseFloat(tradeAmount) || 0)) + (tradeType === 'buy' ? 2.50 : -2.50)) }}</span>
                            </div>
                        </div>

                        <button type="submit" :class="['w-full py-4 text-white font-bold rounded-2xl shadow-xl transition-all', tradeType === 'buy' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-red-500 hover:bg-red-600']">
                            Confirmar {{ tradeType === 'buy' ? 'Compra' : 'Venta' }}
                        </button>
                    </form>
                </div>
            </div>

             <div v-if="currentTab === 'profile'" class="animate-fade-in max-w-2xl mx-auto">
                <h3 class="text-3xl font-extrabold text-slate-900 dark:text-white mb-8">{{ t('settingsTitle') }}</h3>

                <div class="bg-white dark:bg-[#1E293B] rounded-[2rem] p-8 shadow-sm border border-slate-200 dark:border-slate-800 mb-8 overflow-hidden">
    
    <div class="flex justify-between items-center mb-6">
        <div>
            <h4 class="font-bold text-lg text-slate-900 dark:text-white">{{ t('familyManagement') }}</h4>
            <p class="text-xs text-slate-500">{{ t('familyDesc') }}</p>
        </div>
        <button @click="toggleFamilyMode" :class="['w-12 h-7 rounded-full p-1 transition-colors', userData.isFamilyActive ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700']">
            <div :class="['w-5 h-5 bg-white rounded-full shadow transition-transform', userData.isFamilyActive ? 'translate-x-5' : 'translate-x-0']"></div>
        </button>
    </div>

    <div v-if="userData.isFamilyActive" class="space-y-6 animate-fade-in">
        
        <div class="flex justify-between items-center bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
                <p class="text-sm text-slate-600 dark:text-slate-300">{{ t('codeDesc') }}</p>
                <button @click="generateCode" class="bg-slate-900 dark:bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-bold">{{ t('linkNew') }}</button>
        </div>
        
        <div v-if="tempCode" class="p-6 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl text-center border-2 border-dashed border-indigo-200 dark:border-indigo-800">
                <p class="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-1">{{ t('accessCode') }}</p>
                <p class="text-4xl font-mono font-black text-slate-900 dark:text-white tracking-widest">{{ tempCode }}</p>
                <p class="text-[10px] text-slate-400 mt-2">Introduce este código al registrar la cuenta del menor.</p>
        </div>
        
        <div v-if="familyList.length > 0" class="border-t border-slate-100 dark:border-slate-700 pt-4">
            <p class="text-xs font-bold text-slate-400 uppercase mb-3">Cuentas Vinculadas</p>
            <div v-for="child in familyList" :key="child.id" class="flex items-center gap-3 mb-2">
                <div class="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold">{{ getInitials(child.name) }}</div>
                <span class="text-sm font-bold dark:text-white">{{ child.name }}</span>
            </div>
        </div>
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
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="font-bold text-sm text-slate-900 dark:text-white">{{ t('emailLabel') }}</p>
                            <p class="text-xs text-slate-500">{{ userData.email }}</p>
                        </div>
                    </div>
                    <div class="border-t border-slate-100 dark:border-slate-700"></div>
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="font-bold text-sm text-slate-900 dark:text-white">{{ t('passwordLabel') }}</p>
                            <p class="text-xs text-slate-500">********</p>
                        </div>
                        <button @click="showPasswordModal = true" class="text-xs font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1.5 rounded-lg">{{ t('updateBtn') }}</button>
                    </div>
                </div>
            </div>

          </div>
        </div>
      </main>
    </div>

    <Transition name="fade">
        <div v-if="showGlobalMenu" class="fixed inset-0 z-[999] flex flex-col justify-end sm:justify-center items-center bg-black/60 backdrop-blur-sm" @click="showGlobalMenu = false">
            <div class="bg-white dark:bg-[#1E293B] w-full sm:w-80 rounded-t-[2.5rem] sm:rounded-[2.5rem] p-6 shadow-2xl border-t sm:border border-white/20 transform transition-all animate-slide-up" @click.stop>
                <div class="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-6"></div>
                <h3 class="text-center font-bold text-lg mb-6 text-slate-900 dark:text-white">{{ selectedAccountForMenu?.name }}</h3>
                <div class="space-y-3">
                    <button @click="openEditModal(selectedAccountForMenu); showGlobalMenu = false" class="w-full py-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-2xl flex items-center justify-center gap-3 transition-colors text-slate-700 dark:text-white font-bold">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg> {{ t('edit') }}
                    </button>
                    <button @click="confirmDelete(selectedAccountForMenu); showGlobalMenu = false" class="w-full py-4 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-2xl flex items-center justify-center gap-3 transition-colors text-red-500 font-bold">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg> {{ t('delete') }}
                    </button>
                </div>
                <button @click="showGlobalMenu = false" class="w-full py-4 mt-6 text-slate-400 font-bold text-sm hover:text-slate-600 dark:hover:text-slate-200">{{ t('cancel') }}</button>
            </div>
        </div>
    </Transition>

    <div v-if="showLogoutConfirm" class="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
        <div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 max-w-xs w-full shadow-2xl text-center transform transition-all scale-100 border border-slate-200 dark:border-slate-800">
            <div class="w-16 h-16 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            </div>
            <h3 class="text-xl font-black mb-2 text-slate-900 dark:text-white">{{ t('logoutTitle') }}</h3>
            <p class="text-slate-500 text-sm mb-8">{{ t('logoutDesc') }}</p>
            
            <div class="flex flex-col gap-3">
                <button @click="logout" class="w-full py-3.5 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl shadow-lg shadow-red-500/30 transition-all">
                    {{ t('logoutConfirm') }}
                </button>
                <button @click="showLogoutConfirm = false" class="w-full py-3.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-white font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all">
                    {{ t('logoutCancel') }}
                </button>
            </div>
        </div>
    </div>

    <div v-if="showPasswordModal" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
      <div class="bg-white dark:bg-[#1e293b] rounded-3xl p-8 max-w-sm w-full shadow-2xl">
        <h3 class="text-xl font-bold mb-4 text-slate-900 dark:text-white">{{ t('changePassTitle') }}</h3>
        <form @submit.prevent="changePassword" class="space-y-4">
          <div><label class="block text-xs font-bold text-slate-500 uppercase mb-1">{{ t('currPass') }}</label><input v-model="pwdForm.current" type="password" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none text-slate-900 dark:text-white"></div>
          <div><label class="block text-xs font-bold text-slate-500 uppercase mb-1">{{ t('newPass') }}</label><input v-model="pwdForm.new" type="password" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none text-slate-900 dark:text-white"></div>
          <div><label class="block text-xs font-bold text-slate-500 uppercase mb-1">{{ t('confirmPass') }}</label><input v-model="pwdForm.confirm" type="password" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none text-slate-900 dark:text-white"></div>
          <div class="flex gap-3 pt-2"><button type="button" @click="showPasswordModal = false" class="flex-1 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white font-bold rounded-xl transition-all">{{ t('cancel') }}</button><button type="submit" class="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all">{{ t('updateBtn') }}</button></div>
        </form>
      </div>
    </div>

    <div v-if="showActionModal" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
        <div class="bg-white dark:bg-[#161e2e] rounded-[2.5rem] p-8 max-w-lg w-full shadow-2xl relative border border-white/10 flex flex-col max-h-[90vh]">
            <div class="flex justify-between items-center mb-6 shrink-0">
                <h3 class="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    {{ showActionModal === 'transfer' ? t('actions.transfer') : showActionModal === 'pay' ? t('actions.pay') : t('actions.exchange') }}
                </h3>
                <button @click="showActionModal = null" class="text-slate-400 hover:text-slate-600 text-xl font-bold bg-slate-100 dark:bg-slate-800 w-8 h-8 rounded-full flex items-center justify-center transition-colors">✕</button>
            </div>
            
            <div class="flex-1 overflow-y-auto pr-1">
                <form v-if="showActionModal === 'transfer'" @submit.prevent="executeTransfer" class="space-y-6">
                        
                        <div>
                            <label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('transfers.selectSource') }}</label>
                            <select v-model="transferData.fromAccount" class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white">
                                <option v-for="acc in accounts" :key="acc.id" :value="acc.id">{{ acc.name }} ({{ formatCurrency(acc.balance) }})</option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('transfers.iban') }}</label>
                            <div class="relative">
                                <input v-model="transferData.iban" 
                                       type="text" 
                                       placeholder="ES00 0000 0000 00 0000000000" 
                                       class="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-bold text-slate-800 dark:text-white uppercase"
                                       required>
                                <div class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('amount') }}</label>
                            <div class="relative">
                                <input v-model="transferData.amount" type="number" step="0.01" class="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-black text-xl text-slate-800 dark:text-white" placeholder="0.00">
                                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">€</span>
                            </div>
                        </div>

                        <button type="submit" class="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl shadow-lg hover:opacity-90 transition-opacity">{{ t('sent') }}</button>
                    </form>

                <div v-if="showActionModal === 'pay'" class="space-y-6">
                    <div class="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-6">
                        <button @click="payMode = 'now'" :class="['flex-1 py-2 text-xs font-bold rounded-lg transition-all', payMode === 'now' ? 'bg-white dark:bg-slate-700 shadow text-slate-900 dark:text-white' : 'text-slate-500']">{{ t('payNow') }}</button>
                        <button @click="payMode = 'periodic'" :class="['flex-1 py-2 text-xs font-bold rounded-lg transition-all', payMode === 'periodic' ? 'bg-white dark:bg-slate-700 shadow text-slate-900 dark:text-white' : 'text-slate-500']">{{ t('periodic') }}</button>
                    </div>

                    <form @submit.prevent="handlePayment" class="space-y-6">
                         <div>
                            <label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('recipient') }}</label>
                            <input v-model="transferData.recipient" type="text" placeholder="Comercio / Persona" class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white">
                        </div>
                         <div>
                            <label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('concept') }}</label>
                            <input v-model="actionConcept" type="text" :placeholder="t('conceptPlaceholder')" class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white">
                        </div>
                         <div>
                            <label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('amount') }}</label>
                            <div class="relative">
                                <input v-model="actionAmount" type="number" step="0.01" class="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-black text-xl text-slate-800 dark:text-white" placeholder="0.00">
                                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">€</span>
                            </div>
                        </div>
                        <div v-if="payMode === 'periodic'" class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('frequency') }}</label>
                                <select class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white"><option>{{ t('weekly') }}</option><option>{{ t('monthly') }}</option></select>
                            </div>
                            <div>
                                <label class="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('day') }}</label>
                                <input v-model="paymentDay" type="number" min="1" max="31" class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white" placeholder="1-31">
                            </div>
                        </div>
                        <button type="submit" class="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl shadow-lg transition-colors">{{ payMode === 'periodic' ? t('schedulePay') : t('payNow') }}</button>
                    </form>
                </div>

                <div v-if="showActionModal === 'exchange'" class="space-y-6">
                     <p class="text-center text-xs text-slate-500 font-medium">{{ t('calcInfo') }}</p>
                     <div class="flex items-center gap-4 bg-slate-50 dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-700">
                        <input v-model="exchangeAmount" @input="calculateExchange" type="number" class="bg-transparent text-4xl font-mono font-black w-full outline-none text-slate-900 dark:text-white placeholder-slate-300" placeholder="0">
                        <div class="relative min-w-[80px]">
                            <select v-model="exchangeFrom" @change="calculateExchange" class="bg-transparent font-bold text-xl text-slate-600 dark:text-slate-400 outline-none appearance-none pr-6 cursor-pointer w-full text-right"><option value="EUR">EUR</option><option value="USD">USD</option><option value="GBP">GBP</option></select>
                        </div>
                     </div>
                     <div class="flex justify-center -my-4 relative z-10 text-orange-500"><svg class="w-8 h-8 bg-white dark:bg-[#1E293B] rounded-full p-1 border dark:border-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg></div>
                     <div class="flex items-center gap-4 bg-slate-50 dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-700">
                        <input type="text" :value="exchangeResult" disabled class="bg-transparent text-4xl font-mono font-black w-full outline-none text-indigo-500">
                        <div class="relative min-w-[80px]">
                             <select v-model="exchangeTo" @change="calculateExchange" class="bg-transparent font-bold text-xl text-orange-500 outline-none appearance-none pr-6 cursor-pointer w-full text-right"><option value="EUR">EUR</option><option value="USD">USD</option><option value="GBP">GBP</option></select>
                        </div>
                     </div>
                </div>
            </div>
        </div>
    </div>

    <div v-if="showReminderModal" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
        <div class="bg-white dark:bg-[#161e2e] rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl relative border border-white/10 flex flex-col max-h-[80vh]">
            <button @click="showReminderModal = false" class="absolute top-6 right-6 text-slate-400 hover:text-slate-600 text-xl">✕</button>
            <h3 class="text-xl font-extrabold text-slate-900 dark:text-white mb-1">{{ t('reminders') }}</h3>
            <p class="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-6">{{ selectedDateForReminder }} de {{ calendarMonthName }}</p>

            <div class="flex-1 overflow-y-auto mb-6 space-y-3 pr-2">
                <div v-if="dayReminders.length === 0" class="text-center py-10 text-slate-400">
                    <p class="text-xs">{{ t('noReminders') }}</p>
                </div>
                <div v-else v-for="rem in dayReminders" :key="rem.id" class="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <div class="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs shrink-0">
                        {{ rem.time }}
                    </div>
                    <p class="text-sm font-bold text-slate-800 dark:text-white flex-1">{{ rem.title }}</p>
                    <button @click="deleteReminder(rem.id)" class="text-slate-300 hover:text-red-500 transition-colors">✕</button>
                </div>
            </div>

            <form @submit.prevent="addReminder" class="pt-4 border-t border-slate-100 dark:border-slate-700">
                <p class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{{ t('addReminder') }}</p>
                <div class="flex gap-2 mb-3">
                    <input v-model="newReminder.time" type="time" required class="w-24 px-3 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none text-slate-900 dark:text-white font-bold text-center">
                    <input v-model="newReminder.title" type="text" required :placeholder="t('reminderTitle')" class="flex-1 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none text-slate-900 dark:text-white font-medium text-sm">
                </div>
                <button type="submit" class="w-full py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all text-sm">
                    + {{ t('addReminder') }}
                </button>
            </form>
        </div>
    </div>

    <div v-if="showAddAccountModal" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
        <div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl relative">
            <button @click="showAddAccountModal = false" class="absolute top-6 right-6 text-slate-400 hover:text-slate-600">✕</button>
            <h3 class="text-2xl font-bold mb-6 text-slate-900 dark:text-white text-center">{{ t('newAccount') }}</h3>
            
            <form @submit.prevent="createAccount" class="space-y-6">
                <div class="grid grid-cols-3 gap-2">
                    <button type="button" @click="newAccount.type = 'Banco'" :class="['p-3 rounded-xl border-2 text-xs font-bold uppercase transition-all flex flex-col items-center gap-1', newAccount.type === 'Banco' ? 'border-indigo-500 bg-indigo-50 text-indigo-600' : 'border-slate-200 text-slate-400']">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                        {{ t('bank') }}
                    </button>
                    <button type="button" @click="newAccount.type = 'Efectivo'" :class="['p-3 rounded-xl border-2 text-xs font-bold uppercase transition-all flex flex-col items-center gap-1', newAccount.type === 'Efectivo' ? 'border-indigo-500 bg-indigo-50 text-indigo-600' : 'border-slate-200 text-slate-400']">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                        {{ t('cash') }}
                    </button>
                    <button type="button" @click="newAccount.type = 'Crypto'" :class="['p-3 rounded-xl border-2 text-xs font-bold uppercase transition-all flex flex-col items-center gap-1', newAccount.type === 'Crypto' ? 'border-indigo-500 bg-indigo-50 text-indigo-600' : 'border-slate-200 text-slate-400']">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                        Crypto
                    </button>
                </div>

                <input v-model="newAccount.name" type="text" :placeholder="t('accountNamePlaceholder')" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white">
                
                <div class="relative">
                    <input v-model="newAccount.balance" 
                       type="text" 
                       inputmode="decimal" 
                       placeholder="0,00" 
                       required 
                       class="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-xl font-bold text-slate-800 dark:text-white">
                    <span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">€</span>
                </div>

                <button type="submit" class="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl shadow-lg hover:bg-indigo-700 transition-colors">{{ t('create') }}</button>
            </form>
        </div>
    </div>

    <div v-if="showCreateGoalModal" class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
        <div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl relative border border-white/10">
            <button @click="showCreateGoalModal = false" class="absolute top-6 right-6 text-slate-400 hover:text-slate-600">✕</button>
            
            <h3 class="text-2xl font-black mb-8 text-slate-900 dark:text-white text-center">
                {{ isEditingGoal ? t('savings.editGoal') : t('savings.createGoal') }}
            </h3>
            
            <form @submit.prevent="saveGoal" class="space-y-6">
                
                <div>
                    <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('savings.goalName') }}</label>
                    <input v-model="newGoal.name" type="text" placeholder="Ej: Viaje a Japón" required class="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-slate-800 dark:text-white outline-none focus:border-indigo-500 transition-colors">
                </div>
                
                <div>
                    <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{{ t('savings.targetAmount') }}</label>
                    <div class="relative">
                        <input v-model="newGoal.target" 
                               @input="newGoal.target = newGoal.target.toString().replace(/[^0-9,.]/g, '')"
                               type="text" 
                               inputmode="decimal" 
                               placeholder="0,00" 
                               required 
                               class="w-full pl-5 pr-12 py-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-bold text-xl text-slate-800 dark:text-white outline-none focus:border-indigo-500 transition-colors">
                        <span class="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 font-bold">€</span>
                    </div>
                </div>

                <div>
                    <label class="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Icono</label>
                    <div class="flex gap-3 justify-center">
                        <button type="button" v-for="icon in ['travel','car','home','gift','general']" :key="icon" @click="newGoal.icon = icon" :class="['w-12 h-12 rounded-xl flex items-center justify-center border-2 transition-all', newGoal.icon === icon ? 'border-indigo-500 bg-indigo-50 text-indigo-600' : 'border-slate-200 dark:border-slate-700 text-slate-400']">
                            <svg v-if="icon === 'travel'" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            <svg v-else-if="icon === 'car'" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
                            <svg v-else-if="icon === 'home'" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
                            <svg v-else-if="icon === 'gift'" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path></svg>
                            <svg v-else class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        </button>
                    </div>
                </div>

                <button type="submit" class="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all">
                    {{ isEditingGoal ? t('save') : t('create') }}
                </button>
            </form>
        </div>
    </div>

    <div v-if="showGoalTransactionModal" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
        <div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl relative">
            <button @click="showGoalTransactionModal = false" class="absolute top-6 right-6 text-slate-400 hover:text-slate-600">✕</button>
            
            <div class="text-center mb-6">
                <div class="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-500 mx-auto mb-4">
                    <svg v-if="goalTxType === 'deposit'" class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                    <svg v-else class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"></path></svg>
                </div>
                <h3 class="text-xl font-bold text-slate-900 dark:text-white">
                    {{ goalTxType === 'deposit' ? t('deposit') : t('withdraw') }} {{ selectedGoal.name }}
                </h3>
            </div>

            <form @submit.prevent="handleGoalTransaction" class="space-y-6">
                
                <div class="relative">
                    <label class="block text-xs font-bold text-slate-400 uppercase mb-2 text-center">{{ t('amount') }}</label>
                    <input v-model="goalTxAmount" type="number" step="0.01" required class="w-full text-center text-4xl font-mono font-black bg-transparent border-b-2 border-slate-200 dark:border-slate-700 focus:border-indigo-500 outline-none pb-2 text-slate-900 dark:text-white" placeholder="0.00">
                </div>

                <div>
                    <label class="block text-xs font-bold text-slate-400 uppercase mb-2 text-center">
                        {{ goalTxType === 'deposit' ? t('fromAccount') : t('toAccount') }}
                    </label>
                    <select v-model="selectedAccountForGoal" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold appearance-none text-center text-slate-800 dark:text-white">
                        <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
                            {{ acc.name }} ({{ formatCurrency(acc.balance) }})
                        </option>
                    </select>
                </div>

                <div v-if="goalTxType === 'deposit'" class="flex items-center justify-center gap-2">
                    <input type="checkbox" id="periodic" v-model="isPeriodicGoal" class="w-4 h-4 text-indigo-600 rounded border-slate-300">
                    <label for="periodic" class="text-sm font-bold text-slate-600 dark:text-slate-300">{{ t('periodic') }}</label>
                </div>

                <button type="submit" :class="['w-full py-4 text-white font-bold rounded-xl shadow-lg transition-colors', goalTxType === 'deposit' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-red-500 hover:bg-red-600']">
                    {{ t('confirm') }}
                </button>
            </form>
        </div>
    </div>

    <div v-if="showDeleteGoalConfirm" class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
        <div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-center relative">
            
            <div class="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500 animate-bounce-small">
                <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
            </div>

            <h3 class="text-xl font-black text-slate-900 dark:text-white mb-2">¿Eliminar esta hucha?</h3>
            <p class="text-sm text-slate-500 dark:text-slate-400 mb-8 font-medium">
                Estás a punto de borrar <span class="text-slate-900 dark:text-white font-bold">"{{ goalToDelete?.name }}"</span>. Esta acción no se puede deshacer.
            </p>

            <div class="flex flex-col gap-3">
                <button @click="executeDeleteGoal" class="w-full py-4 bg-red-500 hover:bg-red-600 text-white font-bold rounded-2xl shadow-lg shadow-red-500/30 transition-all active:scale-[0.98]">
                    SÍ, ELIMINAR
                </button>
                <button @click="showDeleteGoalConfirm = false" class="w-full py-4 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-white font-bold rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                    NO, CANCELAR
                </button>
            </div>
        </div>
    </div>

    <Transition name="fade">
        <div v-if="showGlobalMenu" class="fixed inset-0 z-[999] flex flex-col justify-end sm:justify-center items-center bg-black/60 backdrop-blur-sm" @click="showGlobalMenu = false">
            <div class="bg-white dark:bg-[#1E293B] w-full sm:w-80 rounded-t-[2.5rem] sm:rounded-[2.5rem] p-6 shadow-2xl border-t sm:border border-white/20 transform transition-all animate-slide-up" @click.stop>
                <div class="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-6"></div>
                <h3 class="text-center font-bold text-lg mb-6 text-slate-900 dark:text-white">{{ selectedAccountForMenu?.name }}</h3>
                <div class="space-y-3">
                    <button @click="openEditModal(selectedAccountForMenu); showGlobalMenu = false" class="w-full py-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-2xl flex items-center justify-center gap-3 transition-colors text-slate-700 dark:text-white font-bold">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path></svg> {{ t('edit') }}
                    </button>
                    <button @click="confirmDelete(selectedAccountForMenu); showGlobalMenu = false" class="w-full py-4 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-2xl flex items-center justify-center gap-3 transition-colors text-red-500 font-bold">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg> {{ t('delete') }}
                    </button>
                </div>
                <button @click="showGlobalMenu = false" class="w-full py-4 mt-6 text-slate-400 font-bold text-sm hover:text-slate-600 dark:hover:text-slate-200">{{ t('cancel') }}</button>
            </div>
        </div>
    </Transition>

    

  </div>
</template>

<script setup>
import { ref, onMounted, computed, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { auth, db } from '../firebase';
import { signOut, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { doc, getDoc, collection, addDoc, onSnapshot, updateDoc, increment, deleteDoc, getDocs, query, where, orderBy, serverTimestamp, collectionGroup } from 'firebase/firestore';
const router = useRouter();

// ================= ESTADO DE LA APP =================
const loading = ref(true);
const userData = ref({});
const currentTab = ref('dashboard');
const hideBalance = ref(false);
const showProfileMenu = ref(false);
const showLogoutConfirm = ref(false);
const showPasswordModal = ref(false);
const showActionModal = ref(null);
const isDarkMode = ref(false);
const currentLanguage = ref('es');
const pwdForm = ref({ current: '', new: '', confirm: '' });

// --- NUEVO: ESTADO DEL MENÚ MÓVIL ---
const isMobileMenuOpen = ref(false);

// Modifica la función closeDropdowns para que NO cierre el menú móvil al tocar dentro,
// pero sí al tocar el contenido principal.
const closeMobileMenu = () => {
    isMobileMenuOpen.value = false;
};

// Modifica la selección del menú para que cierre el drawer al hacer click en un item
const selectTab = (id) => {
    currentTab.value = id;
    isMobileMenuOpen.value = false; // Cerrar menú al navegar
};

// Listas de Datos (Firebase)
const accounts = ref([]);       
const transactions = ref([]);   
const savingsGoals = ref([]);   
const reminders = ref([]);
const familyList = ref([]); // Lista de menores

// FUNCIÓN PARA BUSCAR HIJOS Y CALCULAR SU SALDO EN VIVO
const fetchFamilyMembers = () => {
    const userUid = auth.currentUser.uid;
    
    // 1. Buscamos usuarios que tengan tu ID como supervisor
    const q = query(collection(db, "users"), where("supervisorUid", "==", userUid));

    onSnapshot(q, (snapshot) => {
        // Creamos la lista base
        const members = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            balance: 0,
            iban: 'Sin IBAN' // Valor por defecto
        }));
        
        familyList.value = members;

        // 2. PARA CADA MIEMBRO: Escuchamos sus cuentas
        members.forEach((member, index) => {
            onSnapshot(collection(db, "users", member.id, "accounts"), (accSnap) => {
                
                let total = 0;
                let foundIban = null;

                // Recorremos las cuentas del niño una por una
                accSnap.docs.forEach(accDoc => {
                    const data = accDoc.data();
                    
                    // A) Sumamos el dinero
                    total += (parseFloat(data.balance) || 0);

                    // B) Si es la cuenta del Banco y tiene IBAN, lo guardamos
                    if (data.type === 'Banco' && data.iban) {
                        foundIban = data.iban;
                    }
                });
                
                // Actualizamos los datos en TU pantalla
                familyList.value[index].balance = total;
                
                // Si encontramos IBAN, lo ponemos. Si no, dejamos el texto por defecto.
                if (foundIban) {
                    familyList.value[index].iban = foundIban;
                }
            });
        });
        
        console.log("Familia actualizada: Saldos e IBANs sincronizados.");
    });
};


// --- VARIABLES DE INVERSIÓN (SIMULACIÓN EN TIEMPO REAL) ---
const marketInterval = ref(null);

const investmentAssets = ref([
    { 
        id: 'tgro', symbol: 'TGRO', name: 'TechGrow Inc.', type: 'STOCK', price: 148.27, change: -1.40, 
        // Array de puntos para dibujar la gráfica
        history: [140, 142, 138, 145, 144, 148, 150, 146, 142, 149, 148] 
    },
    { 
        id: 'glen', symbol: 'GLEN', name: 'Global Energy', type: 'STOCK', price: 82.85, change: 1.49, 
        history: [70, 75, 72, 78, 80, 85, 82, 88, 90, 85, 82] 
    },
    { 
        id: 'bitx', symbol: 'BITX', name: 'Bitcoin X', type: 'CRYPTO', price: 3693.44, change: 2.07, 
        history: [3500, 3550, 3600, 3580, 3620, 3700, 3650, 3750, 3800, 3720, 3693] 
    },
    { 
        id: 'sgld', symbol: 'SGLD', name: 'Safe Gold ETF', type: 'ETF', price: 54.07, change: -0.31, 
        history: [55, 54, 54.5, 53, 53.5, 54, 53.8, 54.2, 53.9, 54.1, 54.07] 
    },
    { 
        id: 'evmot', symbol: 'EVMOT', name: 'EV Motors', type: 'STOCK', price: 195.28, change: 2.29, 
        history: [180, 185, 182, 190, 188, 195, 200, 198, 192, 196, 195] 
    }
]);

// Función auxiliar para convertir el array de números en un Path SVG (M... L...)
const getChartPath = (history) => {
    const min = Math.min(...history);
    const max = Math.max(...history);
    const range = max - min || 1;
    const width = 200; // Ancho del SVG
    const height = 50; // Alto del SVG

    // Creamos los puntos SVG normalizando los valores
    const points = history.map((val, index) => {
        const x = (index / (history.length - 1)) * width;
        const y = height - ((val - min) / range) * height; // Invertimos Y porque SVG va de arriba a abajo
        return `${x},${y}`;
    });

    return `M${points.join(' L')}`;
};

// SIMULADOR DE MERCADO
const startMarketSimulation = () => {
    marketInterval.value = setInterval(() => {
        investmentAssets.value.forEach(asset => {
            // 1. Variación aleatoria del precio (-2% a +2%)
            const volatility = asset.type === 'CRYPTO' ? 0.05 : 0.02;
            const changePercent = (Math.random() * volatility * 2) - volatility;
            const newPrice = asset.price * (1 + changePercent);
            
            // 2. Actualizar datos
            asset.price = newPrice;
            asset.change = (changePercent * 100).toFixed(2);
            
            // 3. Mover gráfico: Quitamos el primero, metemos el nuevo precio al final
            asset.history.shift();
            asset.history.push(newPrice);
        });
    }, 3000); // Actualiza cada 3 segundos
};



// Modales
const showAddAccountModal = ref(false);
const showCreateGoalModal = ref(false);
const showGoalTransactionModal = ref(false);
const showReminderModal = ref(false);
const showGlobalMenu = ref(false); // Para editar cuentas
const isFamilyActive = ref(false);
// Variable para controlar qué wallet se despliega
const openWalletType = ref(null);
// Formularios
const newAccount = ref({ name: '', type: 'Banco', balance: '' });
const isEditing = ref(false);
const editingAccountId = ref(null);
const newGoal = ref({ name: '', target: '', icon: 'general' });
const newReminder = ref({ title: '', time: '' });
const exchangeAmount = ref('');
const exchangeResult = ref('0.00');
const exchangeFrom = ref('EUR');
const exchangeTo = ref('USD');
const actionAmount = ref('');
const actionConcept = ref('');
const payMode = ref('now');
const paymentDay = ref('');


// Estado para Transacciones de Hucha
const selectedGoal = ref(null);
const selectedAccountForMenu = ref(null);
const goalTxType = ref('deposit'); 
const goalTxAmount = ref('');
const selectedAccountForGoal = ref('');
const isPeriodicGoal = ref(false);
const tempCode = ref('');
// Variables para Editar Huchas
const isEditingGoal = ref(false);
const editingGoalId = ref(null);
// Estado Calendario
const currentCalendarDate = ref(new Date());
const selectedDateForReminder = ref(null);

// Notificaciones
const showNotification = ref(false);
const notificationTitle = ref('');
const notificationBody = ref('');
const notificationType = ref('success');

// DICCIONARIO DE TRADUCCIONES (ES, EN, PT)
const texts = {
  es: {
    menu: { dashboard: 'Resumen', accounts: 'Cuentas', movements: 'Movimientos', transfers: 'Transferencias', savings: 'Ahorro', invest: 'Inversión', profile: 'Configuración' },
    welcomeBack: 'Bienvenido de nuevo',
    logout: 'Cerrar Sesión', cancel: 'Cancelar', confirm: 'Confirmar', save: 'Guardar', create: 'Crear', edit: 'Editar', delete: 'Eliminar', updateBtn: 'Actualizar',
    totalBalance: 'Patrimonio Total', activeAccounts: 'Cuentas activas', recentActivity: 'Actividad Reciente', noMovements: 'No hay movimientos recientes.',
    
    // GESTIÓN FAMILIAR
    familySummary: 'Resumen Familiar',
    familyManagement: 'Gestión Familiar',
    familyDesc: 'Gestiona las cuentas de tus tutelados.',
    codeDesc: 'Código para vincular dispositivo.',
    linkNew: 'Generar Código',
    accessCode: 'CÓDIGO DE ACCESO',
    linkedAccounts: 'Cuentas Supervisadas',
    noLinkedAccounts: 'No hay cuentas vinculadas.',
    supervisorTitle: 'Cuenta Supervisada',
    tutorLabel: 'Tu Tutor/a Legal',
    tutorDesc: 'Cuenta gestionada por tu tutor.',

    // BANCA
    newAccount: 'Nueva Cuenta', accountNamePlaceholder: 'Nombre (ej. Principal)', bank: 'Banco', cash: 'Efectivo', empty: 'Vacío', currentBalance: 'Saldo Actual', 
    accCreated: 'Cuenta creada.', changesSaved: 'Guardado.', accountDeleted: 'Eliminada.', cannotDelete: 'Error al eliminar.',
    
    // MOVIMIENTOS
    searchPlaceholder: 'Buscar...', income: 'Ingresos', expense: 'Gastos', newMovement: 'Nuevo Movimiento', editMovement: 'Editar', 
    concept: 'Concepto', conceptPlaceholder: 'Ej: Supermercado...', date: 'Fecha', account: 'Cuenta',

    // TRANSFERENCIAS
    transfers: { new: 'Nueva Transferencia', contacts: 'Favoritos', own: 'Traspaso Interno', selectSource: 'Cuenta Origen', selectDest: 'Cuenta Destino', iban: 'IBAN Destino', saveContact: 'Guardar contacto' },
    actions: { transfer: 'Transferir', pay: 'Pagar', exchange: 'Cambio Divisa' }, 
    amount: 'Importe', sent: 'Enviar', recipient: 'Beneficiario',
    payNow: 'Pagar Ahora', periodic: 'Periódico', schedulePay: 'Programar', frequency: 'Frecuencia', weekly: 'Semanal', monthly: 'Mensual', day: 'Día', 
    calcInfo: 'Cambio aproximado',

    // INVERSIÓN (CLAVES CORREGIDAS SEGÚN TU PANTALLA)
    investment: { 
        title: 'Cartera de Inversión', 
        marketOpen: 'MERCADO ABIERTO', 
        marketClosed: 'MERCADO CERRADO',
        portfolioValue: 'VALOR DEL PORTAFOLIO',
        globalMarket: 'Mercado Global',
        selectAsset: 'Selecciona un activo para ver los detalles',
        myAssets: 'Mis Activos',
        buy: 'Comprar',
        sell: 'Vender',
        qty: 'Cantidad',
        price: 'Precio',
        total: 'Total',
        newAsset: 'Comprar Activo'
    },

    // AHORRO
    savings: { title: 'Mis Huchas', streak: 'Racha', streakDesc: '¡Sigue así!', savedMonth: 'Este mes', lastDeposit: 'Último ingreso', leftMilestone: 'para la meta', create: 'Nueva Meta', createGoal: 'Crear Hucha', editGoal: 'Editar', goalName: 'Nombre', targetAmount: 'Objetivo', deposit: 'Ingresar', withdraw: 'Sacar', confirm: 'Confirmar' },

    // AJUSTES
    settingsTitle: 'Configuración', appearanceLang: 'Apariencia', language: 'Idioma', darkMode: 'Modo Oscuro', 
    securityTitle: 'Seguridad', emailLabel: 'Email', passwordLabel: 'Contraseña', changePassTitle: 'Cambiar Contraseña', currPass: 'Actual', newPass: 'Nueva', confirmPass: 'Confirmar', 
    logoutTitle: '¿Salir?', logoutDesc: 'Tendrás que loguearte de nuevo.', logoutConfirm: 'Cerrar Sesión', logoutCancel: 'Cancelar', 
    reminders: 'Agenda', noReminders: 'Nada pendiente.', addReminder: 'Añadir Recordatorio', reminderTitle: 'Título', reminderAdded: 'Añadido.'
  },

  en: {
    menu: { dashboard: 'Overview', accounts: 'Accounts', movements: 'Transactions', transfers: 'Transfers', savings: 'Savings', invest: 'Invest', profile: 'Settings' },
    welcomeBack: 'Welcome back',
    logout: 'Log Out', cancel: 'Cancel', confirm: 'Confirm', save: 'Save', create: 'Create', edit: 'Edit', delete: 'Delete', updateBtn: 'Update',
    totalBalance: 'Total Net Worth', activeAccounts: 'Active accounts', recentActivity: 'Recent Activity', noMovements: 'No recent transactions.',
    
    familySummary: 'Family Overview',
    familyManagement: 'Family Management',
    familyDesc: 'Manage minor accounts.',
    codeDesc: 'Link code for minors.',
    linkNew: 'Generate Code',
    accessCode: 'ACCESS CODE',
    linkedAccounts: 'Supervised Accounts',
    noLinkedAccounts: 'No linked accounts.',
    supervisorTitle: 'Supervised Account',
    tutorLabel: 'Legal Guardian',
    tutorDesc: 'Managed by your guardian.',

    newAccount: 'New Account', accountNamePlaceholder: 'Name (e.g. Main)', bank: 'Bank', cash: 'Cash', empty: 'Empty', currentBalance: 'Current Balance', 
    accCreated: 'Created.', changesSaved: 'Saved.', accountDeleted: 'Deleted.', cannotDelete: 'Error deleting.',
    
    searchPlaceholder: 'Search...', income: 'Income', expense: 'Expenses', newMovement: 'New Transaction', editMovement: 'Edit', 
    concept: 'Concept', conceptPlaceholder: 'Ex: Groceries...', date: 'Date', account: 'Account',

    transfers: { new: 'New Transfer', contacts: 'Favorites', own: 'Internal Transfer', selectSource: 'From Account', selectDest: 'To Account', iban: 'IBAN', saveContact: 'Save contact' },
    actions: { transfer: 'Transfer', pay: 'Pay', exchange: 'Exchange' }, 
    amount: 'Amount', sent: 'Send', recipient: 'Recipient',
    payNow: 'Pay Now', periodic: 'Recurring', schedulePay: 'Schedule', frequency: 'Frequency', weekly: 'Weekly', monthly: 'Monthly', day: 'Day', 
    calcInfo: 'Approx. rate',

    // INVESTMENT (FIXED KEYS)
    investment: { 
        title: 'Investment Portfolio', 
        marketOpen: 'MARKET OPEN', 
        marketClosed: 'MARKET CLOSED',
        portfolioValue: 'PORTFOLIO VALUE',
        globalMarket: 'Global Market',
        selectAsset: 'Select an asset to view details',
        myAssets: 'My Assets',
        buy: 'Buy',
        sell: 'Sell',
        qty: 'Qty',
        price: 'Price',
        total: 'Total',
        newAsset: 'Buy Asset'
    },

    savings: { title: 'Savings Goals', streak: 'Streak', streakDesc: 'Keep it up!', savedMonth: 'This month', lastDeposit: 'Last deposit', leftMilestone: 'left', create: 'New Goal', createGoal: 'Create Goal', editGoal: 'Edit', goalName: 'Name', targetAmount: 'Target', deposit: 'Deposit', withdraw: 'Withdraw', confirm: 'Confirm' },

    settingsTitle: 'Settings', appearanceLang: 'Appearance', language: 'Language', darkMode: 'Dark Mode', 
    securityTitle: 'Security', emailLabel: 'Email', passwordLabel: 'Password', changePassTitle: 'Change Password', currPass: 'Current', newPass: 'New', confirmPass: 'Confirm', 
    logoutTitle: 'Log out?', logoutDesc: 'You need to sign in again.', logoutConfirm: 'Log Out', logoutCancel: 'Cancel', 
    reminders: 'Reminders', noReminders: 'Nothing pending.', addReminder: 'Add Reminder', reminderTitle: 'Title', reminderAdded: 'Added.'
  },

  pt: {
    menu: { dashboard: 'Resumo', accounts: 'Contas', movements: 'Transações', transfers: 'Transferências', savings: 'Poupança', invest: 'Investimentos', profile: 'Configurações' },
    welcomeBack: 'Bem-vindo',
    logout: 'Sair', cancel: 'Cancelar', confirm: 'Confirmar', save: 'Salvar', create: 'Criar', edit: 'Editar', delete: 'Apagar', updateBtn: 'Atualizar',
    totalBalance: 'Patrimônio Total', activeAccounts: 'Contas ativas', recentActivity: 'Atividade Recente', noMovements: 'Sem movimentos.',
    
    familySummary: 'Resumo Familiar',
    familyManagement: 'Gestão Familiar',
    familyDesc: 'Gerenciar contas de menores.',
    codeDesc: 'Gerar código de vínculo.',
    linkNew: 'Gerar Código',
    accessCode: 'CÓDIGO DE ACESSO',
    linkedAccounts: 'Contas Supervisionadas',
    noLinkedAccounts: 'Nenhuma conta.',
    supervisorTitle: 'Conta Supervisionada',
    tutorLabel: 'Tutor Legal',
    tutorDesc: 'Conta gerenciada pelo tutor.',

    newAccount: 'Nova Conta', accountNamePlaceholder: 'Nome (ex. Principal)', bank: 'Banco', cash: 'Dinheiro', empty: 'Vazio', currentBalance: 'Saldo', 
    accCreated: 'Criada.', changesSaved: 'Salvo.', accountDeleted: 'Apagada.', cannotDelete: 'Erro ao apagar.',
    
    searchPlaceholder: 'Buscar...', income: 'Receitas', expense: 'Despesas', newMovement: 'Novo Movimento', editMovement: 'Editar', 
    concept: 'Conceito', conceptPlaceholder: 'Ex: Supermercado...', date: 'Data', account: 'Conta',

    transfers: { new: 'Nova Transferência', contacts: 'Favoritos', own: 'Interna', selectSource: 'Origem', selectDest: 'Destino', iban: 'IBAN', saveContact: 'Salvar contato' },
    actions: { transfer: 'Transferir', pay: 'Pagar', exchange: 'Câmbio' }, 
    amount: 'Valor', sent: 'Enviar', recipient: 'Destinatário',
    payNow: 'Pagar Agora', periodic: 'Recorrente', schedulePay: 'Agendar', frequency: 'Frequência', weekly: 'Semanal', monthly: 'Mensal', day: 'Dia', 
    calcInfo: 'Taxa aprox.',

    // INVESTMENT (FIXED KEYS)
    investment: { 
        title: 'Carteira de Investimentos', 
        marketOpen: 'MERCADO ABERTO', 
        marketClosed: 'MERCADO FECHADO',
        portfolioValue: 'VALOR DO PORTFÓLIO',
        globalMarket: 'Mercado Global',
        selectAsset: 'Selecione um ativo para ver detalhes',
        myAssets: 'Meus Ativos',
        buy: 'Comprar',
        sell: 'Vender',
        qty: 'Qtd',
        price: 'Preço',
        total: 'Total',
        newAsset: 'Comprar Ativo'
    },

    savings: { title: 'Metas', streak: 'Sequência', streakDesc: 'Continue assim!', savedMonth: 'Este mês', lastDeposit: 'Último', leftMilestone: 'para meta', create: 'Criar Meta', createGoal: 'Nova Meta', editGoal: 'Editar', goalName: 'Nome', targetAmount: 'Objetivo', deposit: 'Depositar', withdraw: 'Sacar', confirm: 'Confirmar' },

    settingsTitle: 'Configurações', appearanceLang: 'Aparência', language: 'Idioma', darkMode: 'Modo Escuro', 
    securityTitle: 'Segurança', emailLabel: 'E-mail', passwordLabel: 'Senha', changePassTitle: 'Mudar Senha', currPass: 'Atual', newPass: 'Nova', confirmPass: 'Confirmar', 
    logoutTitle: 'Sair?', logoutDesc: 'Terá que fazer login novamente.', logoutConfirm: 'Sair', logoutCancel: 'Cancelar', 
    reminders: 'Lembretes', noReminders: 'Nada pendente.', addReminder: 'Adicionar', reminderTitle: 'Título', reminderAdded: 'Adicionado.'
  }
};

const menuItems = computed(() => [
    { id: 'dashboard', label: t('menu.dashboard') },
    { id: 'accounts', label: t('menu.accounts') },
    { id: 'movements', label: t('menu.movements') },
    { id: 'transfers', label: t('menu.transfers') },
    { id: 'savings', label: t('menu.savings') },
    { id: 'invest', label: t('menu.invest') }
]);

// ================= CÁLCULOS =================
const totalNetWorth = computed(() => {
    const accTotal = accounts.value.reduce((sum, acc) => sum + (parseFloat(acc.balance) || 0), 0);
    const goalsTotal = savingsGoals.value.reduce((sum, goal) => sum + (parseFloat(goal.current) || 0), 0);
    return accTotal + goalsTotal;
});


// --- IBAN DINÁMICO (Nombre corregido para que coincida con tu HTML) ---
const displayIBAN = computed(() => {
    // 1. Buscamos la primera cuenta de tipo 'Banco'
    const bankAcc = accounts.value.find(a => a.type === 'Banco');
    
    // 2. Si existe y tiene IBAN, lo mostramos. Si no, mostramos "Generando..." o ceros
    if (bankAcc && bankAcc.iban) {
        return bankAcc.iban;
    }
    return "ES00 0000 0000 00 0000000000"; 
});

// Función de copiar
const copyToClipboard = async () => {
    try {
        await navigator.clipboard.writeText(displayIBAN.value);
        triggerNotification('Copiado', 'IBAN copiado al portapapeles');
    } catch (err) {
        triggerNotification('Error', 'No se pudo copiar', 'error');
    }
};

// ========================================================
// 1. CÁLCULOS AHORRO (ARREGLADOS Y GLOBALES)
// ========================================================

// Total Ahorrado (Suma de TODAS las huchas activas)
const totalSavedInGoals = computed(() => {
    return savingsGoals.value.reduce((sum, goal) => {
        const val = parseFloat(goal.current);
        return sum + (isNaN(val) ? 0 : Math.max(0, val)); // Evita negativos y NaN
    }, 0);
});

// Ahorrado ESTE MES (Basado en historial de transacciones)
const savedThisMonth = computed(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return transactions.value
        .filter(t => {
            const d = t.date.toDate ? t.date.toDate() : new Date(t.date);
            // Solo contamos INGRESOS a huchas (type: expense, category: savings)
            return t.type === 'expense' && 
                   (t.category === 'savings' || t.title.toLowerCase().includes('ahorro')) &&
                   d.getMonth() === currentMonth && 
                   d.getFullYear() === currentYear;
        })
        .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
});

// Último Depósito (Global de cualquier hucha)
const lastDepositAmount = computed(() => {
    const last = transactions.value.find(t => 
        t.type === 'expense' && (t.category === 'savings' || t.title.toLowerCase().includes('ahorro'))
    );
    return last ? Math.abs(parseFloat(last.amount)) : 0;
});

// Siguiente Hito (Calcula el % real para la barra)
// Obtener TODAS las metas activas (para la lista de progreso)
const allActiveMilestones = computed(() => {
    return savingsGoals.value
        .map(g => {
            const current = Math.max(0, parseFloat(g.current) || 0);
            const target = parseFloat(g.target) || 1;
            return { 
                ...g, 
                current, 
                target,
                percentage: Math.min((current / target) * 100, 100),
                remaining: Math.max(0, target - current)
            };
        })
        .filter(g => g.percentage < 100) // Solo las no completadas
        .sort((a, b) => a.percentage - b.percentage); // Ordenar: las más vacías primero (o al revés si prefieres b.percentage - a.percentage)
});

// Racha
const savingStreak = computed(() => {
    return userData.value.streak || (transactions.value.length > 0 ? 1 : 0); 
});

// ========================================================
// 2. GESTIÓN DE DINERO (SIN CONFETI)
// ========================================================

const handleGoalTransaction = async () => {
    let rawAmount = goalTxAmount.value.toString().replace(',', '.');
    const amount = Math.abs(parseFloat(rawAmount)); 

    if (isNaN(amount) || amount <= 0) {
        triggerNotification('Error', 'Importe incorrecto', 'error'); return;
    }

    const userUid = auth.currentUser.uid;
    const accId = selectedAccountForGoal.value;
    const goalId = selectedGoal.value.id;
    
    // Datos actuales
    const acc = accounts.value.find(a => a.id === accId);
    // Forzamos que el saldo actual de la hucha se lea como positivo para cálculos
    const currentGoalBalance = Math.max(0, parseFloat(selectedGoal.value.current) || 0);

    try {
        if (goalTxType.value === 'deposit') {
            // --- INGRESAR ---
            if (acc.balance < amount) { 
                triggerNotification('Error', 'No tienes saldo en el banco', 'error'); return; 
            }
            
            // 1. Restar Banco
            await updateDoc(doc(db, "users", userUid, "accounts", accId), { balance: increment(-amount) });
            // 2. Sumar Hucha
            await updateDoc(doc(db, "users", userUid, "savingsGoals", goalId), { current: increment(amount) });
            // 3. Registrar
            await addDoc(collection(db, "users", userUid, "transactions"), {
                title: `Ahorro: ${selectedGoal.value.name}`,
                amount: amount, 
                type: 'expense', 
                category: 'savings',
                accountId: accId,
                date: new Date().toISOString(),
                createdAt: new Date()
            });

            // CHECK: ¿Meta Completada? (Solo Notificación) 🏆
            if (currentGoalBalance + amount >= parseFloat(selectedGoal.value.target)) {
                triggerNotification('¡OBJETIVO CONSEGUIDO! 🏆', `Has completado la meta: ${selectedGoal.value.name}`, 'success');
            } else {
                triggerNotification('Ahorrado', 'Dinero movido a la hucha');
            }

        } else {
            // --- RETIRAR ---
            if (currentGoalBalance < amount) { 
                triggerNotification('Error', 'No puedes retirar más de lo que tienes', 'error'); return; 
            }

            // 1. Restar Hucha
            await updateDoc(doc(db, "users", userUid, "savingsGoals", goalId), { current: increment(-amount) });
            // 2. Sumar Banco
            await updateDoc(doc(db, "users", userUid, "accounts", accId), { balance: increment(amount) });
            // <--- NUEVO: 3. Actualizamos visualmente la hucha al instante
            const goalIndex = savingsGoals.value.findIndex(g => g.id === goalId);
            if (goalIndex !== -1) {
                // Math.max para que nunca baje de 0 visualmente
                savingsGoals.value[goalIndex].current = Math.max(0, currentGoalBalance - amount);
            }
            // 4. Registrar
            await addDoc(collection(db, "users", userUid, "transactions"), {
                title: `Retiro Hucha: ${selectedGoal.value.name}`,
                amount: amount, 
                type: 'income', 
                category: 'savings_withdrawal',
                accountId: accId,
                date: new Date().toISOString(),
                createdAt: new Date()
            });
            
            triggerNotification('Retirado', 'Dinero devuelto a tu cuenta');
        }

        showGoalTransactionModal.value = false;
        goalTxAmount.value = ''; 

    } catch (e) {
        console.error(e);
        triggerNotification('Error', 'Falló la operación', 'error');
    }
};

// ========================================================
// 📈 MOTOR DE INVERSIÓN (SIMULACIÓN DE MERCADO)
// ========================================================

// 1. Configuración y Estado del Mercado
const marketStatus = ref({ isOpen: true, session: 'MERCADO ABIERTO' });
const activeAsset = ref(null);
const marketTrends = ['bullish', 'bearish', 'neutral', 'volatile'];
const currentTrend = ref('neutral');
const showTradeModal = ref(false);
const tradeType = ref('buy'); 
const tradeAmount = ref(''); 
const selectedAccountForInvest = ref('');
// --- NUEVO: Variable para saber qué activo estamos operando ---
const selectedAsset = ref(null); 

// --- NUEVO: Función para abrir el modal desde los botones ---
const openTradeModal = (asset, type) => {
    selectedAsset.value = asset;
    tradeType.value = type;
    tradeAmount.value = '';
    // Selecciona la primera cuenta bancaria por defecto
    const bankAcc = accounts.value.find(a => a.type === 'Banco');
    if (bankAcc) selectedAccountForInvest.value = bankAcc.id;
    
    showTradeModal.value = true;
};

// 2. Activos Ficticios (Datos Base)
// Volatilidad: Cuánto varía el precio. Tendencia: Dirección general.
const assets = ref([
    { id: 'TECH', symbol: 'TGRO', name: 'TechGrow Inc.', price: 145.20, type: 'Stock', volatility: 0.02, trend: 0.05, history: [], change: 0 },
    { id: 'ENER', symbol: 'GLEN', name: 'Global Energy', price: 82.50, type: 'Stock', volatility: 0.015, trend: 0.01, history: [], change: 0 },
    { id: 'CRYP', symbol: 'BITX', name: 'BitCoin X', price: 3450.00, type: 'Crypto', volatility: 0.05, trend: -0.02, history: [], change: 0 },
    { id: 'GOLD', symbol: 'SGLD', name: 'Safe Gold ETF', price: 54.10, type: 'ETF', volatility: 0.005, trend: 0.001, history: [], change: 0 },
    { id: 'AUTO', symbol: 'EVMOT', name: 'EV Motors', price: 210.45, type: 'Stock', volatility: 0.03, trend: 0.08, history: [], change: 0 },
]);

// 3. Portafolio del Usuario (Lo cargaremos de Firebase)
const portfolio = ref([]); 

// 4. Inicializar Historial (Gráficos)
const initMarket = () => {
    // Generamos 30 puntos de datos históricos falsos para empezar
    assets.value.forEach(asset => {
        let currentPrice = asset.price;
        for (let i = 0; i < 30; i++) {
            asset.history.push(currentPrice);
            // Variación aleatoria hacia atrás
            const change = currentPrice * (Math.random() * asset.volatility - (asset.volatility / 2));
            currentPrice -= change;
        }
        asset.history.reverse(); // Ordenar cronológicamente
    });
    
    // Iniciar el latido del mercado (Cada 3 segundos actualiza precios)
    setInterval(updateMarketPrices, 3000);
    // Eventos aleatorios (Noticias) cada 30 segundos
    setInterval(triggerMarketEvent, 30000);
};

// 5. Actualizar Precios (Simulación)
const updateMarketPrices = () => {
    if (marketStatus.value === 'closed') return;

    assets.value.forEach(asset => {
        // Algoritmo de paseo aleatorio con sesgo de tendencia
        const randomShock = (Math.random() - 0.5) * 2; // -1 a 1
        const volatilityFactor = randomShock * asset.volatility;
        const trendFactor = asset.trend / 100; // Suavizar tendencia
        
        const percentChange = volatilityFactor + trendFactor;
        const newPrice = asset.price * (1 + percentChange);
        
        // Guardar precio anterior para calcular cambio visual
        const oldPrice = asset.price;
        asset.price = Math.max(0.01, newPrice); // Nunca negativo
        asset.change = ((asset.price - oldPrice) / oldPrice) * 100;
        
        // Actualizar gráfico
        asset.history.push(asset.price);
        if (asset.history.length > 40) asset.history.shift(); // Mantener ventana fija
    });
};

// 6. Eventos de Mercado (Noticias)
const triggerMarketEvent = () => {
    const events = [
        { title: "BREAKING: Tech sector rally", effect: "TGRO", impact: 0.05 },
        { title: "Crisis: Energy prices fall", effect: "GLEN", impact: -0.04 },
        { title: "FED: Rates unchanged", effect: "ALL", impact: 0.01 },
        { title: "Crypto: Regulatory fears", effect: "BITX", impact: -0.08 }
    ];
    
    // 20% de probabilidad de evento
    if (Math.random() > 0.8) {
        const evt = events[Math.floor(Math.random() * events.length)];
        triggerNotification('Mercado', evt.title, evt.impact > 0 ? 'success' : 'error');
        
        // Aplicar impacto
        assets.value.forEach(a => {
            if (evt.effect === 'ALL' || evt.effect === a.symbol) {
                a.price = a.price * (1 + evt.impact);
            }
        });
    }
};

// 7. Generador de Gráfico SVG (Path)
const getSparklinePoints = (history, width = 100, height = 40) => {
    if (!history.length) return "";
    const min = Math.min(...history);
    const max = Math.max(...history);
    const range = max - min || 1;
    
    return history.map((price, index) => {
        const x = (index / (history.length - 1)) * width;
        const y = height - ((price - min) / range) * height;
        return `${x},${y}`;
    }).join(" ");
};

// 8. Operar (Comprar/Vender)
const executeTrade = async () => {
    if (!tradeAmount.value || tradeAmount.value <= 0) return;
    if (!selectedAccountForInvest.value && tradeType.value === 'buy') {
        triggerNotification('Error', 'Selecciona una cuenta de origen', 'error'); return;
    }

    const price = selectedAsset.value.price;
    const totalCost = price * parseFloat(tradeAmount.value);
    const commission = 2.50; // Comisión fija simulada
    const totalOperation = totalCost + commission;

    const userUid = auth.currentUser.uid;
    const accountId = selectedAccountForInvest.value;

    try {
        if (tradeType.value === 'buy') {
            // Verificar saldo
            const acc = accounts.value.find(a => a.id === accountId);
            if (acc.balance < totalOperation) {
                triggerNotification('Error', 'Saldo insuficiente', 'error'); return;
            }

            // 1. Restar dinero (Costo + Comisión)
            await updateDoc(doc(db, "users", userUid, "accounts", accountId), { balance: increment(-totalOperation) });

            // 2. Añadir al Portafolio (Firestore subcolección 'investments')
            // Comprobamos si ya tiene este activo
            const existingInv = portfolio.value.find(p => p.symbol === selectedAsset.value.symbol);
            
            if (existingInv) {
                // Promediar precio
                const newQuantity = existingInv.quantity + parseFloat(tradeAmount.value);
                const newAvg = ((existingInv.avgPrice * existingInv.quantity) + totalCost) / newQuantity;
                
                await updateDoc(doc(db, "users", userUid, "investments", existingInv.id), {
                    quantity: newQuantity,
                    avgPrice: newAvg
                });
            } else {
                // Nuevo activo
                await addDoc(collection(db, "users", userUid, "investments"), {
                    symbol: selectedAsset.value.symbol,
                    name: selectedAsset.value.name,
                    quantity: parseFloat(tradeAmount.value),
                    avgPrice: price,
                    currentPrice: price // Snapshot inicial
                });
            }

            triggerNotification('Orden Ejecutada', `Compraste ${tradeAmount.value} acciones de ${selectedAsset.value.symbol}`);

        } else {
            // VENTA
            const existingInv = portfolio.value.find(p => p.symbol === selectedAsset.value.symbol);
            if (!existingInv || existingInv.quantity < parseFloat(tradeAmount.value)) {
                triggerNotification('Error', 'No tienes suficientes acciones', 'error'); return;
            }

            const earnings = (price * parseFloat(tradeAmount.value)) - commission;

            // 1. Ingresar dinero (Ganancia - Comisión)
            // (Usamos la primera cuenta disponible si no hay seleccionada para depósito, o pedimos una)
            // Para simplificar, devolvemos a la cuenta principal (id de la primera en la lista)
            const targetAccId = accounts.value[0].id; 
            await updateDoc(doc(db, "users", userUid, "accounts", targetAccId), { balance: increment(earnings) });

            // 2. Actualizar Portafolio
            if (existingInv.quantity - parseFloat(tradeAmount.value) <= 0.001) {
                // Borrar si vende todo
                await deleteDoc(doc(db, "users", userUid, "investments", existingInv.id));
            } else {
                await updateDoc(doc(db, "users", userUid, "investments", existingInv.id), {
                    quantity: increment(-parseFloat(tradeAmount.value))
                });
            }
            
            triggerNotification('Orden Ejecutada', `Vendiste ${tradeAmount.value} acciones`);
        }

        showTradeModal.value = false;
        tradeAmount.value = '';

    } catch (e) {
        console.error(e);
        triggerNotification('Error', 'Fallo en la operación', 'error');
    }
};



// Computed: Valor Total Portafolio
// Computed: Valor Total Portafolio (Precio actual de mercado)
const portfolioValue = computed(() => {
    if (portfolio.value.length === 0) return 0;
    
    return portfolio.value.reduce((sum, inv) => {
        // Buscamos el activo en la lista de precios en tiempo real
        const marketAsset = investmentAssets.value.find(a => a.symbol === inv.symbol);
        
        // Si encontramos el activo, usamos su precio actual. Si no, usamos el precio de compra.
        const currentPrice = marketAsset ? marketAsset.price : inv.avgPrice;
        
        return sum + (currentPrice * inv.quantity);
    }, 0);
});

// Computed: P&L Total (Ganancia/Pérdida)
const portfolioPnL = computed(() => {
    let cost = 0;
    let value = 0;
    portfolio.value.forEach(inv => {
        const marketAsset = assets.value.find(a => a.symbol === inv.symbol);
        const price = marketAsset ? marketAsset.price : inv.avgPrice;
        cost += inv.avgPrice * inv.quantity;
        value += price * inv.quantity;
    });
    return value - cost;
});

// CALENDARIO
const daysOfWeek = computed(() => ['L', 'M', 'X', 'J', 'V', 'S', 'D']);

const startDayOfWeek = computed(() => {
    const d = new Date(currentCalendarDate.value.getFullYear(), currentCalendarDate.value.getMonth(), 1);
    let day = d.getDay(); 
    return day === 0 ? 6 : day - 1; 
});

const daysInMonth = computed(() => {
    return new Date(currentCalendarDate.value.getFullYear(), currentCalendarDate.value.getMonth() + 1, 0).getDate();
});

const calendarMonthName = computed(() => {
    return currentCalendarDate.value.toLocaleString(currentLanguage.value === 'es' ? 'es-ES' : currentLanguage.value === 'en' ? 'en-US' : 'pt-BR', { month: 'long' });
});

const calendarYear = computed(() => currentCalendarDate.value.getFullYear());

const dayReminders = computed(() => {
    if (!selectedDateForReminder.value) return [];
    return reminders.value.filter(r => 
        r.day === selectedDateForReminder.value && 
        r.month === currentCalendarDate.value.getMonth() &&
        r.year === currentCalendarDate.value.getFullYear()
    ).sort((a, b) => a.time.localeCompare(b.time));
});

// ================= FUNCIONES AUXILIARES =================
const t = (key) => {
    const keys = key.split('.');
    let val = texts[currentLanguage.value] || texts['es'];
    keys.forEach(k => { val = val ? val[k] : key });
    return val || key;
};

const formatCurrency = (val) => {
    // Si es Inglés -> USD, si es ES/PT -> EUR
    const currency = currentLanguage.value === 'en' ? 'USD' : 'EUR';
    const locale = currentLanguage.value === 'en' ? 'en-US' : 'es-ES';
    
    return new Intl.NumberFormat(locale, { 
        style: 'currency', 
        currency: currency 
    }).format(val || 0);
};
const getInitials = (name) => name ? name.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase() : '??';
const formatDate = (dateInput) => {
    if (!dateInput) return '';
    const d = dateInput.toDate ? dateInput.toDate() : new Date(dateInput);
    return d.toLocaleDateString();
};
const getAccountName = (id) => accounts.value.find(a => a.id === id)?.name || 'Cuenta Externa';
const getAccountsByType = (type) => accounts.value.filter(acc => acc.type === type);

// Función para disparar notificaciones
const triggerNotification = (title, body, type = 'success') => {
    notificationTitle.value = title;
    notificationBody.value = body;
    notificationType.value = type;
    showNotification.value = true;
    setTimeout(() => showNotification.value = false, 4000);
};

// --- VARIABLES NUEVAS PARA MENÚS Y BORRADO ---
const openGoalMenuId = ref(null); // Guarda el ID de la hucha que tiene el menú abierto
const showDeleteGoalConfirm = ref(false); // Controla el modal de confirmación
const goalToDelete = ref(null); // Guarda la hucha que vamos a borrar

// 1. ACTUALIZA ESTA FUNCIÓN EXISTENTE (para cerrar menús al hacer click fuera)
const closeDropdowns = () => { 
    if (showProfileMenu.value) showProfileMenu.value = false;
    if (openGoalMenuId.value) openGoalMenuId.value = null; // <--- AÑADE ESTO
}

// 2. LÓGICA DE MENÚ DE 3 PUNTITOS
const toggleGoalMenu = (id) => {
    if (openGoalMenuId.value === id) {
        openGoalMenuId.value = null;
    } else {
        openGoalMenuId.value = id;
    }
};

// 3. LÓGICA DE BORRADO (PASO 1: ABRIR MODAL)
const confirmDeleteGoal = (goal) => {
    goalToDelete.value = goal;
    showDeleteGoalConfirm.value = true; // Abre el modal bonito
    openGoalMenuId.value = null; // Cierra el menú
};

// 4. LÓGICA DE BORRADO (PASO 2: EJECUTAR BORRADO EN FIREBASE)
const executeDeleteGoal = async () => {
    if (!goalToDelete.value) return;

    try {
        await deleteDoc(doc(db, "users", auth.currentUser.uid, "savingsGoals", goalToDelete.value.id));
        triggerNotification('Eliminado', 'La hucha ha sido eliminada');
    } catch (e) {
        console.error(e);
        triggerNotification('Error', 'No se pudo eliminar', 'error');
    } finally {
        showDeleteGoalConfirm.value = false;
        goalToDelete.value = null;
    }
};

const goToSettings = () => { currentTab.value = 'profile'; showProfileMenu.value = false; }

const changeMonth = (delta) => {
    const newDate = new Date(currentCalendarDate.value);
    newDate.setMonth(newDate.getMonth() + delta);
    currentCalendarDate.value = newDate;
};

const isToday = (day) => {
    const today = new Date();
    return day === today.getDate() && 
           currentCalendarDate.value.getMonth() === today.getMonth() && 
           currentCalendarDate.value.getFullYear() === today.getFullYear();
};

const hasReminder = (day) => {
    return reminders.value.some(r => 
        r.day === day && 
        r.month === currentCalendarDate.value.getMonth() && 
        r.year === currentCalendarDate.value.getFullYear()
    );
};

const changeLanguage = (lang) => {
    currentLanguage.value = lang;
};

// ================= LOGICA FIREBASE =================
// ================= LIFE CYCLE (INICIO) =================
onMounted(async () => {
    // 1. CONFIGURACIÓN DEL TEMA
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        isDarkMode.value = true;
        document.documentElement.classList.add('dark');
    }

    // 2. 🔥 INICIAR MOTOR DE INVERSIÓN (ESTO FALTABA) 🔥
    // Esto genera los datos iniciales y pone en marcha el reloj del mercado
    if (typeof generateInitialData === 'function') {
        generateInitialData(); 
        console.log("Mercado inicializado");
    }
    
    // Configurar el intervalo para que se mueva cada segundo
    marketInterval.value = setInterval(() => {
        if (typeof marketTick === 'function') marketTick();
    }, 1000);


    // 3. AUTENTICACIÓN Y DATOS DE FIREBASE
    auth.onAuthStateChanged(async (user) => {
        if (user) {
            try {
                // A. Datos del Usuario
                const docSnap = await getDoc(doc(db, "users", user.uid));
                if (docSnap.exists()) {
                    userData.value = docSnap.data();
                    fetchFamilyMembers(); // Cargar hijos y sus saldos
                    
                    triggerNotification(
                        t('welcomeBack'), 
                        `Hola, ${userData.value.name ? userData.value.name.split(' ')[0] : 'Usuario'}`, 
                        'success'
                    );
                }

                // B. CARGAR CUENTAS (CON AUTO-REPARACIÓN DE IBAN + SALDO PÚBLICO)
                onSnapshot(collection(db, "users", user.uid, "accounts"), async (snap) => { 
                    accounts.value = snap.docs.map(d => ({ id: d.id, ...d.data() })); 

                    // Reparación de IBAN
                    accounts.value.forEach(async (acc) => {
                        if (acc.type === 'Banco' && !acc.iban) {
                            const newIban = 'ES' + Math.floor(Math.random() * 89 + 10) + ' ' + Math.floor(Math.random() * 8999 + 1000) + ' ' + Math.floor(Math.random() * 8999 + 1000) + ' ' + Math.floor(Math.random() * 89 + 10) + ' ' + Math.floor(Math.random() * 8999999999 + 1000000000);
                            await updateDoc(doc(db, "users", user.uid, "accounts", acc.id), { iban: newIban });
                        }
                    });

                    // Calcular saldo total para el perfil público (Para que el tutor lo vea)
                    const totalBalance = accounts.value.reduce((sum, acc) => sum + (parseFloat(acc.balance) || 0), 0);
                    if (user.uid) {
                        try {
                            await updateDoc(doc(db, "users", user.uid), { balance: totalBalance });
                        } catch (err) { /* Silencio si no hay permisos */ }
                    }
                });
                
                // C. Resto de datos
                onSnapshot(collection(db, "users", user.uid, "transactions"), (snap) => { 
                    const list = snap.docs.map(d => ({ id: d.id, ...d.data() })); 
                    transactions.value = list.sort((a, b) => new Date(b.date) - new Date(a.date)); 
                });
                
                onSnapshot(collection(db, "users", user.uid, "investments"), (snap) => { 
                    portfolio.value = snap.docs.map(d => ({ 
                        id: d.id, 
                        ...d.data(),
                        quantity: parseFloat(d.data().quantity) || 0,
                        avgPrice: parseFloat(d.data().avgPrice) || 0
                    })); 
                });

                onSnapshot(collection(db, "users", user.uid, "savingsGoals"), (snap) => { 
                    savingsGoals.value = snap.docs.map(d => ({ 
                        id: d.id, ...d.data(), 
                        current: parseFloat(d.data().current) || 0 
                    })); 
                });
                
                onSnapshot(collection(db, "users", user.uid, "reminders"), (snap) => { 
                    reminders.value = snap.docs.map(d => ({ id: d.id, ...d.data() })); 
                });
                
                onSnapshot(collection(db, "users", user.uid, "contacts"), (snap) => { 
                    favoriteContacts.value = snap.docs.map(d => ({ id: d.id, ...d.data() })); 
                });

            } catch (e) {
                console.error("Error cargando datos:", e);
                triggerNotification('Error', 'No se pudieron cargar los datos', 'error');
            } finally {
                loading.value = false;
            }
        } else {
            router.push('/');
        }
    });
});

// ================= ACCIONES =================

// ACCIONES RÁPIDAS DASHBOARD
const openActionModal = (type) => {
    showActionModal.value = type;
    transferData.value = { fromAccount: '', recipient: '', amount: '' };
    exchangeAmount.value = '';
    exchangeResult.value = '0.00';
    actionAmount.value = '';
    actionConcept.value = '';
};

const handlePayment = async () => {
    if (!actionAmount.value) return;
    triggerNotification('Operación simulada', 'Pago realizado correctamente');
    showActionModal.value = null;
};

const calculateExchange = () => {
    if (!exchangeAmount.value) { exchangeResult.value = '0.00'; return; }
    const amount = parseFloat(exchangeAmount.value);
    // Tasas simples hardcodeadas para ejemplo
    let rate = 1;
    if (exchangeFrom.value === 'EUR' && exchangeTo.value === 'USD') rate = 1.10;
    else if (exchangeFrom.value === 'USD' && exchangeTo.value === 'EUR') rate = 0.92;
    else if (exchangeFrom.value === 'EUR' && exchangeTo.value === 'GBP') rate = 0.85;
    
    exchangeResult.value = (amount * rate).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

// MODALES
const openReminderModal = (day) => {
    selectedDateForReminder.value = day;
    newReminder.value = { title: '', time: '' };
    showReminderModal.value = true;
};

// 1. Crear / Editar Cuenta
const openCreateAccountModal = () => {
    isEditing.value = false;
    newAccount.value = { name: '', type: 'Banco', balance: '' };
    showAddAccountModal.value = true;
};

const openEditModal = (acc) => {
    isEditing.value = true;
    editingAccountId.value = acc.id;
    newAccount.value = { ...acc }; // Copia datos
    showGlobalMenu.value = false;
    showAddAccountModal.value = true;
};

const openGlobalMenu = (acc) => {
    selectedAccountForMenu.value = acc;
    showGlobalMenu.value = true;
};

// 1. Crear / Editar Cuenta (CON GENERACIÓN DE IBAN)
const createAccount = async () => {
    if (!newAccount.value.name || !newAccount.value.balance) return;
    
    // Lógica para permitir comas en decimales
    let balanceString = newAccount.value.balance.toString().replace(',', '.');
    const balanceFinal = parseFloat(balanceString);

    if (isNaN(balanceFinal)) {
        triggerNotification('Error', 'El importe no es válido', 'error');
        return;
    }

    try {
        if (isEditing.value) {
            // EDITAR
            await updateDoc(doc(db, "users", auth.currentUser.uid, "accounts", editingAccountId.value), {
                name: newAccount.value.name,
                type: newAccount.value.type,
                balance: balanceFinal
            });
            triggerNotification('Actualizado', t('changesSaved'));
        } else {
            // CREAR (GENERANDO IBAN ALEATORIO)
            const randomIban = 'ES' + Math.floor(Math.random() * 89 + 10) + ' ' + Math.floor(Math.random() * 8999 + 1000) + ' ' + Math.floor(Math.random() * 8999 + 1000) + ' ' + Math.floor(Math.random() * 89 + 10) + ' ' + Math.floor(Math.random() * 8999999999 + 1000000000);

            await addDoc(collection(db, "users", auth.currentUser.uid, "accounts"), {
                name: newAccount.value.name,
                type: newAccount.value.type,
                balance: balanceFinal,
                iban: randomIban, // <--- Aquí guardamos el IBAN único
                createdAt: new Date()
            });
            triggerNotification('Creado', t('accCreated'));
        }
        showAddAccountModal.value = false;
        newAccount.value = { name: '', type: 'Banco', balance: '' };
    } catch (e) {
        console.error(e);
        triggerNotification('Error', 'No se pudo guardar la cuenta', 'error');
    }
};

const confirmDelete = async (acc) => {
    if (!acc) return;
    try {
        await deleteDoc(doc(db, "users", auth.currentUser.uid, "accounts", acc.id));
        triggerNotification('Eliminado', t('accountDeleted'));
    } catch (e) {
        triggerNotification('Error', t('cannotDelete'), 'error');
    }
    showGlobalMenu.value = false;
};

// --- GESTIÓN DE HUCHAS (CREAR, EDITAR, BORRAR) ---

// Abrir modal para CREAR
const openCreateGoalModal = () => {
    isEditingGoal.value = false;
    editingGoalId.value = null;
    newGoal.value = { name: '', target: '', icon: 'general' };
    showCreateGoalModal.value = true;
};

// Abrir modal para EDITAR
const openEditGoalModal = (goal) => {
    isEditingGoal.value = true;
    editingGoalId.value = goal.id;
    // Cargamos los datos existentes
    newGoal.value = { 
        name: goal.name, 
        target: goal.target.toString().replace('.', ','), // Formato visual
        icon: goal.icon 
    };
    showCreateGoalModal.value = true;
};

// Guardar (Sirve para Crear y Editar)
const saveGoal = async () => {
    if (!newGoal.value.name || !newGoal.value.target) {
        triggerNotification('Faltan datos', 'Pon un nombre y objetivo.', 'error'); return;
    }

    let targetString = newGoal.value.target.toString().replace(',', '.');
    const targetVal = parseFloat(targetString);

    if (isNaN(targetVal) || targetVal <= 0) {
        triggerNotification('Error', 'Objetivo inválido', 'error'); return;
    }

    try {
        if (isEditingGoal.value) {
            // EDITAR
            await updateDoc(doc(db, "users", auth.currentUser.uid, "savingsGoals", editingGoalId.value), {
                name: newGoal.value.name,
                target: targetVal,
                icon: newGoal.value.icon
            });
            triggerNotification('Actualizado', 'Meta modificada correctamente');
        } else {
            // CREAR
            await addDoc(collection(db, "users", auth.currentUser.uid, "savingsGoals"), {
                name: newGoal.value.name,
                target: targetVal,
                current: 0,
                icon: newGoal.value.icon || 'general',
                createdAt: new Date().toISOString()
            });
            triggerNotification('Éxito', 'Hucha creada correctamente');
        }

        showCreateGoalModal.value = false;
        newGoal.value = { name: '', target: '', icon: 'general' };

    } catch (e) {
        console.error(e);
        triggerNotification('Error', 'No se pudo guardar', 'error');
    }
};

// Borrar Hucha
const deleteGoal = async (id) => {
    if(!confirm("¿Seguro que quieres eliminar esta hucha? Se perderá el historial asociado.")) return;
    
    try {
        await deleteDoc(doc(db, "users", auth.currentUser.uid, "savingsGoals", id));
        triggerNotification('Eliminado', 'Hucha eliminada');
    } catch (e) {
        console.error(e);
        triggerNotification('Error', 'No se pudo eliminar', 'error');
    }
};

// 3. Gestionar Hucha
const openGoalModal = (goal, type) => {
    selectedGoal.value = goal;
    goalTxType.value = type;
    goalTxAmount.value = '';
    selectedAccountForGoal.value = accounts.value[0]?.id || ''; 
    showGoalTransactionModal.value = true;
};


// === VARIABLES PARA MOVIMIENTOS ===
const searchQuery = ref('');
const filterType = ref('all'); // 'all', 'income', 'expense'
const filterDateStart = ref('');

// === COMPUTED: FILTRADO DE MOVIMIENTOS ===
const filteredTransactions = computed(() => {
    let filtered = transactions.value;

    // 1. Filtro Texto
    if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase();
        filtered = filtered.filter(t => t.title.toLowerCase().includes(query));
    }

    // 2. Filtro Tipo (Ingreso/Gasto)
    if (filterType.value !== 'all') {
        filtered = filtered.filter(t => t.type === filterType.value);
    }

    // 3. Filtro Fecha
    if (filterDateStart.value) {
        filtered = filtered.filter(t => t.date === filterDateStart.value);
    }

    // Ordenar por fecha (más reciente primero)
    return filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
});

// ==========================================
// 🟢 LÓGICA DE MOVIMIENTOS (FIX)
// ==========================================

// 1. Variable Reactiva del Formulario
const showTransactionModal = ref(false);
const transactionForm = ref({ 
    id: null,
    type: 'expense', 
    amount: '', 
    title: '', 
    category: 'general', 
    accountId: '', 
    date: new Date().toISOString().split('T')[0] 
});

// 2. Función para ABRIR el modal (Resetear o Cargar datos)
const openTransactionModal = (tx = null) => {
    console.log("Abriendo modal de transacción..."); // Debug para ver si entra
    if (tx) { 
        // MODO EDICIÓN
        transactionForm.value = { 
            ...tx, 
            amount: tx.amount.toString().replace('.', ','), 
            date: typeof tx.date === 'string' ? tx.date : new Date(tx.date.seconds * 1000).toISOString().split('T')[0] 
        }; 
    } else { 
        // MODO CREAR (NUEVO)
        // Intentamos seleccionar una cuenta por defecto que no sea Hucha
        const defaultAcc = accounts.value.find(a => !a.isDisabled && a.type !== 'Hucha' && a.type !== 'savings');
        
        transactionForm.value = { 
            id: null,
            type: 'expense', 
            amount: '', 
            title: '', 
            category: 'general', 
            accountId: defaultAcc ? defaultAcc.id : '', // Si no hay cuenta, queda vacío
            date: new Date().toISOString().split('T')[0] 
        }; 
    }
    showTransactionModal.value = true;
};

// 3. Función para GUARDAR en Firebase
const saveTransaction = async () => {
    // Validación
    if (!transactionForm.value.amount || !transactionForm.value.accountId || !transactionForm.value.title) {
        triggerNotification('Error', 'Rellena importe, concepto y cuenta', 'error');
        return;
    }

    // Conversión de decimales (23,45 -> 23.45)
    let amountString = transactionForm.value.amount.toString().replace(',', '.');
    const amountVal = parseFloat(amountString);

    if (isNaN(amountVal) || amountVal <= 0) {
        triggerNotification('Error', 'Importe no válido', 'error');
        return;
    }

    // Determinar si suma o resta
    const isIncome = transactionForm.value.type === 'income';
    const incrementAmount = isIncome ? amountVal : -amountVal;

    try {
        // A. Guardar movimiento
        await addDoc(collection(db, "users", auth.currentUser.uid, "transactions"), {
            type: transactionForm.value.type,
            amount: amountVal,
            title: transactionForm.value.title,
            category: transactionForm.value.category || 'general',
            accountId: transactionForm.value.accountId,
            date: transactionForm.value.date,
            createdAt: new Date()
        });

        // B. Actualizar saldo de la cuenta
        await updateDoc(doc(db, "users", auth.currentUser.uid, "accounts", transactionForm.value.accountId), {
            balance: increment(incrementAmount)
        });

        showTransactionModal.value = false;
        triggerNotification('Éxito', 'Movimiento guardado correctamente');

    } catch (e) {
        console.error(e);
        triggerNotification('Error', 'No se pudo guardar', 'error');
    }
};

// ==========================================
// 4. LÓGICA DE TRANSFERENCIAS Y FAVORITOS
// ==========================================

// Variables de estado
const transferTab = ref('new'); // 'new', 'contacts', 'own'
const saveContact = ref(false);
const favoriteContacts = ref([]);

// Formularios
const transferData = ref({ 
    fromAccount: '', 
    recipient: '', 
    iban: '', 
    amount: '' 
});
const ownTransferData = ref({ from: '', to: '', amount: '' });

// Cargar contactos desde Firebase
const fetchContacts = async () => {
    if (!auth.currentUser) return;
    try {
        const q = query(collection(db, "users", auth.currentUser.uid, "contacts"), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        favoriteContacts.value = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (e) {
        console.error("Error cargando contactos:", e);
    }
};



// Función Principal de Transferencia (CORREGIDA Y REAL)
// Función Principal de Transferencia (CORREGIDA Y REAL)
// Función Principal de Transferencia
const executeTransfer = async () => {
    let amountVal = 0;
    let fromId = '';
    let toId = ''; 
    let title = '';

    // Validar importe
    let rawAmount = transferTab.value === 'own' ? ownTransferData.value.amount : transferData.value.amount;
    amountVal = parseFloat(rawAmount.toString().replace(',', '.'));
    
    if (isNaN(amountVal) || amountVal <= 0) {
        triggerNotification('Error', 'Importe incorrecto', 'error'); return;
    }

    // A. TRASPASO INTERNO
    if (transferTab.value === 'own') {
        if (!ownTransferData.value.from || !ownTransferData.value.to) {
            triggerNotification('Error', 'Selecciona las cuentas', 'error'); return;
        }
        fromId = ownTransferData.value.from;
        toId = ownTransferData.value.to;
        const toAccountName = accounts.value.find(a => a.id === toId)?.name;
        title = `Traspaso a ${toAccountName}`;
        
        try {
            const uid = auth.currentUser.uid;
            await updateDoc(doc(db, "users", uid, "accounts", fromId), { balance: increment(-amountVal) });
            await updateDoc(doc(db, "users", uid, "accounts", toId), { balance: increment(amountVal) });
            
            await addDoc(collection(db, "users", uid, "transactions"), {
                title: title, amount: amountVal, type: 'expense', category: 'transfers', accountId: fromId, date: new Date().toISOString(), createdAt: new Date()
            });
             
            triggerNotification('Éxito', 'Traspaso realizado');
            ownTransferData.value = { from: '', to: '', amount: '' };
            return; 
        } catch(e) { console.error(e); triggerNotification('Error', 'Fallo interno', 'error'); return; }
    }

    // B. TRANSFERENCIA A OTRO (POR IBAN)
    if (!transferData.value.fromAccount || !transferData.value.iban) {
        triggerNotification('Error', 'Faltan datos', 'error'); return;
    }

    fromId = transferData.value.fromAccount;
    // Quitamos espacios en blanco del IBAN escrito
    const targetIban = transferData.value.iban.trim(); 
    title = `Transf. a ${targetIban}`;

    // 1. Comprobar saldo
    const fromAcc = accounts.value.find(a => a.id === fromId);
    if (!fromAcc || fromAcc.balance < amountVal) {
        triggerNotification('Error', 'Saldo insuficiente', 'error'); return;
    }

    try {
        const uid = auth.currentUser.uid;

        console.log("Buscando IBAN:", targetIban); // DEBUG

        // 2. BUSCAR DESTINATARIO EN TODA LA APP
        // IMPORTANTE: Esto requiere que tengas un índice en Firebase o reglas permisivas
        const q = query(collectionGroup(db, 'accounts'), where('iban', '==', targetIban));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            console.log("No se encontró ninguna cuenta con ese IBAN");
            triggerNotification('Error', 'El IBAN no existe en el sistema', 'error');
            return;
        }

        // 3. Obtener datos del destinatario
        const recipientDoc = querySnapshot.docs[0]; 
        const recipientAccRef = recipientDoc.ref;
        // Sacar el ID del usuario dueño de la cuenta (Navegamos hacia arriba: accounts -> UID -> users)
        const recipientUid = recipientDoc.ref.parent.parent.id; 

        console.log("Destinatario encontrado:", recipientUid); // DEBUG

        // 4. EJECUTAR TRANSFERENCIA
        
        // A. Restar al emisor
        await updateDoc(doc(db, "users", uid, "accounts", fromId), { balance: increment(-amountVal) });
        // Log Emisor
        await addDoc(collection(db, "users", uid, "transactions"), {
            title: title, amount: amountVal, type: 'expense', category: 'transfers', accountId: fromId, date: new Date().toISOString(), createdAt: new Date()
        });

        // B. Sumar al receptor
        await updateDoc(recipientAccRef, { balance: increment(amountVal) });
        
        // C. Log Receptor (Para que le salga en su historial)
        await addDoc(collection(db, "users", recipientUid, "transactions"), {
            title: `Recibido de ${userData.value.name || 'Desconocido'}`,
            amount: amountVal, type: 'income', category: 'transfers', accountId: recipientDoc.id, date: new Date().toISOString(), createdAt: new Date()
        });

        // Guardar contacto
        if (saveContact.value) {
            await addDoc(collection(db, "users", uid, "contacts"), {
                name: transferData.value.recipient || targetIban, iban: targetIban, initials: getInitials(transferData.value.recipient || "??"), color: 'bg-indigo-500', createdAt: serverTimestamp()
            });
            // Recargar contactos
            fetchContacts();
        }

        triggerNotification('Enviado', 'Transferencia correcta');
        showActionModal.value = null;
        transferData.value = { fromAccount: '', recipient: '', iban: '', amount: '' };

    } catch (e) {
        console.error("Error DETALLADO transferencia:", e);
        // Si sale un error de "Missing permissions" o "Index needed", aparecerá en la consola
        triggerNotification('Error', 'Fallo técnico en la transferencia', 'error');
    }
};

// Cargar datos de un favorito al formulario
const loadContact = (contact) => {
    transferTab.value = 'new';
    transferData.value.recipient = contact.name;
    transferData.value.iban = contact.iban;
};

// 5. Recordatorios
const addReminder = async () => {
    if (!newReminder.value.title || !newReminder.value.time) return;
    try {
        await addDoc(collection(db, "users", auth.currentUser.uid, "reminders"), {
            title: newReminder.value.title,
            time: newReminder.value.time,
            day: selectedDateForReminder.value,
            month: currentCalendarDate.value.getMonth(),
            year: currentCalendarDate.value.getFullYear(),
            createdAt: new Date()
        });
        triggerNotification('Recordatorio', 'Añadido al calendario');
        newReminder.value = { title: '', time: '' };
    } catch (e) { console.error(e); }
};

const deleteReminder = async (id) => {
    try {
        await deleteDoc(doc(db, "users", auth.currentUser.uid, "reminders", id));
        triggerNotification('Borrado', 'Recordatorio eliminado');
    } catch(e) { console.error(e); }
};

// 6. Configuración / Perfil
const generateCode = () => {
    tempCode.value = Math.floor(100000 + Math.random() * 900000).toString();
};

const toggleTheme = () => {
    isDarkMode.value = !isDarkMode.value;
    if (isDarkMode.value) { document.documentElement.classList.add('dark'); localStorage.setItem('theme', 'dark'); } 
    else { document.documentElement.classList.remove('dark'); localStorage.setItem('theme', 'light'); }
};

const changePassword = async () => {
  if (pwdForm.value.new !== pwdForm.value.confirm) { triggerNotification('Error', 'Las contraseñas no coinciden', 'error'); return; }
  const user = auth.currentUser;
  const credential = EmailAuthProvider.credential(user.email, pwdForm.value.current);
  try { 
      await reauthenticateWithCredential(user, credential); 
      await updatePassword(user, pwdForm.value.new); 
      triggerNotification('Éxito', 'Contraseña actualizada'); 
      showPasswordModal.value = false; 
      pwdForm.value = { current: '', new: '', confirm: '' }; 
  } 
  catch (error) { 
      triggerNotification('Error', 'No se pudo cambiar la contraseña', 'error'); 
  }
};

// --- PEGAR ESTO JUSTO ANTES DE 'const logout' ---

const toggleFamilyMode = async () => {
    // 1. Cambiamos el valor visualmente al instante
    userData.value.isFamilyActive = !userData.value.isFamilyActive;
    
    // 2. Lo guardamos en la base de datos para que se acuerde
    try {
        await updateDoc(doc(db, "users", auth.currentUser.uid), {
            isFamilyActive: userData.value.isFamilyActive
        });
    } catch (e) {
        console.error("Error guardando preferencia familiar:", e);
    }
};

const logout = async () => {
    await signOut(auth);
    router.push('/');
};

onUnmounted(() => {
    if (marketInterval.value) {
        clearInterval(marketInterval.value);
    }
});

</script>

<style scoped>
.animate-fade-in { animation: fadeIn 0.5s ease-out forwards; }
.animate-fade-in-up { animation: fadeInUp 0.4s ease-out forwards; }
.slide-fade-enter-active, .slide-fade-leave-active { transition: all 0.4s ease; }
.slide-fade-enter-from, .slide-fade-leave-to { transform: translateX(-50%) translateY(-20px); opacity: 0; }
.perspective-1000 { perspective: 1000px; }

@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

/* Ocultar scrollbar */
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
/* Animación de línea dibujándose */
.path-animation {
  stroke-dasharray: 2000;
  stroke-dashoffset: 2000;
  animation: drawLine 2.5s ease-out forwards;
}

@keyframes drawLine {
  to {
    stroke-dashoffset: 0;
  }
}

.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 20px; }
</style>