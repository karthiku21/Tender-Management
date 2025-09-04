<template>
  <div class="wallet-switcher">
    <!-- Wallet Switcher Dropdown -->
    <div class="dropdown">
      <button 
        class="btn btn-outline-primary dropdown-toggle d-flex align-items-center" 
        type="button" 
        data-bs-toggle="dropdown"
        :disabled="!userStore.isConnected"
      >
        <i class="bi bi-wallet2 me-2"></i>
        <span v-if="userStore.isConnected">
          {{ currentUserDisplay }}
        </span>
        <span v-else>
          Connect Wallet
        </span>
      </button>
      
      <ul class="dropdown-menu dropdown-menu-end wallet-dropdown">
        <!-- Current User Info -->
        <li v-if="userStore.isConnected" class="dropdown-header">
          <div class="current-user-info">
            <div class="d-flex align-items-center">
              <div class="user-avatar me-2">
                <i class="bi bi-person-circle fs-4"></i>
              </div>
              <div>
                <div class="fw-bold">{{ userStore.user?.name }}</div>
                <small class="text-muted">{{ userStore.user?.address.substring(0, 10) }}...</small>
              </div>
            </div>
            <div class="mt-1">
              <span class="badge bg-primary">{{ userStore.user?.balance.substring(0, 6) }} ETH</span>
              <span v-if="userStore.isAdmin" class="badge bg-danger ms-1">Admin</span>
              <span v-else class="badge bg-success ms-1">Vendor</span>
            </div>
          </div>
        </li>
        
        <li v-if="userStore.isConnected"><hr class="dropdown-divider"></li>
        
        <!-- Account Switching Options -->
        <li v-if="userStore.isConnected && availableAccounts.length > 0">
          <h6 class="dropdown-header">Switch Account</h6>
        </li>
        
        <li v-for="(account, index) in availableAccounts" :key="account" class="account-item">
          <a 
            class="dropdown-item d-flex align-items-center" 
            href="#" 
            @click.prevent="switchToAccount(account, index)"
            :class="{ active: account === userStore.user?.address }"
          >
            <div class="account-avatar me-2">
              <i class="bi bi-person-circle"></i>
            </div>
            <div class="flex-grow-1">
              <div class="account-name">
                User #{{ index + 1 }}
                <span v-if="isAdminAccount(account)" class="badge bg-danger ms-1">Admin</span>
                <span v-else class="badge bg-success ms-1">Vendor</span>
              </div>
              <small class="text-muted">{{ account.substring(0, 10) }}...{{ account.substring(-6) }}</small>
            </div>
            <div v-if="account === userStore.user?.address" class="text-success">
              <i class="bi bi-check-circle"></i>
            </div>
          </a>
        </li>
        
        <li v-if="userStore.isConnected"><hr class="dropdown-divider"></li>
        
        <!-- MetaMask Actions -->
        <li>
          <a class="dropdown-item" href="#" @click.prevent="refreshAccounts">
            <i class="bi bi-arrow-clockwise me-2"></i>
            Refresh Accounts
          </a>
        </li>
        
        <li v-if="!userStore.isConnected">
          <a class="dropdown-item" href="#" @click.prevent="connectWallet">
            <i class="bi bi-wallet2 me-2"></i>
            Connect MetaMask
          </a>
        </li>
        
        <li v-if="userStore.isConnected">
          <a class="dropdown-item text-danger" href="#" @click.prevent="disconnectWallet">
            <i class="bi bi-box-arrow-right me-2"></i>
            Disconnect
          </a>
        </li>
        
        <!-- Quick Help -->
        <li><hr class="dropdown-divider"></li>
        <li class="dropdown-header">
          <small class="text-muted">
            <i class="bi bi-info-circle me-1"></i>
            Switch accounts in MetaMask to change users
          </small>
        </li>
      </ul>
    </div>
    
    <!-- Connection Status Indicator -->
    <div v-if="userStore.isConnected" class="connection-indicator ms-2">
      <span class="badge bg-success">
        <i class="bi bi-wifi"></i> Connected
      </span>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import { useUserStore } from '../stores/userStore'

