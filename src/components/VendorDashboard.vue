<template>
  <div class="vendor-dashboard">
    <div class="container-fluid py-4">
      <!-- Page Header -->
      <div class="row mb-4">
        <div class="col-12">
          <h1 class="display-6 fw-bold">Vendor Dashboard</h1>
          <p class="text-muted">Track your bids and discover new tender opportunities</p>
        </div>
      </div>

      <!-- Quick Stats -->
      <div class="row g-4 mb-4">
        <div class="col-md-3">
          <div class="stats-card">
            <div class="stats-icon">
              <i class="fas fa-paper-plane"></i>
            </div>
            <h3 class="stats-value">{{ stats.submittedBids }}</h3>
            <p class="stats-label">Submitted Bids</p>
          </div>
        </div>
        
        <div class="col-md-3">
          <div class="stats-card">
            <div class="stats-icon">
              <i class="fas fa-trophy"></i>
            </div>
            <h3 class="stats-value">{{ stats.wonBids }}</h3>
            <p class="stats-label">Won Bids</p>
          </div>
        </div>
        
        <div class="col-md-3">
          <div class="stats-card">
            <div class="stats-icon">
              <i class="fas fa-clock"></i>
            </div>
            <h3 class="stats-value">{{ stats.pendingBids }}</h3>
            <p class="stats-label">Pending Review</p>
          </div>
        </div>
        
        <div class="col-md-3">
          <div class="stats-card">
            <div class="stats-icon">
              <i class="fas fa-percentage"></i>
            </div>
            <h3 class="stats-value">{{ stats.winRate }}%</h3>
            <p class="stats-label">Win Rate</p>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="row">
        <!-- My Bids -->
        <div class="col-lg-8">
          <div class="card mb-4">
            <div class="card-header">
              <h5 class="mb-0">My Bids</h5>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-hover">
                  <thead>
                    <tr>
                      <th>Tender</th>
                      <th>Bid Amount</th>
                      <th>Submitted</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="bid in myBidsData" :key="bid.id">
                      <td>
                        <router-link :to="`/tender/${bid.tenderId}`" class="text-decoration-none">
                          {{ bid.tenderTitle }}
                        </router-link>
                      </td>
                      <td class="text-success">${{ formatCurrency(bid.bidAmount) }}</td>
                      <td>{{ formatDate(bid.submissionDate) }}</td>
                      <td>
                        <span :class="`bid-status ${bid.status}`">
                          {{ bid.status.replace('_', ' ').toUpperCase() }}
                        </span>
                      </td>
                      <td>
                        <button @click="viewBidDetails(bid)" class="btn btn-sm btn-outline-primary">
                          <i class="fas fa-eye"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <!-- Opportunities -->
        <div class="col-lg-4">
          <div class="card mb-4">
            <div class="card-header d-flex justify-content-between align-items-center">
              <h6 class="mb-0">New Opportunities</h6>
              <router-link to="/tenders" class="btn btn-primary btn-sm">
                View All
              </router-link>
            </div>
            <div class="card-body">
              <div v-for="tender in opportunities" :key="tender.id" class="opportunity-item mb-3">
                <h6 class="mb-1">
                  <router-link :to="`/tender/${tender.id}`" class="text-decoration-none">
                    {{ tender.title }}
                  </router-link>
                </h6>
                <div class="d-flex justify-content-between align-items-center">
                  <small class="text-muted">${{ formatCurrency(tender.estimatedValue) }}</small>
                  <small class="text-muted">{{ getTimeRemaining(tender.deadline) }}</small>
                </div>
              </div>
            </div>
          </div>

          <!-- Profile Completion -->
          <div class="card">
            <div class="card-header">
              <h6 class="mb-0">Profile Completion</h6>
            </div>
            <div class="card-body">
              <div class="progress mb-2">
                <div class="progress-bar" style="width: 75%">75%</div>
              </div>
              <p class="text-muted mb-3">Complete your profile to increase bid success rate</p>
              <button class="btn btn-outline-primary btn-sm">
                <i class="fas fa-user-edit me-1"></i>
                Update Profile
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '../stores/userStore'
import { useTenderStore } from '../stores/tenderStore'
import { useToast } from 'vue-toastification'
import { format, differenceInDays } from 'date-fns'

export default {
  name: 'VendorDashboard',
  setup() {
    const userStore = useUserStore()
    const tenderStore = useTenderStore()
    const toast = useToast()
    
    const myBidsData = computed(() => {
      if (!userStore.user) return []
      return tenderStore.allBids.filter(bid => bid.vendorAddress === userStore.user.address)
    })

    const opportunities = computed(() => {
      return tenderStore.activeTenders.slice(0, 5) // Show top 5 opportunities
    })
    
    const stats = computed(() => {
      const submittedBids = myBidsData.value.length
      const wonBids = myBidsData.value.filter(bid => bid.status === 'accepted').length
      const pendingBids = myBidsData.value.filter(bid => 
        ['submitted', 'under_review'].includes(bid.status)
      ).length
      const winRate = submittedBids > 0 ? Math.round((wonBids / submittedBids) * 100) : 0
      
      return {
        submittedBids,
        wonBids,
        pendingBids,
        winRate
      }
    })

    const formatCurrency = (value) => {
      return new Intl.NumberFormat('en-US').format(value)
    }

    const formatDate = (date) => {
      return format(new Date(date), 'MMM dd, yyyy')
    }

    const getTimeRemaining = (deadline) => {
      const days = differenceInDays(new Date(deadline), new Date())
      if (days > 0) {
        return `${days} days left`
      } else {
        return 'Expired'
      }
    }

    onMounted(async () => {
      if (!userStore.user) {
        toast.error('Please connect your wallet first')
        return
      }

      try {
        await Promise.all([
          tenderStore.fetchTenders(),
          tenderStore.fetchBids()
        ])
      } catch (error) {
        console.error('Failed to load dashboard data:', error)
        toast.error('Failed to load dashboard data')
      }
    })

    const viewBidDetails = (bid) => {
      // Navigate to My Bids page with details
      toast.info('View detailed bid information in My Bids section')
    }

    return {
      stats,
      myBidsData,
      opportunities,
      formatCurrency,
      formatDate,
      getTimeRemaining,
      viewBidDetails
    }
  }
}
</script>

<style scoped>
.vendor-dashboard {
  background-color: #f8f9fa;
  min-height: 100vh;
}

.opportunity-item {
  padding: 0.75rem;
  border: 1px solid #dee2e6;
  border-radius: 0.375rem;
  transition: all 0.3s ease;
}

.opportunity-item:hover {
  background-color: #f8f9fa;
  border-color: var(--bs-primary);
}

.table th {
  border-top: none;
  font-weight: 600;
  color: #495057;
}
</style>
