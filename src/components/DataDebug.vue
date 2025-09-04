<template>
  <div class="container mt-4">
    <div class="card">
      <div class="card-header">
        <h5>Data Storage Debug</h5>
      </div>
      <div class="card-body">
        <div class="row">
          <div class="col-md-6">
            <h6>Storage Contents</h6>
            <p><strong>Tenders in storage:</strong> {{ storedTenders.length }}</p>
            <p><strong>Bids in storage:</strong> {{ storedBids.length }}</p>
            
            <h6 class="mt-3">Store Contents</h6>
            <p><strong>Tenders in store:</strong> {{ tenderStore.tenders.length }}</p>
            <p><strong>Bids in store:</strong> {{ tenderStore.bids.length }}</p>
            
            <h6 class="mt-3">User Info</h6>
            <p v-if="userStore.user"><strong>User Address:</strong> {{ userStore.user.address }}</p>
            <p v-else>No user connected</p>
          </div>
          <div class="col-md-6">
            <h6>Actions</h6>
            <button @click="refreshData" class="btn btn-primary me-2 mb-2">Refresh Data</button>
            <button @click="clearStorage" class="btn btn-danger me-2 mb-2">Clear Storage</button>
            <button @click="viewStorage" class="btn btn-info me-2 mb-2">View Storage</button>
            
            <h6 class="mt-3">Recent Bids</h6>
            <div v-for="bid in tenderStore.bids.slice(-3)" :key="bid.id" class="mb-2">
              <small>{{ bid.id }} - {{ bid.vendorName }} - ${{ bid.bidAmount }}</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useTenderStore } from '../stores/tenderStore'
import { useUserStore } from '../stores/userStore'
import { useToast } from 'vue-toastification'

export default {
  name: 'DataDebug',
  setup() {
    const tenderStore = useTenderStore()
    const userStore = useUserStore()
    const toast = useToast()

    const storedTenders = ref([])
    const storedBids = ref([])

    const loadStorageData = () => {
      try {
        const tenderData = localStorage.getItem('tenderchain_tenders')
        const bidData = localStorage.getItem('tenderchain_bids')
        
        storedTenders.value = tenderData ? JSON.parse(tenderData) : []
        storedBids.value = bidData ? JSON.parse(bidData) : []
      } catch (error) {
        console.error('Failed to load storage data:', error)
      }
    }

    const refreshData = async () => {
      try {
        await Promise.all([
          tenderStore.fetchTenders(),
          tenderStore.fetchBids()
        ])
        loadStorageData()
        toast.success('Data refreshed')
      } catch (error) {
        console.error('Failed to refresh data:', error)
        toast.error('Failed to refresh data')
      }
    }

    const clearStorage = () => {
      tenderStore.clearAllData()
      loadStorageData()
      toast.info('Storage cleared')
    }

    const viewStorage = () => {
      loadStorageData()
      console.log('Stored Tenders:', storedTenders.value)
      console.log('Stored Bids:', storedBids.value)
      toast.info('Check console for storage contents')
    }

    onMounted(() => {
      loadStorageData()
    })

    return {
      tenderStore,
      userStore,
      storedTenders,
      storedBids,
      refreshData,
      clearStorage,
      viewStorage
    }
  }
}
</script>
