<template>
  <div class="modal fade" id="accountSelectorModal" tabindex="-1" aria-labelledby="accountSelectorModalLabel" aria-hidden="true">
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="accountSelectorModalLabel">
            <i class="bi bi-wallet2 me-2"></i>
            Select User Account
          </h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <p class="text-muted mb-4">Choose which account to connect with:</p>
          
          <div class="account-list">
            <div 
              v-for="(account, index) in hardhatAccounts" 
              :key="account.address" 
              class="account-option p-3 mb-2 border rounded cursor-pointer"
              :class="{ 'border-primary bg-light': selectedAccount === index }"
              @click="selectedAccount = index"
            >
              <div class="d-flex align-items-center">
                <div class="account-avatar me-3">
                  <i class="bi bi-person-circle fs-3" :class="account.isAdmin ? 'text-warning' : 'text-success'"></i>
                </div>
                <div class="flex-grow-1">
                  <div class="fw-bold">
                    {{ account.name }}
                    <span v-if="account.isAdmin" class="badge bg-warning text-dark ms-2">Admin</span>
                    <span v-else class="badge bg-success ms-2">Vendor</span>
                  </div>
                  <div class="text-muted small">{{ account.address }}</div>
                  <div class="text-success small">Balance: {{ account.balance }} ETH</div>
                </div>
                <div v-if="selectedAccount === index" class="text-primary">
                  <i class="bi bi-check-circle fs-4"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
          <button type="button" class="btn btn-primary" @click="connectWithSelectedAccount" :disabled="selectedAccount === null">
            <i class="bi bi-wallet2 me-2"></i>
            Connect Selected Account
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useUserStore } from '../stores/userStore'
import { useToast } from 'vue-toastification'
import { ethers } from 'ethers'

export default {
  name: 'AccountSelector',
  emits: ['accountSelected'],
  setup(props, { emit }) {
    const userStore = useUserStore()
    const toast = useToast()
    const selectedAccount = ref(null)
    const hardhatAccounts = ref([])

    // Hardhat test accounts with roles
    const loadHardhatAccounts = async () => {
      const accounts = [
        { address: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', isAdmin: true, name: 'Admin User #1' },
        { address: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', isAdmin: true, name: 'Admin User #2' },
        { address: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', isAdmin: false, name: 'Vendor User #3' },
        { address: '0x90F79bf6EB2c4f870365E785982E1f101E93b906', isAdmin: false, name: 'Vendor User #4' },
        { address: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65', isAdmin: false, name: 'Vendor User #5' },
        { address: '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc', isAdmin: false, name: 'Vendor User #6' },
      ]

      // Get balances for each account if possible
      try {
        if (window.ethereum) {
          const provider = new ethers.BrowserProvider(window.ethereum)
          
          for (let i = 0; i < accounts.length; i++) {
            try {
              const balance = await provider.getBalance(accounts[i].address)
              accounts[i].balance = parseFloat(ethers.formatEther(balance)).toFixed(2)
            } catch (error) {
              accounts[i].balance = '10000.00' // Default for Hardhat accounts
            }
          }
        } else {
          accounts.forEach(account => {
            account.balance = '10000.00' // Default for Hardhat accounts
          })
        }
      } catch (error) {
        console.warn('Could not fetch balances:', error)
        accounts.forEach(account => {
          account.balance = '10000.00' // Default for Hardhat accounts
        })
      }

      hardhatAccounts.value = accounts
    }

    const connectWithSelectedAccount = async () => {
      if (selectedAccount.value === null) return

      try {
        const account = hardhatAccounts.value[selectedAccount.value]
        
        // Close modal
        const modal = window.bootstrap?.Modal?.getInstance(document.getElementById('accountSelectorModal'))
        if (modal) {
          modal.hide()
        }

        // Connect to the selected account
        await userStore.connectToSpecificAccount(account.address, selectedAccount.value)
        
        toast.success(`Connected as ${account.name}`)
        emit('accountSelected', account)
      } catch (error) {
        console.error('Failed to connect:', error)
        toast.error('Failed to connect to selected account')
      }
    }

    onMounted(async () => {
      await loadHardhatAccounts()
      selectedAccount.value = 0 // Default to first account
    })

    return {
      selectedAccount,
      hardhatAccounts,
      connectWithSelectedAccount
    }
  }
}
</script>

<style scoped>
.account-option {
  transition: all 0.3s ease;
  cursor: pointer;
}

.account-option:hover {
  background-color: #f8f9fa !important;
  border-color: #007bff !important;
}

.account-avatar {
  text-align: center;
}

.cursor-pointer {
  cursor: pointer;
}
</style>
