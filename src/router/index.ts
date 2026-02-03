import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
// import HomeView from '../views/MainPage.vue'

import PrinterPage from '@/views/PrinterPage.vue'
import PlasticPage from '@/views/PlasticPage.vue'
import ModelsPage from '@/views/ModelsPage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/printers',
      name: 'printers',
      component: PrinterPage,
    },
    {
      path: '/plastics',
      name: 'plastics',
      component: PlasticPage,
    },
    {
      path: '/models',
      name: 'models',
      component: ModelsPage,
    }
  ],
})

export default router
