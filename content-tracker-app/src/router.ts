import { createRouter, createWebHistory } from 'vue-router'
import ContentList from './ContentList.vue'
import ContentDetail from './ContentDetail.vue'
import ProsesView from './ProsesView.vue'

const routes = [
  { path: '/', component: ContentList },
  { path: '/detail/:id', component: ContentDetail },
  { path: '/proses/:id', component: ProsesView },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router