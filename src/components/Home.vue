<template>
  <div class="home-page">
    <!-- Hero Section -->
    <section class="hero-section bg-gradient-primary text-white py-5">
      <div class="container">
        <div class="row align-items-center">
          <div class="col-lg-6">
            <h1 class="display-4 fw-bold mb-4">
              Transparent Tender Management on Blockchain
            </h1>
            <p class="lead mb-4">
              Experience the future of procurement with our blockchain-based tender management system. 
              Ensure transparency, security, and fairness in every tender process.
            </p>
            
            <!-- Removed role-based action buttons as requested -->
            
            <!-- Quick Guide -->
            <div class="alert alert-light bg-white bg-opacity-90 border-warning text-dark shadow-sm">
              <h6 class="alert-heading text-primary fw-bold">
                <i class="bi bi-info-circle me-2"></i>Getting Started:
              </h6>
              <div v-if="!userStore.isConnected && !userStore.isAdmin" class="text-dark">
                • <strong class="text-primary">Vendors:</strong> Connect your MetaMask wallet to browse and bid on tenders<br>
                • <strong class="text-warning">Admins:</strong> Use Admin Login (admin/1234) to create contracts and manage bids
              </div>
              <div v-else-if="userStore.isAdmin" class="text-dark">
                • Create new tender contracts for vendors to bid on<br>
                • Monitor all bid submissions and accept/reject them
              </div>
              <div v-else class="text-dark">
                • Browse available tenders and submit competitive bids<br>
                • Track your bid status in "My Bids" section
              </div>
            </div>
          </div>
          <div class="col-lg-6">
            <div class="hero-image text-center">
              <i class="fas fa-shield-alt hero-icon"></i>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Multi-User Guide Section -->
    <section class="user-guide-section bg-light py-5" v-if="!userStore.isAdmin">
      <div class="container">
        <div class="row">
          <div class="col-12">
            <div class="card border-0 shadow-sm">
              <div class="card-body p-5">
                <h3 class="text-center mb-4">
                  <i class="bi bi-people-fill text-primary me-2"></i>
                  Multi-User System Guide
                </h3>
                
                <div class="row g-4">
                  <div class="col-md-6">
                    <div class="d-flex align-items-start">
                      <div class="badge bg-primary rounded-pill me-3 mt-1">1</div>
                      <div>
                        <h5>Connect MetaMask</h5>
                        <p class="text-muted mb-3">Connect your MetaMask wallet to access the platform as a vendor.</p>
                      </div>
                    </div>
                  </div>
                  
                  <div class="col-md-6">
                    <div class="d-flex align-items-start">
                      <div class="badge bg-success rounded-pill me-3 mt-1">2</div>
                      <div>
                        <h5>Switch Users</h5>
                        <p class="text-muted mb-3">Use the wallet switcher in the navbar to change between different vendor accounts.</p>
                      </div>
                    </div>
                  </div>
                  
                  <div class="col-md-6">
                    <div class="d-flex align-items-start">
                      <div class="badge bg-info rounded-pill me-3 mt-1">3</div>
                      <div>
                        <h5>Multiple Bids</h5>
                        <p class="text-muted mb-3">Different users (Account #2, #3, etc.) can submit bids on the same tender independently.</p>
                      </div>
                    </div>
                  </div>
                  
                  <div class="col-md-6">
                    <div class="d-flex align-items-start">
                      <div class="badge bg-warning rounded-pill me-3 mt-1">4</div>
                      <div>
                        <h5>Admin Overview</h5>
                        <p class="text-muted mb-3">Admins can view all user bids and make decisions from their admin portal.</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div class="text-center mt-4">
                  <small class="text-muted">
                    <i class="bi bi-lightbulb me-1"></i>
                    Tip: Use different MetaMask accounts to simulate multiple vendors bidding on contracts
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section class="features-section py-5">
      <div class="container">
        <div class="row text-center mb-5">
          <div class="col-12">
            <h2 class="display-5 fw-bold mb-3">Why Choose TenderChain?</h2>
            <p class="lead text-muted">Built on blockchain technology for maximum transparency and security</p>
          </div>
        </div>
        
        <div class="row g-4">
          <div class="col-md-4">
            <div class="feature-card card h-100 text-center p-4">
              <div class="feature-icon mb-3">
                <i class="fas fa-lock text-primary"></i>
              </div>
              <h4>Secure & Transparent</h4>
              <p class="text-muted">
                All tender processes are recorded on blockchain, ensuring immutable records and complete transparency.
              </p>
            </div>
          </div>
          
          <div class="col-md-4">
            <div class="feature-card card h-100 text-center p-4">
              <div class="feature-icon mb-3">
                <i class="fas fa-users text-primary"></i>
              </div>
              <h4>Fair Competition</h4>
              <p class="text-muted">
                Smart contracts ensure fair evaluation criteria and prevent manipulation of the bidding process.
              </p>
            </div>
          </div>
          
          <div class="col-md-4">
            <div class="feature-card card h-100 text-center p-4">
              <div class="feature-icon mb-3">
                <i class="fas fa-clock text-primary"></i>
              </div>
              <h4>Real-time Tracking</h4>
              <p class="text-muted">
                Track your bids and tender progress in real-time with instant notifications and updates.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Stats Section -->
    <section class="stats-section bg-light py-5">
      <div class="container">
        <div class="row g-4">
          <div class="col-md-3">
            <div class="stats-card text-center">
              <div class="stats-icon">
                <i class="fas fa-file-contract"></i>
              </div>
              <h3 class="stats-value">{{ stats.totalTenders }}</h3>
              <p class="stats-label">Total Tenders</p>
            </div>
          </div>
          
          <div class="col-md-3">
            <div class="stats-card text-center">
              <div class="stats-icon">
                <i class="fas fa-handshake"></i>
              </div>
              <h3 class="stats-value">{{ stats.activeTenders }}</h3>
              <p class="stats-label">Active Tenders</p>
            </div>
          </div>
          
          <div class="col-md-3">
            <div class="stats-card text-center">
              <div class="stats-icon">
                <i class="fas fa-building"></i>
              </div>
              <h3 class="stats-value">{{ stats.registeredVendors }}</h3>
              <p class="stats-label">Registered Vendors</p>
            </div>
          </div>
          
          <div class="col-md-3">
            <div class="stats-card text-center">
              <div class="stats-icon">
                <i class="fas fa-dollar-sign"></i>
              </div>
              <h3 class="stats-value">${{ stats.totalValue }}</h3>
              <p class="stats-label">Total Value</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Recent Tenders Section -->
    <section class="recent-tenders py-5">
      <div class="container">
        <div class="row mb-4">
          <div class="col-12">
            <h2 class="display-6 fw-bold">Recent Tenders</h2>
            <p class="text-muted">Latest opportunities available for bidding</p>
          </div>
        </div>
        
        <div class="row g-4" v-if="recentTenders.length > 0">
          <div 
            class="col-lg-4 col-md-6" 
            v-for="tender in recentTenders" 
            :key="tender.id"
          >
            <div class="tender-card card h-100">
              <div class="card-body">
                <div class="tender-category">{{ tender.category }}</div>
                <h5 class="card-title">{{ tender.title }}</h5>
                <p class="card-text text-muted">{{ tender.description.substring(0, 100) }}...</p>
                
                <div class="tender-meta mb-3">
                  <div class="d-flex justify-content-between text-sm">
                    <span><i class="fas fa-calendar me-1"></i>{{ formatDate(tender.deadline) }}</span>
                    <span><i class="fas fa-dollar-sign me-1"></i>{{ tender.estimatedValue }}</span>
                  </div>
                </div>
                
                <div class="d-flex justify-content-between align-items-center">
                  <span class="status-badge status-open">{{ tender.status }}</span>
                  <router-link 
                    :to="`/tender/${tender.id}`" 
                    class="btn btn-primary btn-sm"
                  >
                    View Details
                  </router-link>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div v-else class="text-center py-5">
          <i class="fas fa-inbox text-muted" style="font-size: 3rem;"></i>
          <h4 class="text-muted mt-3">No recent tenders available</h4>
          <p class="text-muted">Check back later for new opportunities</p>
        </div>
        
        <div class="text-center mt-4">
          <router-link to="/tenders" class="btn btn-outline-primary btn-lg">
            View All Tenders
            <i class="fas fa-arrow-right ms-2"></i>
          </router-link>
        </div>
      </div>
    </section>

    <!-- Call to Action -->
    <section class="cta-section bg-primary text-white py-5">
      <div class="container text-center">
        <h2 class="display-6 fw-bold mb-3">Ready to Get Started?</h2>
        <p class="lead mb-4">
          Join thousands of organizations already using our platform for transparent tender management.
        </p>
        <button 
          v-if="!userStore.isConnected" 
          @click="connectWallet" 
          class="btn btn-light btn-lg"
          :disabled="userStore.isConnecting"
        >
          <span v-if="userStore.isConnecting" class="spinner-border spinner-border-sm me-2" role="status">
            <span class="visually-hidden">Loading...</span>
          </span>
          <i v-else class="fas fa-wallet me-2"></i>
          {{ userStore.isConnecting ? 'Connecting...' : 'Connect Your Wallet' }}
        </button>
        <router-link 
          v-else 
          to="/tenders" 
          class="btn btn-light btn-lg"
        >
          <i class="fas fa-rocket me-2"></i>
          Start Exploring
        </router-link>
      </div>
    </section>
    
    <!-- Account Selector Modal -->
    <AccountSelector @accountSelected="handleAccountSelected" />
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import { useUserStore } from '../stores/userStore'
import { useTenderStore } from '../stores/tenderStore'
import { useToast } from 'vue-toastification'
import { format } from 'date-fns'
import AccountSelector from './AccountSelector.vue'

export default {
  name: 'Home',
  components: {
    AccountSelector
  },
  setup() {
    const userStore = useUserStore()
    const tenderStore = useTenderStore()
    const toast = useToast()
    
    const stats = ref({
      totalTenders: 156,
      activeTenders: 23,
      registeredVendors: 89,
      totalValue: '2.5M'
    })

    const showAccountSelector = () => {
      const modal = new window.bootstrap.Modal(document.getElementById('accountSelectorModal'))
      modal.show()
    }
    
    const handleAccountSelected = (account) => {
      console.log('Account selected:', account)
      toast.success(`Successfully connected as ${account.name}`)
    }

    const recentTenders = computed(() => 
      tenderStore.activeTenders.slice(0, 6)
    )

    const connectWallet = async () => {
      // Prevent multiple connection attempts
      if (userStore.isConnecting) {
        return
      }
      
      try {
        await userStore.connectWallet()
      } catch (error) {
        console.error('Failed to connect wallet:', error)
      }
    }

    const formatDate = (date) => {
      return format(new Date(date), 'MMM dd, yyyy')
    }

    onMounted(async () => {
      // Fetch recent tenders
      try {
        await tenderStore.fetchTenders()
      } catch (error) {
        console.error('Failed to fetch tenders:', error)
      }
    })

    return {
      userStore,
      tenderStore,
      stats,
      recentTenders,
      connectWallet,
      showAccountSelector,
      handleAccountSelected,
      formatDate
    }
  }
}
</script>

<style scoped>
.hero-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
  min-height: 60vh;
  display: flex;
  align-items: center;
  position: relative;
  overflow: hidden;
}

