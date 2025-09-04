<template>
  <div class="admin-bid-view">
    <div class="container mt-4">
      <!-- Header -->
      <div class="row mb-4">
        <div class="col-12">
          <div class="card bg-info text-white">
            <div class="card-body">
              <h4 class="mb-0">
                <i class="bi bi-eye"></i> All Bid Submissions
                <span class="badge bg-light text-dark ms-2">Admin View</span>
              </h4>
              <p class="mb-0">Monitor and review all vendor bid submissions</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Bid Statistics -->
      <div class="row mb-4">
        <div class="col-md-3">
          <div class="card text-center">
            <div class="card-body">
              <h3 class="text-primary">{{ totalBids }}</h3>
              <p class="text-muted mb-0">Total Bids</p>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card text-center">
            <div class="card-body">
              <h3 class="text-success">{{ pendingBids }}</h3>
              <p class="text-muted mb-0">Pending Review</p>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card text-center">
            <div class="card-body">
              <h3 class="text-warning">{{ uniqueVendors }}</h3>
              <p class="text-muted mb-0">Active Vendors</p>
            </div>
          </div>
        </div>
        <div class="col-md-3">
          <div class="card text-center">
            <div class="card-body">
              <h3 class="text-info">{{ activeTenders }}</h3>
              <p class="text-muted mb-0">Active Tenders</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="row mb-4">
        <div class="col-md-4">
          <select class="form-select" v-model="selectedTender">
            <option value="">All Tenders</option>
            <option v-for="tender in tenderStore.allTenders" :key="tender.id" :value="tender.id">
              {{ tender.title }}
            </option>
          </select>
        </div>
        <div class="col-md-4">
          <select class="form-select" v-model="statusFilter">
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="reviewed">Reviewed</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <div class="col-md-4">
          <input 
            type="text" 
            class="form-control" 
            v-model="searchQuery" 
            placeholder="Search by vendor address or company..."
          >
        </div>
      </div>

      <!-- Bids Table -->
      <div class="row">
        <div class="col-12">
          <div class="card shadow">
            <div class="card-header">
              <h5 class="mb-0">
                <i class="bi bi-table"></i> Bid Submissions
              </h5>
            </div>
            <div class="card-body">
              <div v-if="filteredBids.length === 0" class="text-center py-5">
                <i class="bi bi-inbox display-4 text-muted"></i>
                <h5 class="text-muted mt-3">No bids found</h5>
                <p class="text-muted">No bid submissions match your current filters.</p>
              </div>
              
              <div v-else class="table-responsive">
                <table class="table table-hover">
                  <thead class="table-dark">
                    <tr>
                      <th>Bid ID</th>
                      <th>Tender</th>
                      <th>Vendor Details</th>
                      <th>Bid Amount</th>
                      <th>Company Info</th>
                      <th>Submitted</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="bid in paginatedBids" :key="bid.id" class="bid-row">
                      <td>
                        <code class="text-primary">#{{ bid.id.substring(0, 8) }}...</code>
                      </td>
                      <td>
                        <strong>{{ getTenderTitle(bid.tenderId) }}</strong>
                        <br>
                        <small class="text-muted">ID: {{ bid.tenderId.substring(0, 8) }}...</small>
                      </td>
                      <td>
                        <div>
                          <strong>{{ bid.vendorAddress.substring(0, 6) }}...{{ bid.vendorAddress.substring(-4) }}</strong>
                          <br>
                          <small class="text-muted">
                            <i class="bi bi-wallet2"></i> Wallet Address
                          </small>
                        </div>
                      </td>
                      <td>
                        <span class="badge bg-success fs-6">
                          {{ bid.bidAmount }} ETH
                        </span>
                      </td>
                      <td>
                        <div>
                          <strong>{{ bid.companyName }}</strong>
                          <br>
                          <small class="text-muted">{{ bid.contactEmail }}</small>
                          <br>
                          <small class="text-muted">{{ bid.contactPhone }}</small>
                        </div>
                      </td>
                      <td>
                        <small>{{ formatDate(bid.submittedAt) }}</small>
                      </td>
                      <td>
                        <span 
                          :class="getStatusBadgeClass(bid.status)"
                          class="badge"
                        >
                          {{ bid.status || 'pending' }}
                        </span>
                      </td>
                      <td>
                        <div class="btn-group btn-group-sm">
                          <button 
                            class="btn btn-outline-primary btn-sm"
                            @click="viewBidDetails(bid)"
                            data-bs-toggle="modal" 
                            data-bs-target="#bidDetailsModal"
                          >
                            <i class="bi bi-eye"></i>
                          </button>
                          <button 
                            class="btn btn-outline-success btn-sm"
                            @click="acceptBid(bid)"
                          >
                            <i class="bi bi-check"></i>
                          </button>
                          <button 
                            class="btn btn-outline-danger btn-sm"
                            @click="rejectBid(bid)"
                          >
                            <i class="bi bi-x"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Pagination -->
              <nav v-if="totalPages > 1" aria-label="Bids pagination">
                <ul class="pagination justify-content-center mt-4">
                  <li class="page-item" :class="{ disabled: currentPage === 1 }">
                    <button class="page-link" @click="currentPage--" :disabled="currentPage === 1">
                      Previous
                    </button>
                  </li>
                  <li 
                    v-for="page in totalPages" 
                    :key="page" 
                    class="page-item" 
                    :class="{ active: currentPage === page }"
                  >
                    <button class="page-link" @click="currentPage = page">
                      {{ page }}
                    </button>
                  </li>
                  <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                    <button class="page-link" @click="currentPage++" :disabled="currentPage === totalPages">
                      Next
                    </button>
                  </li>
                </ul>
              </nav>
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
            <h5 class="modal-title">
              <i class="bi bi-file-text"></i> Bid Details
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body" v-if="selectedBid">
            <div class="row">
              <div class="col-md-6">
                <h6>Vendor Information</h6>
                <p><strong>Company:</strong> {{ selectedBid.companyName }}</p>
                <p><strong>Address:</strong> {{ selectedBid.vendorAddress }}</p>
                <p><strong>Email:</strong> {{ selectedBid.contactEmail }}</p>
                <p><strong>Phone:</strong> {{ selectedBid.contactPhone }}</p>
                <p><strong>Experience:</strong> {{ selectedBid.experience }} years</p>
              </div>
              <div class="col-md-6">
                <h6>Bid Information</h6>
                <p><strong>Bid Amount:</strong> {{ selectedBid.bidAmount }} ETH</p>
                <p><strong>Delivery Time:</strong> {{ selectedBid.deliveryTime }} days</p>
                <p><strong>Submitted:</strong> {{ formatDate(selectedBid.submittedAt) }}</p>
                <p><strong>Status:</strong> 
                  <span :class="getStatusBadgeClass(selectedBid.status)" class="badge">
                    {{ selectedBid.status || 'pending' }}
                  </span>
                </p>
              </div>
            </div>
            <hr>
            <h6>Project Proposal</h6>
            <div class="bg-light p-3 rounded">
              <p>{{ selectedBid.proposal }}</p>
            </div>
            <hr>
            <h6>Technical Approach</h6>
            <div class="bg-light p-3 rounded">
              <p>{{ selectedBid.technicalApproach || 'Not provided' }}</p>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
              Close
            </button>
            <button type="button" class="btn btn-success" @click="acceptBid(selectedBid)" data-bs-dismiss="modal">
              <i class="bi bi-check"></i> Accept Bid
            </button>
            <button type="button" class="btn btn-danger" @click="rejectBid(selectedBid)" data-bs-dismiss="modal">
              <i class="bi bi-x"></i> Reject Bid
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTenderStore } from '../stores/tenderStore'
import { useUserStore } from '../stores/userStore'

