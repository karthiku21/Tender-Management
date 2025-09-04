<template>
  <div class="my-bids">
    <div class="container-fluid py-4">
      <!-- Page Header -->
      <div class="row mb-4">
        <div class="col-12">
          <h1 class="display-6 fw-bold">My Bids</h1>
          <p class="text-muted">Track your submitted bids and their status</p>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="row g-4 mb-4">
        <div class="col-md-3">
          <div class="stats-card">
            <div class="stats-icon">
              <i class="fas fa-paper-plane"></i>
            </div>
            <h3 class="stats-value">{{ stats.total }}</h3>
            <p class="stats-label">Total Bids</p>
          </div>
        </div>
        
        <div class="col-md-3">
          <div class="stats-card">
            <div class="stats-icon">
              <i class="fas fa-clock"></i>
            </div>
            <h3 class="stats-value">{{ stats.pending }}</h3>
            <p class="stats-label">Pending</p>
          </div>
        </div>
        
        <div class="col-md-3">
          <div class="stats-card">
            <div class="stats-icon">
              <i class="fas fa-trophy"></i>
            </div>
            <h3 class="stats-value">{{ stats.accepted }}</h3>
            <p class="stats-label">Accepted</p>
          </div>
        </div>
        
        <div class="col-md-3">
          <div class="stats-card">
            <div class="stats-icon">
              <i class="fas fa-percentage"></i>
            </div>
            <h3 class="stats-value">{{ winRate }}%</h3>
            <p class="stats-label">Win Rate</p>
          </div>
        </div>
      </div>

      <!-- Filter Options -->
      <div class="row mb-4">
        <div class="col-md-4">
          <div class="card">
            <div class="card-body">
              <h6 class="card-title">Filter Bids</h6>
              <select v-model="filterStatus" class="form-select">
                <option value="">All Statuses</option>
                <option value="submitted">Submitted</option>
                <option value="under_review">Under Review</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Bids List -->
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header">
              <h5 class="mb-0">My Submitted Bids</h5>
            </div>
            <div class="card-body">
              <div v-if="filteredBids.length === 0" class="text-center py-4">
                <i class="fas fa-inbox fa-3x text-muted mb-3"></i>
                <h5 class="text-muted">No bids found</h5>
                <p class="text-muted">You haven't submitted any bids yet or no bids match your filter.</p>
                <router-link to="/tenders" class="btn btn-primary">
                  <i class="fas fa-search me-2"></i>Browse Tenders
                </router-link>
              </div>
              
              <div v-else class="table-responsive">
                <table class="table table-hover">
                  <thead>
                    <tr>
                      <th>Tender</th>
                      <th>My Bid Amount</th>
                      <th>Timeline</th>
                      <th>Submitted</th>
                      <th>Status</th>
                      <th>Score</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="bid in filteredBids" :key="bid.id">
                      <td>
                        <div>
                          <router-link :to="`/tender/${bid.tenderId}`" class="text-decoration-none">
                            <strong>{{ bid.tenderTitle }}</strong>
                          </router-link>
                          <br>
                          <small class="text-muted">ID: {{ bid.tenderId }}</small>
                        </div>
                      </td>
                      <td>
                        <strong class="text-success">${{ formatCurrency(bid.bidAmount) }}</strong>
                      </td>
                      <td>{{ bid.proposedTimeline }}</td>
                      <td>{{ formatDate(bid.submissionDate) }}</td>
                      <td>
                        <span :class="`badge bg-${getStatusColor(bid.status)} status-badge`">
                          {{ formatStatus(bid.status) }}
                        </span>
                      </td>
                      <td>
                        <div v-if="bid.overallScore">
                          <span :class="`badge bg-${getScoreColor(bid.overallScore)} score-badge`">
                            {{ bid.overallScore }}%
                          </span>
                        </div>
                        <span v-else class="text-muted">-</span>
                      </td>
                      <td>
                        <div class="btn-group btn-group-sm">
                          <button 
                            @click="viewBidDetails(bid)" 
                            class="btn btn-outline-primary"
                            title="View Details">
                            <i class="fas fa-eye"></i>
                          </button>
                          <router-link 
                            :to="`/tender/${bid.tenderId}`" 
                            class="btn btn-outline-secondary"
                            title="View Tender">
                            <i class="fas fa-file-contract"></i>
                          </router-link>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Bid Details Modal -->
      <div class="modal fade" id="bidDetailsModal" tabindex="-1">
        <div class="modal-dialog modal-lg">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">Bid Details</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body" v-if="selectedBid">
              <div class="row">
                <div class="col-md-6">
                  <h6 class="text-primary">Bid Information</h6>
                  <table class="table table-sm">
                    <tr>
                      <td><strong>Bid ID:</strong></td>
                      <td><code>{{ selectedBid.id }}</code></td>
                    </tr>
                    <tr>
                      <td><strong>Amount:</strong></td>
                      <td class="text-success"><strong>${{ formatCurrency(selectedBid.bidAmount) }}</strong></td>
                    </tr>
                    <tr>
                      <td><strong>Timeline:</strong></td>
                      <td>{{ selectedBid.proposedTimeline }}</td>
                    </tr>
                    <tr>
                      <td><strong>Status:</strong></td>
                      <td>
                        <span :class="`badge bg-${getStatusColor(selectedBid.status)}`">
                          {{ formatStatus(selectedBid.status) }}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Submitted:</strong></td>
                      <td>{{ formatDate(selectedBid.submissionDate) }}</td>
                    </tr>
                  </table>
                </div>
                <div class="col-md-6">
                  <h6 class="text-primary">Evaluation</h6>
                  <table class="table table-sm">
                    <tr>
                      <td><strong>Technical Score:</strong></td>
                      <td>
                        <span v-if="selectedBid.technicalScore" :class="`badge bg-${getScoreColor(selectedBid.technicalScore)}`">
                          {{ selectedBid.technicalScore }}%
                        </span>
                        <span v-else class="text-muted">Not evaluated</span>
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Financial Score:</strong></td>
                      <td>
                        <span v-if="selectedBid.financialScore" :class="`badge bg-${getScoreColor(selectedBid.financialScore)}`">
                          {{ selectedBid.financialScore }}%
                        </span>
                        <span v-else class="text-muted">Not evaluated</span>
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Overall Score:</strong></td>
                      <td>
                        <span v-if="selectedBid.overallScore" :class="`badge bg-${getScoreColor(selectedBid.overallScore)} fs-6`">
                          {{ selectedBid.overallScore }}%
                        </span>
                        <span v-else class="text-muted">Not evaluated</span>
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Evaluated:</strong></td>
                      <td>
                        {{ selectedBid.evaluatedAt ? formatDate(selectedBid.evaluatedAt) : 'Not evaluated' }}
                      </td>
                    </tr>
                  </table>
                </div>
              </div>
              
              <div class="row mt-3">
                <div class="col-12">
                  <h6 class="text-primary">Tender Information</h6>
                  <p><strong>Title:</strong> {{ selectedBid.tenderTitle }}</p>
                  <router-link :to="`/tender/${selectedBid.tenderId}`" class="btn btn-outline-primary btn-sm">
                    <i class="fas fa-external-link-alt me-1"></i>View Full Tender
                  </router-link>
                </div>
              </div>
              
              <div class="row mt-3" v-if="selectedBid.notes">
                <div class="col-12">
                  <h6 class="text-primary">Evaluation Notes</h6>
                  <div class="alert alert-info">
                    <i class="fas fa-info-circle me-2"></i>
                    {{ selectedBid.notes }}
                  </div>
                </div>
              </div>

              <div class="row mt-3" v-if="selectedBid.rejectionReason">
                <div class="col-12">
                  <h6 class="text-danger">Rejection Reason</h6>
                  <div class="alert alert-danger">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    {{ selectedBid.rejectionReason }}
                  </div>
                </div>
              </div>

              <div class="row mt-3" v-if="selectedBid.documents && selectedBid.documents.length">
                <div class="col-12">
                  <h6 class="text-primary">Submitted Documents</h6>
                  <ul class="list-unstyled">
                    <li v-for="doc in selectedBid.documents" :key="doc" class="mb-2">
                      <i class="fas fa-file-pdf text-danger me-2"></i>
                      <strong>{{ doc }}</strong>
                      <span class="badge bg-success ms-2">Submitted</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
              <router-link 
                v-if="selectedBid" 
                :to="`/tender/${selectedBid.tenderId}`" 
                class="btn btn-primary"
                data-bs-dismiss="modal">
                View Tender
              </router-link>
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
import { format } from 'date-fns'

