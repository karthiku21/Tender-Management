<template>
  <div id="app">
    <!-- Navigation Bar -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary fixed-top">
      <div class="container">
        <router-link class="navbar-brand" to="/">
          <i class="fas fa-gavel me-2"></i>
          TenderChain
        </router-link>
        
        <button 
          class="navbar-toggler" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav"
        >
          <span class="navbar-toggler-icon"></span>
        </button>
        
        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav me-auto">
            <li class="nav-item">
              <router-link class="nav-link" to="/">
                <i class="bi bi-house"></i> Home
              </router-link>
            </li>
            <li class="nav-item">
              <router-link class="nav-link" to="/tenders">
                <i class="bi bi-search"></i> Browse Tenders
              </router-link>
            </li>
            
            <!-- Admin Portal -->
            <li class="nav-item dropdown" v-if="userStore.isAdmin">
              <a 
                class="nav-link dropdown-toggle text-warning" 
                href="#" 
                role="button" 
                data-bs-toggle="dropdown"
              >
                <i class="bi bi-shield-lock me-1"></i>Admin Portal
              </a>
              <ul class="dropdown-menu">
                <li><router-link class="dropdown-item" to="/admin">
                  <i class="bi bi-speedometer2 me-2"></i>Dashboard
                </router-link></li>
                <li><router-link class="dropdown-item" to="/admin-contracts">
                  <i class="bi bi-file-earmark-plus me-2"></i>Create Contract
                </router-link></li>
                <li><router-link class="dropdown-item" to="/admin-bids">
                  <i class="bi bi-eye me-2"></i>View All Bids
                </router-link></li>
                <li><hr class="dropdown-divider"></li>
                <li><router-link class="dropdown-item" to="/bid-management">
                  <i class="bi bi-gear me-2"></i>Manage Bids
                </router-link></li>
              </ul>
            </li>
            
            <!-- Vendor Navigation -->
            <li class="nav-item dropdown" v-if="userStore.isConnected && !userStore.isAdmin">
              <a 
                class="nav-link dropdown-toggle text-success" 
                href="#" 
                role="button" 
                data-bs-toggle="dropdown"
              >
                <i class="bi bi-briefcase me-1"></i>Vendor
              </a>
              <ul class="dropdown-menu">
                <li><router-link class="dropdown-item" to="/vendor">
                  <i class="bi bi-speedometer2 me-2"></i>Dashboard
                </router-link></li>
                <li><router-link class="dropdown-item" to="/my-bids">
                  <i class="bi bi-file-text me-2"></i>My Bids
                </router-link></li>
                <li><hr class="dropdown-divider"></li>
                <li><router-link class="dropdown-item" to="/tenders">
                  <i class="bi bi-search me-2"></i>Browse Tenders
                </router-link></li>
              </ul>
            </li>
          </ul>
          
          <!-- Right side navigation -->
          <div class="navbar-nav d-flex align-items-center">
            <!-- Admin Login Button (when not logged in as admin) -->
            <li class="nav-item me-3" v-if="!userStore.isAdmin">
              <router-link class="btn btn-outline-warning btn-sm" to="/admin-login">
                <i class="bi bi-shield-lock"></i> Admin Login
              </router-link>
            </li>
            
            <!-- Admin Status (when logged in as admin) -->
            <div v-if="userStore.isAdmin" class="me-3">
              <span class="badge bg-danger">
                <i class="bi bi-shield-check"></i> Admin Mode
              </span>
            </div>
            
            <!-- Wallet Switcher Component (only for non-admin users) -->
            <WalletSwitcher v-if="userStore.isConnected && !userStore.isAdmin" class="me-3" />
            
            <!-- Connect Wallet Button (only for non-admin users) -->
            <button 
              v-if="!userStore.isConnected && !userStore.isAdmin" 
              class="btn btn-outline-light" 
              @click="connectWallet"
              :disabled="userStore.isConnecting || loading"
            >
              <span v-if="userStore.isConnecting || loading" class="spinner-border spinner-border-sm me-2" role="status">
                <span class="visually-hidden">Loading...</span>
              </span>
              <i v-else class="bi bi-wallet me-1"></i>
              {{ userStore.isConnecting || loading ? 'Connecting...' : 'Connect Wallet' }}
            </button>
            
            <!-- User Profile Dropdown (for wallet users) -->
            <div class="nav-item dropdown" v-if="userStore.user && userStore.isConnected && !userStore.isAdmin">
              <a 
                class="nav-link dropdown-toggle" 
                href="#" 
                role="button" 
                data-bs-toggle="dropdown"
              >
                <i class="bi bi-person-circle me-1"></i>
                {{ userStore.user.name }}
              </a>
              <ul class="dropdown-menu dropdown-menu-end">
                <li class="dropdown-header">
                  <div>
                    <strong>{{ userStore.user.address.substring(0, 10) }}...</strong>
                    <br>
                    <small class="text-muted">{{ userStore.user.balance.substring(0, 6) }} ETH</small>
                  </div>
                </li>
                <li><hr class="dropdown-divider"></li>
                <li><router-link class="dropdown-item" to="/profile">
                  <i class="bi bi-person me-2"></i>Profile
                </router-link></li>
                <li><hr class="dropdown-divider"></li>
                <li><a class="dropdown-item text-danger" href="#" @click="logout">
                  <i class="bi bi-box-arrow-right me-2"></i>Logout
                </a></li>
              </ul>
            </div>
            
            <!-- Admin Profile Dropdown (for admin users) -->
            <div class="nav-item dropdown" v-if="userStore.isAdmin">
              <a 
                class="nav-link dropdown-toggle text-warning" 
                href="#" 
                role="button" 
                data-bs-toggle="dropdown"
              >
                <i class="bi bi-shield-lock me-1"></i>
                Admin
              </a>
              <ul class="dropdown-menu dropdown-menu-end">
                <li class="dropdown-header">
                  <div>
                    <strong>Administrator</strong>
                    <br>
                    <small class="text-muted">Logged in as admin</small>
                  </div>
                </li>
                <li><hr class="dropdown-divider"></li>
                <li><router-link class="dropdown-item" to="/admin">
                  <i class="bi bi-speedometer2 me-2"></i>Dashboard
                </router-link></li>
                <li><router-link class="dropdown-item" to="/admin-contracts">
                  <i class="bi bi-file-earmark-plus me-2"></i>Create Contracts
                </router-link></li>
                <li><router-link class="dropdown-item" to="/admin-bids">
                  <i class="bi bi-eye me-2"></i>View All Bids
                </router-link></li>
                <li><hr class="dropdown-divider"></li>
                <li><a class="dropdown-item text-danger" href="#" @click="adminLogout">
                  <i class="bi bi-box-arrow-right me-2"></i>Admin Logout
                </a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="main-content">
      <router-view />
    </main>

    <!-- Footer -->
    <footer class="bg-dark text-light py-4">
      <div class="container">
        <div class="row">
          <div class="col-md-6">
            <h5>TenderChain</h5>
            <p class="mb-0">Transparent and secure tender management on blockchain</p>
          </div>
          <div class="col-md-6 text-md-end">
            <p class="mb-0">&copy; 2025 TenderChain. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>

    <!-- Loading Overlay -->
    <div v-if="loading" class="loading-overlay">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, watch } from 'vue'
