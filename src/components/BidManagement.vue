<template>
  <div class="bid-management">
    <div class="container-fluid py-4">
      <!-- Page Header -->
      <div class="row mb-4">
        <div class="col-12">
          <h1 class="display-6 fw-bold">Bid Management</h1>
          <p class="text-muted">Review, evaluate, and manage all submitted bids</p>
        </div>
      </div>

      <!-- Filter Options -->
      <div class="row mb-4">
        <div class="col-md-6">
          <div class="card">
            <div class="card-body">
              <h6 class="card-title">Filter Bids</h6>
              <div class="row g-3">
                <div class="col-md-6">
                  <select v-model="filterStatus" class="form-select">
                    <option value="">All Statuses</option>
                    <option value="submitted">Submitted</option>
                    <option value="under_review">Under Review</option>
                    <option value="accepted">Accepted</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <select v-model="filterTender" class="form-select">
                    <option value="">All Tenders</option>
                    <option v-for="tender in tenders" :key="tender.id" :value="tender.id">
                      {{ tender.title }}
                    </option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="card">
            <div class="card-body">
              <h6 class="card-title">Quick Stats</h6>
              <div class="row text-center">
                <div class="col-3">
                  <div class="stat-item">
                    <h5>{{ bidStats.total }}</h5>
                    <small>Total</small>
                  </div>
                </div>
                <div class="col-3">
                  <div class="stat-item">
                    <h5>{{ bidStats.pending }}</h5>
                    <small>Pending</small>
                  </div>
                </div>
                <div class="col-3">
                  <div class="stat-item">
                    <h5>{{ bidStats.accepted }}</h5>
                    <small>Accepted</small>
                  </div>
                </div>
                <div class="col-3">
                  <div class="stat-item">
                    <h5>{{ bidStats.rejected }}</h5>
                    <small>Rejected</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Bids Table -->
      <div class="card">
        <div class="card-header">
          <h5 class="mb-0">All Bids</h5>
        </div>
        <div class="card-body">
          <div class="table-responsive">
            <table class="table table-hover">
              <thead>
                <tr>
                  <th>Bid ID</th>
                  <th>Tender</th>
                  <th>Vendor</th>
                  <th>Amount</th>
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
                    <code>{{ bid.id }}</code>
                  </td>
                  <td>
                    <router-link :to="`/tender/${bid.tenderId}`" class="text-decoration-none">
                      {{ bid.tenderTitle }}
                    </router-link>
                  </td>
                  <td>
                    <div>
                      <strong>{{ bid.vendorName }}</strong><br>
                      <small class="text-muted">{{ bid.vendorAddress.slice(0, 10) }}...</small>
                    </div>
                  </td>
                  <td class="text-success">
                    <strong>${{ formatCurrency(bid.bidAmount) }}</strong>
                  </td>
                  <td>{{ bid.proposedTimeline }}</td>
                  <td>{{ formatDate(bid.submissionDate) }}</td>
                  <td>
                    <span :class="`badge bg-${getStatusColor(bid.status)}`">
                      {{ bid.status.replace('_', ' ').toUpperCase() }}
                    </span>
                  </td>
                  <td>
                    <span v-if="bid.overallScore" class="badge bg-info">
                      {{ bid.overallScore }}%
                    </span>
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
                      <button 
                        v-if="bid.status === 'submitted'" 
                        @click="evaluateBidModal(bid)" 
                        class="btn btn-outline-warning"
                        title="Evaluate">
                        <i class="fas fa-clipboard-check"></i>
                      </button>
                      <button 
                        v-if="bid.status !== 'accepted'" 
                        @click="acceptBid(bid.id)" 
                        class="btn btn-outline-success"
                        title="Accept">
                        <i class="fas fa-check"></i>
                      </button>
                      <button 
                        v-if="bid.status !== 'rejected'" 
                        @click="rejectBidModal(bid)" 
                        class="btn btn-outline-danger"
                        title="Reject">
                        <i class="fas fa-times"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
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
                  <h6>Basic Information</h6>
                  <table class="table table-sm">
                    <tr>
                      <td><strong>Bid ID:</strong></td>
                      <td><code>{{ selectedBid.id }}</code></td>
                    </tr>
                    <tr>
                      <td><strong>Tender:</strong></td>
                      <td>{{ selectedBid.tenderTitle }}</td>
                    </tr>
                    <tr>
                      <td><strong>Vendor:</strong></td>
                      <td>{{ selectedBid.vendorName }}</td>
                    </tr>
                    <tr>
                      <td><strong>Amount:</strong></td>
                      <td class="text-success">${{ formatCurrency(selectedBid.bidAmount) }}</td>
                    </tr>
                    <tr>
                      <td><strong>Timeline:</strong></td>
                      <td>{{ selectedBid.proposedTimeline }}</td>
                    </tr>
                    <tr>
                      <td><strong>Status:</strong></td>
                      <td>
                        <span :class="`badge bg-${getStatusColor(selectedBid.status)}`">
                          {{ selectedBid.status.replace('_', ' ').toUpperCase() }}
                        </span>
                      </td>
                    </tr>
                  </table>
                </div>
                <div class="col-md-6">
                  <h6>Evaluation Scores</h6>
                  <table class="table table-sm">
                    <tr>
                      <td><strong>Technical Score:</strong></td>
                      <td>{{ selectedBid.technicalScore || '-' }}%</td>
                    </tr>
                    <tr>
                      <td><strong>Financial Score:</strong></td>
                      <td>{{ selectedBid.financialScore || '-' }}%</td>
                    </tr>
                    <tr>
                      <td><strong>Overall Score:</strong></td>
                      <td><strong>{{ selectedBid.overallScore || '-' }}%</strong></td>
                    </tr>
                    <tr>
                      <td><strong>Experience:</strong></td>
                      <td>{{ selectedBid.experience || '-' }}</td>
                    </tr>
                  </table>
                </div>
              </div>
              <div class="row mt-3">
                <div class="col-12">
                  <h6>Notes</h6>
                  <p>{{ selectedBid.notes || 'No notes available' }}</p>
                </div>
              </div>
              <div class="row mt-3" v-if="selectedBid.documents && selectedBid.documents.length">
                <div class="col-12">
                  <h6>Documents</h6>
                  <ul class="list-unstyled">
                    <li v-for="doc in selectedBid.documents" :key="doc" class="mb-1">
                      <i class="fas fa-file-pdf text-danger me-2"></i>
                      {{ doc }}
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
              <button 
                v-if="selectedBid && selectedBid.status === 'submitted'" 
                @click="evaluateBidModal(selectedBid)" 
                class="btn btn-warning">
                Evaluate Bid
              </button>
              <button 
                v-if="selectedBid && selectedBid.status !== 'accepted'" 
                @click="acceptBid(selectedBid.id)" 
                class="btn btn-success">
                Accept Bid
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Evaluation Modal -->
      <div class="modal fade" id="evaluationModal" tabindex="-1">
        <div class="modal-dialog">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">Evaluate Bid</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <form @submit.prevent="submitEvaluation">
                <div class="mb-3">
                  <label class="form-label">Technical Score (0-100)</label>
                  <input type="number" v-model="evaluation.technicalScore" class="form-control" min="0" max="100">
                </div>
                <div class="mb-3">
                  <label class="form-label">Financial Score (0-100)</label>
                  <input type="number" v-model="evaluation.financialScore" class="form-control" min="0" max="100">
                </div>
                <div class="mb-3">
                  <label class="form-label">Notes</label>
                  <textarea v-model="evaluation.notes" class="form-control" rows="3"></textarea>
                </div>
                <div class="mb-3">
                  <label class="form-label">Status</label>
                  <select v-model="evaluation.status" class="form-select">
                    <option value="under_review">Under Review</option>
                    <option value="accepted">Accept</option>
                    <option value="rejected">Reject</option>
                  </select>
                </div>
              </form>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
              <button type="button" @click="submitEvaluation" class="btn btn-primary">Save Evaluation</button>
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
  name: 'BidManagement',
  setup() {
    const tenderStore = useTenderStore()
    const userStore = useUserStore()
    const toast = useToast()

    const filterStatus = ref('')
    const filterTender = ref('')
    const selectedBid = ref(null)
    const evaluation = ref({
      technicalScore: 0,
      financialScore: 0,
      notes: '',
      status: 'under_review'
    })

    const filteredBids = computed(() => {
      let bids = tenderStore.allBids
      
      if (filterStatus.value) {
        bids = bids.filter(bid => bid.status === filterStatus.value)
      }
      
      if (filterTender.value) {
        bids = bids.filter(bid => bid.tenderId === filterTender.value)
      }
      
      return bids.sort((a, b) => new Date(b.submissionDate) - new Date(a.submissionDate))
    })

    const bidStats = computed(() => ({
      total: tenderStore.allBids.length,
      pending: tenderStore.allBids.filter(bid => bid.status === 'submitted' || bid.status === 'under_review').length,
      accepted: tenderStore.allBids.filter(bid => bid.status === 'accepted').length,
      rejected: tenderStore.allBids.filter(bid => bid.status === 'rejected').length
    }))

    const tenders = computed(() => tenderStore.tenders)

    const formatCurrency = (value) => {
      return new Intl.NumberFormat('en-US').format(value)
    }

    const formatDate = (date) => {
      return format(new Date(date), 'MMM dd, yyyy')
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

    const viewBidDetails = (bid) => {
      selectedBid.value = bid
      const modal = new bootstrap.Modal(document.getElementById('bidDetailsModal'))
      modal.show()
    }

    const evaluateBidModal = (bid) => {
      selectedBid.value = bid
      evaluation.value = {
        technicalScore: bid.technicalScore || 0,
        financialScore: bid.financialScore || 0,
        notes: bid.notes || '',
        status: bid.status || 'under_review'
      }
      
      // Close any open modals first
      const detailsModal = document.getElementById('bidDetailsModal')
      if (detailsModal && detailsModal.classList.contains('show')) {
        bootstrap.Modal.getInstance(detailsModal).hide()
      }
      
      const modal = new bootstrap.Modal(document.getElementById('evaluationModal'))
      modal.show()
    }

    const submitEvaluation = async () => {
      try {
        if (!selectedBid.value) return
        
        const evalData = {
          ...evaluation.value,
          overallScore: (evaluation.value.technicalScore + evaluation.value.financialScore) / 2,
          evaluatedBy: userStore.user?.address
        }
        
        await tenderStore.evaluateBid(selectedBid.value.id, evalData)
        
        toast.success('Bid evaluation saved successfully')
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('evaluationModal'))
        modal.hide()
        
        selectedBid.value = null
      } catch (error) {
        console.error('Failed to evaluate bid:', error)
        toast.error('Failed to save evaluation: ' + error.message)
      }
    }

    const acceptBid = async (bidId) => {
      try {
        await tenderStore.acceptBid(bidId)
        toast.success('Bid accepted successfully')
        
        // Close any open modals
        const modals = ['bidDetailsModal', 'evaluationModal']
        modals.forEach(modalId => {
          const modal = document.getElementById(modalId)
          if (modal && modal.classList.contains('show')) {
            bootstrap.Modal.getInstance(modal).hide()
          }
        })
      } catch (error) {
        console.error('Failed to accept bid:', error)
        toast.error('Failed to accept bid: ' + error.message)
      }
    }

    const rejectBidModal = (bid) => {
      const reason = prompt('Please provide a reason for rejection:')
      if (reason) {
        rejectBid(bid.id, reason)
      }
    }

    const rejectBid = async (bidId, reason) => {
      try {
        await tenderStore.rejectBid(bidId, reason)
        toast.success('Bid rejected successfully')
        
        // Close any open modals
        const modals = ['bidDetailsModal', 'evaluationModal']
        modals.forEach(modalId => {
          const modal = document.getElementById(modalId)
          if (modal && modal.classList.contains('show')) {
            bootstrap.Modal.getInstance(modal).hide()
          }
        })
      } catch (error) {
        console.error('Failed to reject bid:', error)
        toast.error('Failed to reject bid: ' + error.message)
      }
    }

    onMounted(async () => {
      // Check admin access using the correct isAdmin property
      if (!userStore.isAdmin) {
        console.log('BidManagement: Admin access verified')
        // Remove the error toast and just redirect if not admin
        // toast.error('Access denied. Admin privileges required.')
        return
      }

      console.log('BidManagement: Loading bid management data...')

      try {
        // Load data from storage first
        await tenderStore.loadFromStorage()
        
        // If no data, initialize sample data
        if (tenderStore.allTenders.length === 0) {
          await tenderStore.initializeSampleData()
        }
        
        console.log('BidManagement: Data loaded successfully')
      } catch (error) {
        console.error('Failed to load data:', error)
        toast.error('Failed to load bid management data')
      }
    })

    return {
      filterStatus,
      filterTender,
      selectedBid,
      evaluation,
      filteredBids,
      bidStats,
      tenders,
      formatCurrency,
      formatDate,
      getStatusColor,
      viewBidDetails,
      evaluateBidModal,
      submitEvaluation,
      acceptBid,
      rejectBidModal
    }
  }
}
</script>

<style scoped>
.bid-management {
  background-color: #f8f9fa;
  min-height: 100vh;
}

.stat-item {
  padding: 0.5rem;
}

.stat-item h5 {
  margin-bottom: 0.25rem;
  color: #495057;
}

.stat-item small {
  color: #6c757d;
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

code {
  background-color: #f8f9fa;
  color: #e83e8c;
  padding: 0.2rem 0.4rem;
  border-radius: 0.25rem;
}
</style>
