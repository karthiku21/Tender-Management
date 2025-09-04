<template>
  <div id="app">
    <div class="container-fluid">
      <h1 class="text-center mt-4 mb-4">🔗 TenderChain - Blockchain Tender Management</h1>
      
      <!-- Connection Status -->
      <div class="alert alert-info text-center" v-if="!userStore.isConnected">
        <h5>👋 Welcome! Please connect your MetaMask wallet to get started.</h5>
        <button @click="connectWallet" class="btn btn-primary btn-lg">
          <i class="fas fa-wallet me-2"></i>
          Connect MetaMask
        </button>
      </div>

      <div class="alert alert-success text-center" v-else>
        <h5>✅ Wallet Connected Successfully!</h5>
        <p class="mb-2">Address: {{ userStore.user?.address }}</p>
        <p class="mb-0">Role: {{ userStore.user?.role || 'Vendor' }}</p>
      </div>

      <!-- Navigation -->
      <nav class="navbar navbar-expand-lg navbar-dark bg-primary rounded mb-4">
        <div class="container-fluid">
          <span class="navbar-brand">
            <i class="fas fa-gavel me-2"></i>
            TenderChain
          </span>
          
          <div class="navbar-nav">
            <router-link class="nav-link" to="/">Home</router-link>
            <router-link class="nav-link" to="/tenders">Tenders</router-link>
            <router-link class="nav-link" to="/admin" v-if="userStore.user?.role === 'admin'">Admin</router-link>
            <router-link class="nav-link" to="/vendor" v-if="userStore.user?.role === 'vendor'">Vendor</router-link>
          </div>
        </div>
      </nav>

      <!-- Router View -->
      <div class="row">
        <div class="col-12">
          <Suspense>
            <template #default>
              <router-view />
            </template>
            <template #fallback>
              <div class="text-center p-5">
                <div class="spinner-border text-primary" role="status">
                  <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-3">Loading application...</p>
              </div>
            </template>
          </Suspense>
        </div>
      </div>

      <!-- Footer -->
      <footer class="mt-5 pt-4 border-top text-center text-muted">
        <p>&copy; 2024 TenderChain - Blockchain-based Tender Management System</p>
      </footer>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useUserStore } from './stores/userStore'
import { useTenderStore } from './stores/tenderStore'
import { useToast } from 'vue-toastification'

const userStore = useUserStore()
const tenderStore = useTenderStore()
const toast = useToast()

const connectWallet = async () => {
  try {
    await userStore.connectWallet()
    toast.success('Wallet connected successfully!')
    
    // Load initial tender data after connection
    await tenderStore.fetchTenders()
  } catch (error) {
    console.error('Wallet connection error:', error)
    toast.error(error.message || 'Failed to connect wallet')
  }
}

onMounted(async () => {
  console.log('App.vue mounted')
  
  // Check if wallet is already connected
  try {
    await userStore.checkWalletConnection()
    if (userStore.isConnected) {
      console.log('Wallet already connected, loading tenders...')
      await tenderStore.fetchTenders()
    }
  } catch (error) {
    console.error('Error checking wallet connection:', error)
  }
})
</script>

<style>
/* Import Bootstrap CSS */
@import 'bootstrap/dist/css/bootstrap.min.css';
@import 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css';

#app {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px 0;
}

.container-fluid {
  max-width: 1200px;
  margin: 0 auto;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 30px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.navbar {
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.router-link-active {
  font-weight: bold;
}

.btn {
  border-radius: 8px;
  padding: 10px 20px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
}

.alert {
  border-radius: 10px;
  border: none;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.spinner-border {
  width: 3rem;
  height: 3rem;
}

footer {
  color: #6c757d;
  font-size: 0.9em;
}
</style>
