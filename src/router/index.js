import { createRouter, createWebHashHistory } from 'vue-router'
import DevelopmentSimulate from '../components/functional-unit/DevelopmentSimulate.vue'

const routes = [
    { path: '/', redirect: '/dashboard' },
    { path: '/dashboard', component: () => import('../components/functional-unit/Dashboard.vue') },
    { path: '/operation-monitor', component: () => import('../components/functional-unit/OperationMonitor.vue') },
    { path: '/rail-navi', component: () => import('../components/functional-unit/RailNavi.vue') },
    { path: '/service-analysis', component: () => import('../components/functional-unit/ServiceAnalysis.vue') },
    { path: '/accessibility-analysis', component: () => import('../components/functional-unit/AccessibilityAnalysis.vue') },
    { path: '/development-simulate', component: () => import('../components/functional-unit/DevelopmentSimulate.vue') }
    // { path: '/development-simulate', component: DevelopmentSimulate }
]

const router = createRouter({
    history: createWebHashHistory(),
    routes
})

export default router