export default {
  name: 'MyBids',
  setup() {
    const tenderStore = useTenderStore()
    const userStore = useUserStore()
    const toast = useToast()

    const filterStatus = ref('')
    const selectedBid = ref(null)

    const myBids = computed(() => {
      if (!userStore.user) {
        console.log('MyBids - No user connected')
        return []
      }
      console.log('MyBids - Computing bids for user:', userStore.user.address)
      console.log('MyBids - All available bids:', tenderStore.allBids)
      const filtered = tenderStore.allBids.filter(bid => bid.vendorAddress === userStore.user.address)
      console.log('MyBids - Filtered bids:', filtered)
      return filtered
    })

    const filteredBids = computed(() => {
      let bids = myBids.value
      
      if (filterStatus.value) {
        bids = bids.filter(bid => bid.status === filterStatus.value)
      }
      
      return bids.sort((a, b) => new Date(b.submissionDate) - new Date(a.submissionDate))
    })

    const stats = computed(() => ({
      total: myBids.value.length,
      pending: myBids.value.filter(bid => bid.status === 'submitted' || bid.status === 'under_review').length,
      accepted: myBids.value.filter(bid => bid.status === 'accepted').length,
      rejected: myBids.value.filter(bid => bid.status === 'rejected').length
    }))

    const winRate = computed(() => {
      const total = stats.value.total
      if (total === 0) return 0
      return Math.round((stats.value.accepted / total) * 100)
    })

    const formatCurrency = (value) => {
      return new Intl.NumberFormat('en-US').format(value)
    }

    const formatDate = (date) => {
      return format(new Date(date), 'MMM dd, yyyy HH:mm')
    }

    const formatStatus = (status) => {
      return status.replace('_', ' ').toUpperCase()
    }

    const getStatusColor = (status) => {
      const colors = {
        submitted: 'primary',
        under_review: 'warning',
        accepted: 'success',
        rejected: 'danger'
      }
      return colors[status] || 'secondary'
    }

    const getScoreColor = (score) => {
      if (score >= 80) return 'success'
      if (score >= 60) return 'warning'
      return 'danger'
    }

    const viewBidDetails = (bid) => {
      selectedBid.value = bid
      const modal = new bootstrap.Modal(document.getElementById('bidDetailsModal'))
      modal.show()
    }

    const refreshBids = async () => {
      console.log('Refreshing bids...')
      try {
        await Promise.all([
          tenderStore.fetchTenders(),
          tenderStore.fetchBids()
        ])
        
        console.log('MyBids - After refresh, all bids:', tenderStore.allBids)
        console.log('MyBids - After refresh, user address:', userStore.user?.address)
        console.log('MyBids - After refresh, filtered bids:', myBids.value)
        
        toast.info('Bids refreshed successfully')
      } catch (error) {
        console.error('Failed to refresh bids:', error)
        toast.error('Failed to refresh bids')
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
        
        console.log('MyBids - All bids:', tenderStore.allBids)
        console.log('MyBids - User address:', userStore.user.address)
        console.log('MyBids - Filtered bids:', myBids.value)
      } catch (error) {
        console.error('Failed to load bids:', error)
        toast.error('Failed to load your bids')
      }
    })

    return {
      filterStatus,
      selectedBid,
      filteredBids,
      stats,
      winRate,
      formatCurrency,
      formatDate,
      formatStatus,
      getStatusColor,
      getScoreColor,
      viewBidDetails,
      refreshBids
    }
  }
}
</script>

<style scoped>
.my-bids {
  background-color: #f8f9fa;
  min-height: 100vh;
}

.stats-card {
  background: white;
  border-radius: 10px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  text-align: center;
  position: relative;
  overflow: hidden;
}

.stats-icon {
  font-size: 2rem;
  color: #007bff;
  margin-bottom: 1rem;
}

.stats-value {
  font-size: 2rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
  color: #2c3e50;
}

.stats-label {
  font-size: 0.875rem;
  color: #6c757d;
  margin-bottom: 0;
  text-transform: uppercase;
  font-weight: 500;
}

.table th {
  border-top: none;
  font-weight: 600;
  color: #495057;
}

.btn-group-sm > .btn {
  padding: 0.25rem 0.5rem;
}

.status-badge {
  font-size: 0.75rem;
}

.score-badge {
  font-size: 0.75rem;
}

code {
  background-color: #f8f9fa;
  color: #e83e8c;
  padding: 0.2rem 0.4rem;
  border-radius: 0.25rem;
}
</style>
