<template>
  <div class="profile-page">
    <div class="container py-4">
      <!-- Page Header -->
      <div class="row mb-4">
        <div class="col">
          <nav aria-label="breadcrumb">
            <ol class="breadcrumb">
              <li class="breadcrumb-item">
                <router-link to="/">Home</router-link>
              </li>
              <li class="breadcrumb-item active">Profile</li>
            </ol>
          </nav>
          <h1 class="display-6 fw-bold">My Profile</h1>
          <p class="text-muted">Manage your account settings and information</p>
        </div>
      </div>

      <!-- Profile Content -->
      <div class="row">
        <!-- Left Column - Profile Info -->
        <div class="col-lg-4">
          <!-- Profile Card -->
          <div class="card mb-4">
            <div class="card-body text-center">
              <div class="profile-avatar mb-3">
                <div class="avatar-circle">
                  <i class="fas fa-user text-primary"></i>
                </div>
              </div>
              
              <h5 class="card-title">{{ userStore.user?.name || 'Guest User' }}</h5>
              <p class="text-muted">{{ userStore.user?.role || 'No Role' }}</p>
              
              <!-- Wallet Info -->
              <div v-if="userStore.user" class="wallet-info">
                <div class="mb-2">
                  <small class="text-muted">Wallet Address:</small>
                  <div class="wallet-address">
                    {{ formatAddress(userStore.user.address) }}
                    <button 
                      @click="copyAddress" 
                      class="btn btn-sm btn-outline-secondary ms-2"
                      title="Copy Address"
                    >
                      <i class="fas fa-copy"></i>
                    </button>
                  </div>
                </div>
                
                <div class="mb-2">
                  <small class="text-muted">Balance:</small>
                  <div class="wallet-balance">
                    {{ userStore.user.balance || '0' }} ETH
                  </div>
                </div>
                
                <div>
                  <small class="text-muted">Network:</small>
                  <div class="network-info">
                    <span class="badge bg-success">Localhost 8545</span>
                  </div>
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="mt-3">
                <button 
                  v-if="!userStore.user" 
                  @click="connectWallet" 
                  class="btn btn-primary"
                >
                  <i class="fas fa-wallet me-2"></i>
                  Connect Wallet
                </button>
                
                <div v-else class="d-grid gap-2">
                  <button @click="refreshProfile" class="btn btn-outline-primary">
                    <i class="fas fa-sync-alt me-2"></i>
                    Refresh Profile
                  </button>
                  <button @click="disconnectWallet" class="btn btn-outline-danger">
                    <i class="fas fa-sign-out-alt me-2"></i>
                    Disconnect Wallet
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Quick Stats -->
          <div v-if="userStore.user" class="card">
            <div class="card-header">
              <h6 class="mb-0">Quick Stats</h6>
            </div>
            <div class="card-body">
              <div class="stat-item d-flex justify-content-between mb-2">
                <span>Member Since:</span>
                <strong>{{ formatDate(new Date()) }}</strong>
              </div>
              <div class="stat-item d-flex justify-content-between mb-2">
                <span>Total Bids:</span>
                <strong>{{ userStats.totalBids }}</strong>
              </div>
              <div class="stat-item d-flex justify-content-between mb-2">
                <span>Won Contracts:</span>
                <strong>{{ userStats.wonContracts }}</strong>
              </div>
              <div class="stat-item d-flex justify-content-between">
                <span>Success Rate:</span>
                <strong>{{ userStats.successRate }}%</strong>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column - Profile Details -->
        <div class="col-lg-8">
          <!-- Profile Form -->
          <div class="card mb-4">
            <div class="card-header">
              <h5 class="mb-0">Profile Information</h5>
            </div>
            <div class="card-body">
              <form @submit.prevent="updateProfile">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label">Full Name</label>
                    <input 
                      v-model="profileForm.name" 
                      type="text" 
                      class="form-control"
                      placeholder="Enter your full name"
                    >
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label">Email</label>
                    <input 
                      v-model="profileForm.email" 
                      type="email" 
                      class="form-control"
                      placeholder="Enter your email"
                    >
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label">Company</label>
                    <input 
                      v-model="profileForm.company" 
                      type="text" 
                      class="form-control"
                      placeholder="Enter company name"
                    >
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label">Phone</label>
                    <input 
                      v-model="profileForm.phone" 
                      type="tel" 
                      class="form-control"
                      placeholder="Enter phone number"
                    >
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label">Country</label>
                    <select v-model="profileForm.country" class="form-select">
                      <option value="">Select Country</option>
                      <option value="US">United States</option>
                      <option value="UK">United Kingdom</option>
                      <option value="CA">Canada</option>
                      <option value="AU">Australia</option>
                      <option value="DE">Germany</option>
                      <option value="FR">France</option>
                      <option value="IN">India</option>
                      <option value="JP">Japan</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label">Role</label>
                    <select v-model="profileForm.role" class="form-select">
                      <option value="vendor">Vendor</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  
                  <div class="col-12">
                    <label class="form-label">Bio</label>
                    <textarea 
                      v-model="profileForm.bio" 
                      class="form-control" 
                      rows="3"
                      placeholder="Tell us about yourself or your company"
                    ></textarea>
                  </div>
                </div>
                
                <div class="mt-4">
                  <button 
                    type="submit" 
                    class="btn btn-primary me-2"
                    :disabled="isUpdating"
                  >
                    <i class="fas fa-save me-2"></i>
                    {{ isUpdating ? 'Updating...' : 'Update Profile' }}
                  </button>
                  <button 
                    type="button" 
                    @click="resetForm" 
                    class="btn btn-outline-secondary"
                  >
                    Reset
                  </button>
                </div>
              </form>
            </div>
          </div>

          <!-- Activity History -->
          <div class="card mb-4">
            <div class="card-header">
              <h5 class="mb-0">Recent Activity</h5>
            </div>
            <div class="card-body">
              <div v-if="recentActivity.length === 0" class="text-center py-4">
                <i class="fas fa-clock text-muted" style="font-size: 2rem;"></i>
                <p class="text-muted mt-2">No recent activity</p>
              </div>
              
              <div v-else>
                <div 
                  v-for="activity in recentActivity" 
                  :key="activity.id"
                  class="activity-item border-bottom pb-3 mb-3"
                >
                  <div class="d-flex align-items-start">
                    <div class="activity-icon me-3">
                      <i :class="getActivityIcon(activity.type)" class="text-primary"></i>
                    </div>
                    <div class="flex-grow-1">
                      <h6 class="mb-1">{{ activity.title }}</h6>
                      <p class="text-muted mb-1">{{ activity.description }}</p>
                      <small class="text-muted">{{ formatDate(activity.timestamp) }}</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Security Settings -->
          <div class="card">
            <div class="card-header">
              <h5 class="mb-0">Security & Privacy</h5>
            </div>
            <div class="card-body">
              <div class="security-option d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h6 class="mb-1">Two-Factor Authentication</h6>
                  <small class="text-muted">Add an extra layer of security to your account</small>
                </div>
                <div class="form-check form-switch">
                  <input 
                    v-model="securitySettings.twoFactor" 
                    class="form-check-input" 
                    type="checkbox" 
                    id="twoFactor"
                  >
                  <label class="form-check-label" for="twoFactor"></label>
                </div>
              </div>
              
              <div class="security-option d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h6 class="mb-1">Email Notifications</h6>
                  <small class="text-muted">Receive updates about your bids and tenders</small>
                </div>
                <div class="form-check form-switch">
                  <input 
                    v-model="securitySettings.emailNotifications" 
                    class="form-check-input" 
                    type="checkbox" 
                    id="emailNotifications"
                  >
                  <label class="form-check-label" for="emailNotifications"></label>
                </div>
              </div>
              
              <div class="security-option d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="mb-1">Public Profile</h6>
                  <small class="text-muted">Make your profile visible to other users</small>
                </div>
                <div class="form-check form-switch">
                  <input 
                    v-model="securitySettings.publicProfile" 
                    class="form-check-input" 
                    type="checkbox" 
                    id="publicProfile"
                  >
                  <label class="form-check-label" for="publicProfile"></label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, computed, onMounted } from 'vue'