export default {
  name: 'WalletSwitcher',
  setup() {
    const userStore = useUserStore()
    const availableAccounts = ref([])
    const isLoading = ref(false)
    
    // Admin addresses for role identification
    const adminAddresses = [
      '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', // Account #0
      '0x70997970C51812dc3A010C7d01b50e0d17dc79C8'  // Account #1
    ]
    
    const currentUserDisplay = computed(() => {
      if (!userStore.user) return 'Not Connected'
      return `${userStore.user.address.substring(0, 6)}...${userStore.user.address.substring(-4)}`
    })
    
    const isAdminAccount = (address) => {
      return adminAddresses.includes(address)
    }
    
    const connectWallet = async () => {
      try {
        isLoading.value = true
        await userStore.connectWallet()
        await loadAvailableAccounts()
      } catch (error) {
        console.error('Failed to connect wallet:', error)
        alert(error.message)
      } finally {
        isLoading.value = false
      }
    }
    
    const disconnectWallet = () => {
      userStore.logout()
      availableAccounts.value = []
      
      // Clear admin session
      localStorage.removeItem('adminSession')
      userStore.setAdminRole(false)
    }
    
    const loadAvailableAccounts = async () => {
      try {
        if (window.ethereum) {
          const accounts = await window.ethereum.request({ method: 'eth_accounts' })
          availableAccounts.value = accounts
          console.log('Loaded accounts:', accounts)
        }
      } catch (error) {
        console.error('Error loading accounts:', error)
      }
    }
    
    const refreshAccounts = async () => {
      try {
        isLoading.value = true
        
        // Request account access again
        await window.ethereum.request({ method: 'eth_requestAccounts' })
        await loadAvailableAccounts()
        
        console.log('Accounts refreshed')
      } catch (error) {
        console.error('Error refreshing accounts:', error)
        alert('Failed to refresh accounts. Please try again.')
      } finally {
        isLoading.value = false
      }
    }
    
    const switchToAccount = async (accountAddress, index) => {
      try {
        if (accountAddress === userStore.user?.address) {
          return // Already on this account
        }
        
        isLoading.value = true
        
        // Check if it's an admin account
        const isAdmin = isAdminAccount(accountAddress)
        const userType = isAdmin ? 'Admin' : 'Vendor'
        
        // Provide clear switching instructions
        alert(`To switch to ${userType} User #${index + 1}:
        
1. Open MetaMask extension
2. Click on the account dropdown at the top
3. Select account: ${accountAddress.substring(0, 10)}...${accountAddress.substring(-6)}
4. Refresh this page after switching
        
This will change your role to: ${userType}`)
        
        console.log(`Switching to account #${index + 1} (${userType}):`, accountAddress)
        
      } catch (error) {
        console.error('Error switching account:', error)
        alert('Failed to switch account. Please try switching manually in MetaMask.')
      } finally {
        isLoading.value = false
      }
    }
    
    // Watch for account changes in MetaMask
    const setupAccountListener = () => {
      if (window.ethereum) {
        window.ethereum.on('accountsChanged', async (accounts) => {
          console.log('Accounts changed:', accounts)
          if (accounts.length > 0) {
            await loadAvailableAccounts()
            
            // Check if the new account is an admin account
            const newAccount = accounts[0]
            const isAdmin = isAdminAccount(newAccount)
            
            console.log(`Account changed to: ${newAccount} (${isAdmin ? 'Admin' : 'Vendor'})`)
            
            // Only set admin role via wallet if not already set via admin login
            if (isAdmin && !userStore.isAdmin) {
              userStore.setAdminRole(true)
              localStorage.setItem('adminSession', JSON.stringify({
                isAdmin: true,
                loginTime: new Date().toISOString(),
                username: 'admin'
              }))
            } else if (!isAdmin && userStore.isAdmin) {
              // Only remove admin role if it was set via wallet, not login
              const adminSession = localStorage.getItem('adminSession')
              if (adminSession) {
                const session = JSON.parse(adminSession)
                if (session.username !== 'admin') { // Not logged in via admin form
                  userStore.setAdminRole(false)
                  localStorage.removeItem('adminSession')
                }
              }
            }
          } else {
            disconnectWallet()
          }
        })
      }
    }
    
    onMounted(() => {
      // Check for existing admin session
      userStore.checkAdminSession()
      
      // Load accounts if already connected
      if (userStore.isConnected) {
        loadAvailableAccounts()
      }
      
      // Setup MetaMask listeners
      setupAccountListener()
    })
    
    // Watch for connection changes
    watch(() => userStore.isConnected, (isConnected) => {
      if (isConnected) {
        loadAvailableAccounts()
      } else {
        availableAccounts.value = []
      }
    })
    
    return {
      userStore,
      availableAccounts,
      isLoading,
      currentUserDisplay,
      isAdminAccount,
      connectWallet,
      disconnectWallet,
      loadAvailableAccounts,
      refreshAccounts,
      switchToAccount
    }
  }
}
</script>

<style scoped>
.wallet-switcher {
  display: flex;
  align-items: center;
}

.wallet-dropdown {
  min-width: 300px;
  border-radius: 15px;
  border: none;
  box-shadow: 0 10px 30px rgba(0,0,0,0.1);
}

.current-user-info {
  padding: 10px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 10px;
  margin: 5px;
}

.user-avatar, .account-avatar {
  color: #6c757d;
}

.account-item .dropdown-item {
  padding: 10px 15px;
  border-radius: 8px;
  margin: 2px 5px;
  transition: all 0.3s ease;
}

.account-item .dropdown-item:hover {
  background-color: #f8f9fa;
  transform: translateX(5px);
}

.account-item .dropdown-item.active {
  background-color: #e7f3ff;
  border-left: 3px solid #0d6efd;
}

.account-name {
  font-weight: 600;
  font-size: 0.9em;
}

.connection-indicator .badge {
  border-radius: 20px;
  font-size: 0.8em;
}

.dropdown-header small {
  font-size: 0.75em;
  line-height: 1.2;
}

.btn-outline-primary {
  border-radius: 25px;
  padding: 8px 16px;
  font-weight: 500;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}

.connection-indicator .badge {
  animation: pulse 2s infinite;
}
</style>