.hero-section::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" fill="rgba(255,255,255,0.1)"><polygon points="1000,0 1000,80 0,100 0,0"/></svg>') no-repeat bottom center;
  background-size: cover;
}

.hero-icon {
  font-size: 8rem;
  opacity: 0.8;
  animation: float 3s ease-in-out infinite;
  color: rgba(255, 255, 255, 0.9);
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
}

.feature-card {
  border: none;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.feature-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
}

.feature-icon {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
}

.feature-icon i {
  font-size: 2.5rem;
}

.stats-card {
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 20px;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.stats-card:hover {
  transform: scale(1.05);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
}

.tender-card {
  border-left: 4px solid #667eea;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.tender-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
}

.tender-category {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border-radius: 50px;
  font-size: 0.75rem;
  font-weight: 500;
  margin-bottom: 0.5rem;
}

.cta-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.text-sm {
  font-size: 0.875rem;
}

/* Global form improvements */
body .form-control {
  background: rgba(255, 255, 255, 0.9) !important;
  border: 2px solid rgba(102, 126, 234, 0.2) !important;
  border-radius: 15px !important;
  padding: 1rem !important;
  transition: all 0.3s ease !important;
  backdrop-filter: blur(10px);
}

body .form-control:focus {
  background: rgba(255, 255, 255, 0.95) !important;
  border-color: #667eea !important;
  box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25) !important;
  transform: translateY(-2px);
}