import { useUserStore } from '../stores/userStore'
import { useTenderStore } from '../stores/tenderStore'
import { format } from 'date-fns'
import { useToast } from 'vue-toastification'

export default {
  name: 'UserProfile',
  setup() {
    const userStore = useUserStore()
    const tenderStore = useTenderStore()
    const toast = useToast()
    
    const isUpdating = ref(false)
    const recentActivity = ref([])
    
    const profileForm = reactive({
      name: '',
      email: '',
      company: '',
      phone: '',
      country: '',
      role: 'vendor',
      bio: ''
    })
    
    const securitySettings = reactive({
      twoFactor: false,
      emailNotifications: true,
      publicProfile: false
    })
    
    const userStats = computed(() => ({
      totalBids: 5,
      wonContracts: 2,
      successRate: 40
    }))
    
    const formatAddress = (address) => {
      if (!address) return ''
      return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`
    }
    
    const formatDate = (date) => {
      return format(new Date(date), 'MMM dd, yyyy HH:mm')
    }
    
    const getActivityIcon = (type) => {
      const icons = {
        bid: 'fas fa-hand-paper',
        tender: 'fas fa-file-alt',
        award: 'fas fa-trophy',
        payment: 'fas fa-dollar-sign'
      }
      return icons[type] || 'fas fa-info-circle'
    }
    
    const connectWallet = async () => {
      try {
        await userStore.connectWallet()
        toast.success('Wallet connected successfully!')
        loadProfileData()
      } catch (error) {
        toast.error('Failed to connect wallet: ' + error.message)
      }
    }
    
    const disconnectWallet = async () => {
      try {
        await userStore.disconnectWallet()
        toast.success('Wallet disconnected')
      } catch (error) {
        toast.error('Failed to disconnect wallet: ' + error.message)
      }
    }
    
    const refreshProfile = async () => {
      try {
        await userStore.checkWalletConnection()
        loadProfileData()
        toast.success('Profile refreshed')
      } catch (error) {
        toast.error('Failed to refresh profile: ' + error.message)
      }
    }
    
    const copyAddress = async () => {
      try {
        await navigator.clipboard.writeText(userStore.user.address)
        toast.success('Address copied to clipboard')
      } catch (error) {
        toast.error('Failed to copy address')
      }
    }
    
    const updateProfile = async () => {
      try {
        isUpdating.value = true
        
        // Simulate profile update
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // Update user store with new data
        if (userStore.user) {
          userStore.user.name = profileForm.name
          userStore.user.role = profileForm.role
        }
        
        toast.success('Profile updated successfully!')
      } catch (error) {
        toast.error('Failed to update profile: ' + error.message)
      } finally {
        isUpdating.value = false
      }
    }
    
    const resetForm = () => {
      loadProfileData()
      toast.info('Form reset')
    }
    
    const loadProfileData = () => {
      if (userStore.user) {
        profileForm.name = userStore.user.name || ''
        profileForm.email = userStore.user.email || ''
        profileForm.company = userStore.user.company || ''
        profileForm.phone = userStore.user.phone || ''
        profileForm.country = userStore.user.country || ''
        profileForm.role = userStore.user.role || 'vendor'
        profileForm.bio = userStore.user.bio || ''
      }
    }
    
    const loadRecentActivity = () => {
      // Mock recent activity data
      recentActivity.value = [
        {
          id: 1,
          type: 'bid',
          title: 'Bid Submitted',
          description: 'Submitted bid for "Cloud Infrastructure Setup"',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
        },
        {
          id: 2,
          type: 'tender',
          title: 'Tender Viewed',
          description: 'Viewed tender "Office Building Construction"',
          timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000) // 5 hours ago
        },
        {
          id: 3,
          type: 'award',
          title: 'Contract Awarded',
          description: 'Won contract for "Website Development Project"',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day ago
        }
      ]
    }
    
    onMounted(() => {
      loadProfileData()
      loadRecentActivity()
    })
    
    return {
      userStore,
      isUpdating,
      recentActivity,
      profileForm,
      securitySettings,
      userStats,
      formatAddress,
      formatDate,
      getActivityIcon,
      connectWallet,
      disconnectWallet,
      refreshProfile,
      copyAddress,
      updateProfile,
      resetForm
    }
  }
}
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background-color: #f8f9fa;
}

.profile-avatar {
  display: flex;
  justify-content: center;
}

.avatar-circle {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  color: white;
}

.wallet-address {
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
  background: #f8f9fa;
  padding: 0.5rem;
  border-radius: 0.25rem;
  word-break: break-all;
}

.wallet-balance {
  font-weight: 600;
  color: #28a745;
}

.network-info .badge {
  font-size: 0.8rem;
}

.stat-item {
  padding: 0.25rem 0;
}

.activity-item:last-child {
  border-bottom: none !important;
  margin-bottom: 0 !important;
  padding-bottom: 0 !important;
}

.activity-icon {
  width: 40px;
  text-align: center;
  font-size: 1.2rem;
}

.security-option {
  padding: 1rem 0;
  border-bottom: 1px solid #dee2e6;
}

.security-option:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.form-check-input:checked {
  background-color: #0d6efd;
  border-color: #0d6efd;
}

.card {
  border: none;
  box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
  border-radius: 0.5rem;
}

.card-header {
  background-color: #fff;
  border-bottom: 1px solid #dee2e6;
}

@media (max-width: 768px) {
  .profile-page .container {
    padding-left: 1rem;
    padding-right: 1rem;
  }
  
  .avatar-circle {
    width: 60px;
    height: 60px;
    font-size: 1.5rem;
  }
}
</style>