import { useUserStore } from './stores/userStore'
import { useToast } from 'vue-toastification'
import WalletSwitcher from './components/WalletSwitcher.vue'

export default {
  name: 'App',
  components: {
    WalletSwitcher
  },
  setup() {
    const userStore = useUserStore()
    const toast = useToast()
    const loading = ref(false)

    // Debug admin status
    watch(() => userStore.isAdmin, (isAdmin) => {
      console.log('App.vue: Admin status changed:', isAdmin)
    }, { immediate: true })

    const connectWallet = async () => {
      // Prevent multiple connection attempts
      if (userStore.isConnecting || loading.value) {
        return
      }
      
      try {
        loading.value = true
        await userStore.connectWallet()
        toast.success('Wallet connected successfully!')
      } catch (error) {
        console.error('Wallet connection error:', error)
        
        // Handle specific error messages
        if (error.message.includes('Failed to create Ethereum provider')) {
          toast.error('MetaMask connection failed. Please refresh the page and ensure MetaMask is unlocked.')
        } else if (error.message.includes('Cannot read from private field')) {
          toast.error('MetaMask error. Please refresh the page and try again.')
        } else if (error.message.includes('Already processing eth_requestAccounts')) {
          toast.warning('Wallet connection in progress. Please wait...')
        } else if (error.message.includes('User rejected')) {
          toast.warning('Wallet connection was cancelled by user')
        } else if (error.message.includes('already in progress')) {
          toast.warning('Wallet connection already in progress')
        } else if (error.message.includes('MetaMask is not installed')) {
          toast.error('MetaMask is not installed. Please install MetaMask to continue.')
        } else {
          toast.error('Failed to connect wallet: ' + error.message)
        }
      } finally {
        loading.value = false
      }
    }

    const logout = () => {
      userStore.logout()
      toast.info('Logged out successfully')
    }

    const adminLogout = () => {
      // Clear admin session
      localStorage.removeItem('adminSession')
      userStore.setAdminRole(false)
      toast.success('Admin logged out successfully')
      
      // Redirect to home page
      window.location.href = '/'
    }

    // Remove onMounted wallet check since it's handled in main.js
    // This prevents duplicate connection attempts
    
    return {
      userStore,
      loading,
      connectWallet,
      logout,
      adminLogout
    }
  }
}
</script>

<style scoped>
.main-content {
  margin-top: 76px; /* Account for fixed navbar */
  min-height: calc(100vh - 200px);
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.navbar-brand {
  font-weight: bold;
  font-size: 1.5rem;
  color: #ffffff !important;
}

.navbar-nav .nav-link {
  color: #ffffff !important;
  font-weight: 500;
  padding: 0.7rem 1rem !important;
  border-radius: 6px;
  margin: 0 2px;
  transition: all 0.3s ease;
}

.navbar-nav .nav-link:hover {
  color: #ffc107 !important;
  background-color: rgba(255, 255, 255, 0.1);
  transform: translateY(-1px);
}

.navbar-nav .nav-link.router-link-active {
  color: #ffc107 !important;
  background-color: rgba(255, 255, 255, 0.1);
}

.dropdown-item {
  color: #495057 !important;
  font-weight: 500;
  padding: 0.5rem 1.5rem;
  transition: all 0.2s ease;
}

.dropdown-item:hover {
  background-color: #f8f9fa;
  color: #007bff !important;
}

.dropdown-item i {
  width: 20px;
  text-align: center;
}

.nav-link.text-warning {
  color: #ffc107 !important;
}

.nav-link.text-success {
  color: #ffffff !important; /* Changed from green to white for visibility */
}

.navbar-toggler {
  border-color: rgba(255, 255, 255, 0.3);
}

.navbar-toggler-icon {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='30' height='30' viewBox='0 0 30 30'%3e%3cpath stroke='rgba%2833, 37, 41, 0.75%29' stroke-linecap='round' stroke-miterlimit='10' stroke-width='2' d='M4 7h22M4 15h22M4 23h22'/%3e%3c/svg%3e") !important;
}

footer {
  margin-top: auto;
}
</style>