body .form-select {
  background: rgba(255, 255, 255, 0.9) !important;
  border: 2px solid rgba(102, 126, 234, 0.2) !important;
  border-radius: 15px !important;
  padding: 1rem !important;
  transition: all 0.3s ease !important;
  backdrop-filter: blur(10px);
}

body .form-select:focus {
  background: rgba(255, 255, 255, 0.95) !important;
  border-color: #667eea !important;
  box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25) !important;
  transform: translateY(-2px);
}

/* Enhanced Button Styling for Home Page */
.btn-lg {
  padding: 1rem 2rem !important;
  font-size: 1.1rem !important;
  font-weight: 700 !important;
  border-radius: 15px !important;
  transition: all 0.3s ease !important;
  text-decoration: none !important;
  border: none !important;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea, #764ba2) !important;
  color: white !important;
}

.btn-primary:hover {
  transform: translateY(-3px) !important;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4) !important;
  background: linear-gradient(135deg, #5a6fd8, #6a42a0) !important;
  color: white !important;
}

.btn-success:hover {
  transform: translateY(-3px) !important;
  box-shadow: 0 10px 30px rgba(40, 167, 69, 0.4) !important;
  color: white !important;
}

.btn-warning:hover {
  transform: translateY(-3px) !important;
  box-shadow: 0 10px 30px rgba(255, 193, 7, 0.5) !important;
  color: #212529 !important;
}

.btn-danger:hover {
  transform: translateY(-3px) !important;
  box-shadow: 0 10px 30px rgba(220, 53, 69, 0.4) !important;
  color: white !important;
}

.btn-light:hover {
  transform: translateY(-3px) !important;
  box-shadow: 0 10px 30px rgba(255, 255, 255, 0.3) !important;
  background: rgba(255, 255, 255, 1) !important;
  color: #495057 !important;
}

/* Alert improvements */
.alert {
  border-radius: 15px !important;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1) !important;
}
</style>
