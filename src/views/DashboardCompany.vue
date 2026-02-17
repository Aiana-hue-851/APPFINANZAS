<template>
  <div class="min-h-screen transition-colors duration-500 bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-800 dark:text-slate-100 font-sans flex overflow-hidden" @click="closeDropdowns">
    
    <div v-if="loading" class="fixed inset-0 z-[100] flex items-center justify-center bg-white dark:bg-[#0F172A]">
      <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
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
                    <span v-if="item.id === 'planning'"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg></span>
                    <span v-if="item.id === 'accounts'"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg></span>
                    <span v-if="item.id === 'movements'"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg></span>
                    <span class="text-sm font-bold relative z-10">{{ item.label }}</span>
                </button>
            </nav>
        </div>
        
        <button @click="showLogoutConfirm = true" class="flex items-center gap-4 px-5 py-4 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-2xl transition-all font-bold group">
            <svg class="w-6 h-6 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            Cerrar Sesión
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
                Panel Corporativo • <span class="text-indigo-600 dark:text-indigo-400">{{ userData.name || 'Gerencia' }}</span>
                </p>
            </div>
          </div>

          <div class="flex items-center gap-3 lg:gap-4">
            <div class="relative z-50"> 
                <button @click.stop="showProfileMenu = !showProfileMenu" class="flex items-center gap-3 pl-1 pr-1 py-1 rounded-full bg-white dark:bg-[#1E293B] shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-lg transition-all relative z-50">
                    <div class="text-right hidden md:block px-2">
                    <p class="text-xs font-bold text-slate-800 dark:text-white">{{ userData.name || 'Empresa' }}</p>
                    </div>
                    <div class="w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-indigo-500/30">
                    {{ getInitials(userData.name) }}
                    </div>
                </button>
                
                <div v-if="showProfileMenu" class="absolute right-0 mt-4 w-60 bg-white dark:bg-[#1E293B] rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-700 py-2 z-[9999] animate-fade-in-up origin-top-right">
                    <button @click="goToSettings" class="w-full text-left px-6 py-4 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-4 font-bold transition-colors">
                    <svg class="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                    Configuración
                    </button>
                    <div class="h-px bg-slate-100 dark:bg-slate-700 mx-4 my-1"></div>
                    <button @click="showLogoutConfirm = true; showProfileMenu = false" class="w-full text-left px-6 py-4 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 flex items-center gap-4 font-bold transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                    Cerrar Sesión
                    </button>
                </div>
            </div>
          </div>
        </header>

        <div class="flex-1 overflow-y-auto p-6 lg:p-12 pt-0 scroll-smooth relative" @click="closeMobileMenu">
          <div class="max-w-7xl mx-auto pb-32">
            
            <div v-if="currentTab === 'dashboard'" class="space-y-8 animate-fade-in">
                
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div class="lg:col-span-2 bg-[#0F172A] dark:bg-white rounded-[2.5rem] p-10 text-white dark:text-slate-900 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[280px]">
                        <div class="absolute top-0 right-0 opacity-10 transform translate-x-10 -translate-y-10">
                             <svg class="w-72 h-72" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
                        </div>
                        
                        <div class="relative z-10">
                            <div class="flex justify-between items-start">
                                <div>
                                    <p class="text-indigo-300 dark:text-indigo-600 text-xs font-black uppercase tracking-widest mb-2">Tesorería Total</p>
                                    <h2 class="text-6xl md:text-7xl font-mono font-medium tracking-tighter">{{ formatCurrency(totalBalance) }}</h2>
                                </div>
                                <div class="hidden sm:block">
                                    <div class="bg-white/10 dark:bg-slate-200/50 backdrop-blur-md p-3 rounded-2xl border border-white/10">
                                        <svg class="w-8 h-8 text-white dark:text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="mt-8 flex flex-wrap items-center gap-3">
                                <div class="flex items-center gap-2 bg-emerald-500/20 px-3 py-1.5 rounded-lg border border-emerald-500/30">
                                    <span class="text-emerald-400 dark:text-emerald-600 text-xs font-bold">▲ Estado Saludable</span>
                                </div>
                                <div class="flex items-center gap-2 opacity-60">
                                    <span class="text-xs font-bold uppercase tracking-wider">IBAN Empresa:</span>
                                    <span class="font-mono text-sm tracking-widest">ES21 •••• •••• 93</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="lg:col-span-1 flex flex-col gap-4">
                        <button class="flex-1 bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-6 shadow-sm border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 transition-all group flex items-center justify-between">
                            <div class="flex items-center gap-4">
                                <div class="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-slate-800 flex items-center justify-center text-indigo-600 dark:text-white group-hover:scale-110 transition-transform">
                                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                                </div>
                                <div class="text-left">
                                    <p class="font-bold text-slate-900 dark:text-white">Nuevo Ingreso</p>
                                    <p class="text-xs text-slate-500">Registrar factura o venta</p>
                                </div>
                            </div>
                            <svg class="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                        </button>

                        <button @click="currentTab = 'transfers'" class="flex-1 bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-6 shadow-sm border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 transition-all group flex items-center justify-between">
                            <div class="flex items-center gap-4">
                                <div class="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-slate-800 flex items-center justify-center text-indigo-600 dark:text-white group-hover:scale-110 transition-transform">
                                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
                                </div>
                                <div class="text-left">
                                    <p class="font-bold text-slate-900 dark:text-white">Transferir</p>
                                    <p class="text-xs text-slate-500">Pago a proveedores/nóminas</p>
                                </div>
                            </div>
                            <svg class="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                        </button>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between group hover:shadow-lg transition-all">
                        <div class="flex justify-between items-start">
                            <div>
                                <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Ingresos (Mes)</p>
                                <h3 class="text-3xl font-black text-slate-900 dark:text-white">{{ formatCurrency(monthlyIncome) }}</h3>
                            </div>
                            <div class="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 flex items-center justify-center">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 11l5-5m0 0l5 5m-5-5v12"></path></svg>
                            </div>
                        </div>
                        <div>
                            <div class="flex justify-between text-xs font-bold text-slate-400 mb-2">
                                <span>Progreso</span>
                                <span>65%</span>
                            </div>
                            <div class="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                                <div class="bg-emerald-500 h-full rounded-full transition-all duration-1000" style="width: 65%"></div>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between group hover:shadow-lg transition-all">
                        <div class="flex justify-between items-start">
                            <div>
                                <p class="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Gastos (Mes)</p>
                                <h3 class="text-3xl font-black text-slate-900 dark:text-white">{{ formatCurrency(monthlyExpense) }}</h3>
                            </div>
                            <div class="w-10 h-10 rounded-full bg-red-50 dark:bg-red-900/20 text-red-500 flex items-center justify-center">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 13l-5 5m0 0l-5-5m5 5V6"></path></svg>
                            </div>
                        </div>
                        <div>
                            <div class="flex justify-between text-xs font-bold text-slate-400 mb-2">
                                <span>Límite Estimado</span>
                                <span>42%</span>
                            </div>
                            <div class="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                                <div class="bg-red-500 h-full rounded-full transition-all duration-1000" style="width: 42%"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="bg-white dark:bg-[#1E293B] p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-xl font-bold text-slate-900 dark:text-white">Actividad Reciente</h3>
                        <button @click="currentTab = 'movements'" class="text-xs font-bold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 transition-colors">Ver todo</button>
                    </div>

                    <div v-if="transactions.length === 0" class="text-center py-10 text-slate-400">
                        <p class="text-sm font-medium">No hay movimientos recientes.</p>
                    </div>

                    <div v-else class="space-y-4">
                        <div v-for="tx in transactions.slice(0, 5)" :key="tx.id" class="flex items-center justify-between p-2 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors cursor-pointer">
                            <div class="flex items-center gap-4">
                                <div :class="['w-10 h-10 rounded-full flex items-center justify-center text-lg', tx.type === 'income' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-500']">
                                    <svg v-if="tx.type === 'income'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 11l5-5m0 0l5 5m-5-5v12"></path></svg>
                                    <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 13l-5 5m0 0l-5-5m5 5V6"></path></svg>
                                </div>
                                <div>
                                    <p class="text-sm font-bold text-slate-900 dark:text-white">{{ tx.title }}</p>
                                    <p class="text-[10px] text-slate-500 uppercase tracking-wide">{{ formatDate(tx.date) }} • {{ getAccountName(tx.accountId) }}</p>
                                </div>
                            </div>
                            <span :class="['font-mono font-bold text-sm', tx.type === 'income' ? 'text-emerald-500' : 'text-slate-900 dark:text-white']">
                                {{ tx.type === 'income' ? '+' : '-' }}{{ formatCurrency(tx.amount) }}
                            </span>
                        </div>
                    </div>
                </div>

            </div>

            <div v-if="currentTab === 'planning'" class="space-y-8 animate-fade-in pb-32">
                <div class="flex justify-between items-center mb-6 px-1">
                    <div>
                        <h3 class="text-3xl font-extrabold text-slate-900 dark:text-white">Planificación</h3>
                        <p class="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Impuestos y Presupuestos</p>
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div class="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-indigo-500/30 relative overflow-hidden">
                        <div class="absolute -top-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                        <div class="relative z-10">
                            <h3 class="text-xl font-bold mb-2">🏛️ Hucha Fiscal</h3>
                            <p class="text-indigo-100 text-xs mb-6 max-w-xs opacity-80">Cálculo automático de impuestos sobre ingresos de este trimestre.</p>
                            <div class="grid grid-cols-2 gap-4 mb-6">
                                <div class="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                                    <p class="text-[10px] font-bold opacity-70 uppercase tracking-widest">IVA (21%)</p>
                                    <p class="text-2xl font-mono font-bold mt-1">{{ formatCurrency(monthlyIncome * 0.21) }}</p>
                                </div>
                                <div class="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                                    <p class="text-[10px] font-bold opacity-70 uppercase tracking-widest">IRPF (15%)</p>
                                    <p class="text-2xl font-mono font-bold mt-1">{{ formatCurrency(monthlyIncome * 0.15) }}</p>
                                </div>
                            </div>
                            <button class="w-full py-3.5 bg-white text-indigo-600 font-bold rounded-xl shadow-lg hover:bg-indigo-50 transition-colors text-sm">Apartar Provisión</button>
                        </div>
                    </div>

                    <div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm relative">
                        <div class="flex justify-between items-center mb-6">
                            <h3 class="font-bold text-lg text-slate-900 dark:text-white">📅 Calendario Fiscal</h3>
                            <button @click="showEventModal = true" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:bg-indigo-100 hover:text-indigo-600 transition-colors">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                            </button>
                        </div>
                        <div v-if="upcomingEvents.length === 0" class="text-center text-slate-400 py-10 text-xs font-bold">No hay eventos próximos.</div>
                        <div v-else class="space-y-3">
                            <div v-for="event in upcomingEvents" :key="event.id" class="flex items-center gap-4 p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 group transition-all hover:shadow-md">
                                <div class="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 flex flex-col items-center justify-center border border-slate-200 dark:border-slate-700 shadow-sm">
                                    <span class="text-[9px] font-bold text-slate-400 uppercase">{{ event.month }}</span>
                                    <span class="text-lg font-black text-slate-800 dark:text-white leading-none">{{ event.day }}</span>
                                </div>
                                <div class="flex-1">
                                    <p class="font-bold text-slate-900 dark:text-white text-sm">{{ event.title }}</p>
                                    <p class="text-[10px] text-slate-500 font-medium">{{ event.desc }}</p>
                                </div>
                                <button @click="deleteEvent(event.id)" class="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-2">✕</button>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
                    <div class="flex justify-between items-center mb-8">
                        <h3 class="font-bold text-xl text-slate-900 dark:text-white">Presupuestos</h3>
                        <button @click="showBudgetModal = true" class="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold hover:scale-105 transition-transform">+ Nuevo</button>
                    </div>
                    
                    <div v-if="budgets.length === 0" class="flex flex-col items-center justify-center py-10 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-3xl">
                        <p class="text-slate-400 font-bold text-sm">Sin presupuestos definidos.</p>
                    </div>

                    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                        <div v-for="budget in budgets" :key="budget.id" class="group relative">
                            <button @click="deleteBudget(budget.id)" class="absolute -right-2 -top-4 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">✕</button>
                            <div class="flex justify-between items-end mb-2">
                                <span class="font-bold text-sm text-slate-700 dark:text-slate-200">{{ budget.name }}</span>
                                <div class="text-right">
                                    <span class="text-xs font-mono font-bold text-slate-500 block">{{ formatCurrency(budget.spent) }} / {{ formatCurrency(budget.limit) }}</span>
                                </div>
                            </div>
                            <div class="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative">
                                <div :class="['h-full rounded-full transition-all duration-1000 relative', getProgressColor(budget.spent, budget.limit)]" :style="{ width: `${Math.min((budget.spent / budget.limit) * 100, 100)}%` }">
                                    <div class="absolute right-0 top-0 bottom-0 w-1 bg-white/30"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div v-if="currentTab === 'accounts'" class="animate-fade-in pb-40">
                <div class="mb-10 flex justify-between items-center"><h3 class="text-3xl font-extrabold text-slate-900 dark:text-white">Cuentas</h3></div>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div v-for="acc in accounts" :key="acc.id" class="relative w-full h-52 rounded-[2.5rem] shadow-xl p-8 flex flex-col justify-between transition-all bg-gradient-to-br from-indigo-600 to-blue-600 shadow-indigo-500/30 text-white overflow-hidden group">
                        <div class="absolute right-0 top-0 p-6 opacity-10 pointer-events-none transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform"><svg class="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/></svg></div>
                        <div class="relative z-10 flex justify-between items-start">
                            <span class="text-[10px] font-black opacity-80 uppercase tracking-widest bg-black/20 px-3 py-1 rounded-lg backdrop-blur-sm">{{ acc.type }}</span>
                        </div>
                        <div class="relative z-10 mt-4">
                            <p class="font-bold text-lg mb-1 truncate pr-4 opacity-95">{{ acc.name }}</p>
                            <p class="font-mono text-3xl font-black tracking-tighter drop-shadow-md">{{ formatCurrency(acc.balance) }}</p>
                            <p class="text-[10px] font-mono mt-2 opacity-70">{{ acc.iban }}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div v-if="currentTab === 'movements'" class="animate-fade-in pb-32">
                 <h3 class="text-3xl font-extrabold text-slate-900 dark:text-white mb-8">Movimientos</h3>
                 <div class="space-y-3">
                    <div v-for="tx in transactions" :key="tx.id" class="flex items-center justify-between p-5 bg-white dark:bg-[#1E293B] rounded-[1.5rem] shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-md transition-all">
                        <div class="flex items-center gap-5">
                            <div :class="['w-12 h-12 rounded-2xl flex items-center justify-center text-lg', tx.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-500']">
                                <svg v-if="tx.type === 'income'" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 11l5-5m0 0l5 5m-5-5v12"></path></svg>
                                <svg v-else class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 13l-5 5m0 0l-5-5m5 5V6"></path></svg>
                            </div>
                            <div>
                                <p class="font-bold text-slate-900 dark:text-white">{{ tx.title }}</p>
                                <p class="text-xs text-slate-500">{{ formatDate(tx.date) }}</p>
                            </div>
                        </div>
                        <span :class="['font-mono font-bold', tx.type === 'income' ? 'text-emerald-500' : 'text-slate-900 dark:text-white']">
                            {{ tx.type === 'income' ? '+' : '-' }}{{ formatCurrency(tx.amount) }}
                        </span>
                    </div>
                 </div>
            </div>

            <div v-if="currentTab === 'profile'" class="animate-fade-in max-w-2xl mx-auto">
                <h3 class="text-3xl font-extrabold text-slate-900 dark:text-white mb-8">Configuración</h3>
                <div class="bg-white dark:bg-[#1E293B] rounded-[2rem] p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-6">
                    <h4 class="font-bold text-lg text-slate-900 dark:text-white">Cuenta de Empresa</h4>
                    <div class="flex items-center justify-between"><div><p class="font-bold text-sm text-slate-900 dark:text-white">Email</p><p class="text-xs text-slate-500">{{ userData.email }}</p></div></div>
                    <div class="border-t border-slate-100 dark:border-slate-700"></div>
                    <div class="flex justify-between items-center">
                        <span class="text-sm font-medium text-slate-600 dark:text-slate-300">Modo Oscuro</span>
                        <button @click="toggleTheme" class="bg-slate-100 dark:bg-slate-800 p-2 rounded-xl text-slate-600 dark:text-slate-300">
                            <svg v-if="!isDarkMode" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>
                            <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                        </button>
                    </div>
                </div>
            </div>

          </div>
        </div>
      </main>
    </div>

    <div v-if="showEventModal" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
        <div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl relative border border-white/10">
            <h3 class="text-xl font-bold mb-4 dark:text-white text-center">Nuevo Evento</h3>
            <form @submit.prevent="createEvent" class="space-y-4">
                <input v-model="newEvent.title" type="text" placeholder="Título (ej: Modelo 303)" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 dark:text-white outline-none font-bold text-sm">
                <input v-model="newEvent.desc" type="text" placeholder="Descripción" class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 dark:text-white outline-none font-medium text-sm">
                <div class="flex gap-2">
                    <input v-model="newEvent.day" type="number" placeholder="Día" required class="w-20 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 dark:text-white outline-none text-center font-bold">
                    <input v-model="newEvent.month" type="text" placeholder="Mes (ej: ABR)" required class="flex-1 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 dark:text-white outline-none uppercase font-bold text-center">
                </div>
                <div class="flex gap-2 pt-2">
                    <button type="button" @click="showEventModal = false" class="flex-1 py-3 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold text-slate-500">Cancelar</button>
                    <button type="submit" class="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg transition-all">Guardar</button>
                </div>
            </form>
        </div>
    </div>

    <div v-if="showBudgetModal" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
        <div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl relative border border-white/10">
            <h3 class="text-xl font-bold mb-4 dark:text-white text-center">Nuevo Presupuesto</h3>
            <form @submit.prevent="createBudget" class="space-y-4">
                <input v-model="newBudget.name" type="text" placeholder="Partida (ej: Marketing)" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 dark:text-white outline-none font-bold text-sm">
                <input v-model="newBudget.limit" type="number" placeholder="Límite (€)" required class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 dark:text-white outline-none font-mono font-bold">
                <input v-model="newBudget.spent" type="number" placeholder="Gastado ya (€)" class="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 dark:text-white outline-none font-mono font-bold">
                <div class="flex gap-2 pt-2">
                    <button type="button" @click="showBudgetModal = false" class="flex-1 py-3 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold text-slate-500">Cancelar</button>
                    <button type="submit" class="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg transition-all">Guardar</button>
                </div>
            </form>
        </div>
    </div>

    <div v-if="showLogoutConfirm" class="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in"><div class="bg-white dark:bg-[#1E293B] rounded-[2.5rem] p-8 max-w-xs w-full shadow-2xl text-center border border-slate-200 dark:border-slate-800"><div class="w-16 h-16 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4"><svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg></div><h3 class="text-xl font-black mb-2 text-slate-900 dark:text-white">¿Cerrar sesión?</h3><p class="text-slate-500 text-sm mb-8">Tendrás que volver a ingresar tus credenciales.</p><div class="flex flex-col gap-3"><button @click="logout" class="w-full py-3.5 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl shadow-lg shadow-red-500/30 transition-all">SÍ, SALIR</button><button @click="showLogoutConfirm = false" class="w-full py-3.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-white font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all">NO, VOLVER</button></div></div></div>

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { getAuth, signOut } from 'firebase/auth';
import { doc, getDoc, collection, addDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase'; 

const router = useRouter();
const auth = getAuth();

// ESTADO GLOBAL
const loading = ref(true);
const currentTab = ref('dashboard');
const isDarkMode = ref(false);
const isMobileMenuOpen = ref(false);
const showProfileMenu = ref(false);
const showLogoutConfirm = ref(false);
const userData = ref({});
const accounts = ref([]);
const transactions = ref([]);

// ESTADO PLANIFICACIÓN
const budgets = ref([]);
const upcomingEvents = ref([]);

// MODALES
const showEventModal = ref(false);
const showBudgetModal = ref(false);
const newEvent = ref({ title: '', desc: '', day: '', month: '' });
const newBudget = ref({ name: '', limit: '', spent: '' });

// MENÚ (Solo Planificación, sin Ahorro)
const menuItems = [
    { id: 'dashboard', label: 'Resumen' },
    { id: 'planning', label: 'Planificación' },
    { id: 'accounts', label: 'Cuentas' },
    { id: 'movements', label: 'Movimientos' },
    // { id: 'transfers', label: 'Transferencias' }, // Opcional, si quieres
];

// UI Helpers
const closeDropdowns = () => { if (showProfileMenu.value) showProfileMenu.value = false; }
const closeMobileMenu = () => { isMobileMenuOpen.value = false; }
const selectTab = (id) => { currentTab.value = id; isMobileMenuOpen.value = false; }
const goToSettings = () => { currentTab.value = 'profile'; showProfileMenu.value = false; }

// CÁLCULOS
const totalBalance = computed(() => accounts.value.reduce((sum, acc) => sum + (parseFloat(acc.balance) || 0), 0));
const monthlyIncome = computed(() => transactions.value.filter(t => t.type === 'income').reduce((sum, t) => sum + parseFloat(t.amount), 0));
const monthlyExpense = computed(() => transactions.value.filter(t => t.type === 'expense').reduce((sum, t) => sum + parseFloat(t.amount), 0));

// HELPERS
const formatCurrency = (val) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(val || 0);
const formatDate = (dateInput) => { if (!dateInput) return ''; const d = dateInput.toDate ? dateInput.toDate() : new Date(dateInput); return d.toLocaleDateString(); };
const getInitials = (name) => name ? name.substring(0, 2).toUpperCase() : 'CO';
const getProgressColor = (spent, limit) => {
    const percent = spent / limit;
    if (percent > 0.9) return 'bg-red-500';
    if (percent > 0.7) return 'bg-orange-500';
    return 'bg-indigo-500';
};
const getAccountName = (id) => {
    const acc = accounts.value.find(a => a.id === id);
    return acc ? acc.name : 'Externa';
};

const toggleTheme = () => {
    isDarkMode.value = !isDarkMode.value;
    if (isDarkMode.value) { document.documentElement.classList.add('dark'); localStorage.setItem('theme', 'dark'); }
    else { document.documentElement.classList.remove('dark'); localStorage.setItem('theme', 'light'); }
};

const logout = async () => { await signOut(auth); router.push('/'); };

// LOGICA FIREBASE (CRUD)
const createEvent = async () => {
    if (!newEvent.value.title) return;
    try { await addDoc(collection(db, "users", auth.currentUser.uid, "planning_events"), { ...newEvent.value, createdAt: new Date() }); showEventModal.value = false; newEvent.value = { title: '', desc: '', day: '', month: '' }; } catch (e) { console.error(e); }
};
const deleteEvent = async (id) => { try { await deleteDoc(doc(db, "users", auth.currentUser.uid, "planning_events", id)); } catch(e) { console.error(e); } };
const createBudget = async () => {
    if (!newBudget.value.name) return;
    try { await addDoc(collection(db, "users", auth.currentUser.uid, "planning_budgets"), { name: newBudget.value.name, limit: parseFloat(newBudget.value.limit), spent: parseFloat(newBudget.value.spent || 0), createdAt: new Date() }); showBudgetModal.value = false; newBudget.value = { name: '', limit: '', spent: '' }; } catch (e) { console.error(e); }
};
const deleteBudget = async (id) => { try { await deleteDoc(doc(db, "users", auth.currentUser.uid, "planning_budgets", id)); } catch(e) { console.error(e); } };

// LIFECYCLE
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
                if (docSnap.exists()) userData.value = docSnap.data();

                onSnapshot(collection(db, "users", user.uid, "accounts"), (snap) => { accounts.value = snap.docs.map(d => ({ id: d.id, ...d.data() })); });
                onSnapshot(collection(db, "users", user.uid, "transactions"), (snap) => { 
                    const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
                    transactions.value = list.sort((a, b) => new Date(b.date) - new Date(a.date));
                });
                onSnapshot(collection(db, "users", user.uid, "planning_events"), (snap) => { upcomingEvents.value = snap.docs.map(d => ({ id: d.id, ...d.data() })); });
                onSnapshot(collection(db, "users", user.uid, "planning_budgets"), (snap) => { budgets.value = snap.docs.map(d => ({ id: d.id, ...d.data() })); });

            } catch (e) { console.error(e); } finally { loading.value = false; }
        } else { router.push('/'); }
    });
});
</script>

<style scoped>
.animate-fade-in { animation: fadeIn 0.5s ease-out forwards; }
.animate-fade-in-up { animation: fadeInUp 0.4s ease-out forwards; }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
</style>