export default {
  name: 'AdminBidView',
  setup() {
    const router = useRouter()
    const tenderStore = useTenderStore()
    const userStore = useUserStore()
    
    const selectedTender = ref('')
    const statusFilter = ref('')
    const searchQuery = ref('')
    const currentPage = ref(1)
    const bidsPerPage = 10
    const selectedBid = ref(null)
    
    const totalBids = computed(() => tenderStore.allBids.length)
    
    const pendingBids = computed(() => 
      tenderStore.allBids.filter(bid => !bid.status || bid.status === 'pending').length
    )
    
    const uniqueVendors = computed(() => {
      const vendors = new Set(tenderStore.allBids.map(bid => bid.vendorAddress))
      return vendors.size
    })
    
    const activeTenders = computed(() => 
      tenderStore.allTenders.filter(tender => tender.status === 'active').length
    )
    
    const filteredBids = computed(() => {
      let bids = [...tenderStore.allBids]
      
      if (selectedTender.value) {
        bids = bids.filter(bid => bid.tenderId === selectedTender.value)
      }
      
      if (statusFilter.value) {
        bids = bids.filter(bid => (bid.status || 'pending') === statusFilter.value)
      }
      
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        bids = bids.filter(bid => 
          bid.vendorAddress.toLowerCase().includes(query) ||
          bid.companyName.toLowerCase().includes(query) ||
          bid.contactEmail.toLowerCase().includes(query)
        )
      }
      
      return bids.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
    })
    
    const totalPages = computed(() => Math.ceil(filteredBids.value.length / bidsPerPage))
    
    const paginatedBids = computed(() => {
      const start = (currentPage.value - 1) * bidsPerPage
      const end = start + bidsPerPage
      return filteredBids.value.slice(start, end)
    })
    
    const getTenderTitle = (tenderId) => {
      const tender = tenderStore.allTenders.find(t => t.id === tenderId)
      return tender ? tender.title : 'Unknown Tender'
    }
    
    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString()
    }
    
    const getStatusBadgeClass = (status) => {
      const statusClasses = {
        pending: 'bg-warning',
        reviewed: 'bg-info',
        accepted: 'bg-success',
        rejected: 'bg-danger'
      }
      return statusClasses[status] || 'bg-warning'
    }
    
    const viewBidDetails = (bid) => {
      selectedBid.value = bid
    }
    
    const acceptBid = (bid) => {
      bid.status = 'accepted'
      tenderStore.saveToStorage()
      console.log('Bid accepted:', bid.id)
      alert(`Bid from ${bid.companyName} has been accepted!`)
    }
    
    const rejectBid = (bid) => {
      bid.status = 'rejected'
      tenderStore.saveToStorage()
      console.log('Bid rejected:', bid.id)
      alert(`Bid from ${bid.companyName} has been rejected.`)
    }
    
    onMounted(async () => {
      console.log('AdminBidView mounted - checking admin status:', userStore.isAdmin)
      
      // Check for admin session first
      userStore.checkAdminSession()
      
      // Check admin access
      if (!userStore.isAdmin) {
        console.warn('AdminBidView: User is not admin, redirecting to login')
        // Redirect to admin login
        router.push('/admin-login')
        return
      }
      
      console.log('AdminBidView: Admin access confirmed')
      
      // Load data and initialize sample data if needed
      await tenderStore.loadFromStorage()
      
      // Force initialization of sample data if still empty
      if (tenderStore.allTenders.length === 0 || tenderStore.allBids.length === 0) {
        console.log('Force initializing sample data...')
        await tenderStore.initializeSampleData()
      }
      
      console.log('AdminBidView: Loaded data - Tenders:', tenderStore.allTenders.length, 'Bids:', tenderStore.allBids.length)
    })
    
    return {
      tenderStore,
      selectedTender,
      statusFilter,
      searchQuery,
      currentPage,
      selectedBid,
      totalBids,
      pendingBids,
      uniqueVendors,
      activeTenders,
      filteredBids,
      totalPages,
      paginatedBids,
      getTenderTitle,
      formatDate,
      getStatusBadgeClass,
      viewBidDetails,
      acceptBid,
      rejectBid
    }
  }
}
</script>

<style scoped>
.admin-bid-view {
  min-height: 100vh;
  background-color: #f8f9fa;
}

.card {
  border: none;
  border-radius: 15px;
}

.bid-row:hover {
  background-color: rgba(0, 123, 255, 0.05);
}

.table th {
  border: none;
  font-weight: 600;
}

.btn-group-sm .btn {
  padding: 0.25rem 0.5rem;
}

code {
  font-size: 0.875em;
}

.badge {
  text-transform: capitalize;
}

.modal-dialog {
  max-width: 800px;
}
</style>
