import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { createPinia } from 'pinia'
import App from './App.vue'
import Toast from "vue-toastification"
import "vue-toastification/dist/index.css"
import './assets/styles/global-forms.css'

console.log('Starting main.js...')

// Import components
import Home from './components/Home.vue'
import TenderList from './components/TenderList.vue'
import TenderDetail from './components/TenderDetail.vue'
import CreateTender from './components/CreateTender.vue'
import SubmitBid from './components/SubmitBid.vue'
import AdminDashboard from './components/AdminDashboard.vue'
import VendorDashboard from './components/VendorDashboard.vue'
import ContractManagement from './components/ContractManagement.vue'
import UserProfile from './components/UserProfile.vue'
import BidManagement from './components/BidManagement.vue'
import MyBids from './components/MyBids.vue'
import DataDebug from './components/DataDebug.vue'
import AdminLogin from './components/AdminLogin.vue'
import AdminContractManagement from './components/AdminContractManagement.vue'
import AdminBidView from './components/AdminBidView.vue'

console.log('Components imported successfully')

// Import styles
import './assets/styles/main.css'

// Import debug utility (temporary)
import './utils/debugMetaMask.js'

console.log('Styles imported successfully')

// Define routes
const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/tenders', name: 'TenderList', component: TenderList },
  { path: '/tender/:id', name: 'TenderDetail', component: TenderDetail, props: true },
  { path: '/create-tender', name: 'CreateTender', component: CreateTender },
  { path: '/submit-bid/:tenderId', name: 'SubmitBid', component: SubmitBid, props: true },
  { path: '/admin', name: 'AdminDashboard', component: AdminDashboard },
  { path: '/vendor', name: 'VendorDashboard', component: VendorDashboard },
  { path: '/contracts', name: 'ContractManagement', component: ContractManagement },
  { path: '/profile', name: 'UserProfile', component: UserProfile },
  { path: '/bid-management', name: 'BidManagement', component: BidManagement },
  { path: '/my-bids', name: 'MyBids', component: MyBids },
  { path: '/debug', name: 'DataDebug', component: DataDebug },
  
  // Admin Routes
  { path: '/admin-login', name: 'AdminLogin', component: AdminLogin },
  { path: '/admin-contracts', name: 'AdminContractManagement', component: AdminContractManagement },
  { path: '/admin-bids', name: 'AdminBidView', component: AdminBidView },
]

// Create router instance
const router = createRouter({
  history: createWebHistory(),
  routes,
})

console.log('Router created successfully')

// Create pinia store
const pinia = createPinia()

console.log('Pinia store created successfully')

// Create and mount the app
const app = createApp(App)

console.log('Vue app created successfully')

app.use(router)
console.log('Router installed')

app.use(pinia)
console.log('Pinia installed')

app.use(Toast, {
  position: "top-right",
  timeout: 3000,
  closeOnClick: true,
  pauseOnFocusLoss: true,
  pauseOnHover: true,
  draggable: true,
  draggablePercent: 0.6,
  showCloseButtonOnHover: false,
  hideProgressBar: false,
  closeButton: "button",
  icon: true,
  rtl: false
})

console.log('Toast installed')

// Mount the app
app.mount('#app')

console.log('Vue app mounted successfully')

// Initialize wallet connection check after app is mounted
setTimeout(() => {
  try {
    import('./stores/userStore').then(({ useUserStore }) => {
      const userStore = useUserStore()
      
      // Check for admin session first
      userStore.checkAdminSession()
      
      // Only check wallet if MetaMask is available and not in admin mode
      if (typeof window.ethereum !== 'undefined' && !userStore.isAdmin) {
        userStore.checkWalletConnection()
      }
    })
  } catch (error) {
    console.error('Failed to initialize wallet connection:', error)
  }
}, 1500) // Increased delay to ensure MetaMask is ready
