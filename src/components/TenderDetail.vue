<template>
  <div class="tender-detail-page">
    <div class="container py-4">
      <!-- Loading State -->
      <div v-if="loading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="text-muted mt-2">Loading tender details...</p>
      </div>

      <!-- Tender Details -->
      <div v-else-if="tender" class="fade-in">
        <!-- Header Section -->
        <div class="row mb-4">
          <div class="col-md-8">
            <nav aria-label="breadcrumb">
              <ol class="breadcrumb">
                <li class="breadcrumb-item">
                  <router-link to="/tenders">Tenders</router-link>
                </li>
                <li class="breadcrumb-item active">{{ tender.title }}</li>
              </ol>
            </nav>
            
            <h1 class="display-6 fw-bold mb-2">{{ tender.title }}</h1>
            <div class="d-flex align-items-center gap-3 mb-3">
              <span class="tender-category">{{ tender.category }}</span>
              <span :class="`status-badge status-${tender.status}`">
                {{ tender.status.toUpperCase() }}
              </span>
              <span class="text-muted">
                <i class="fas fa-eye me-1"></i>
                {{ tender.views || 0 }} views
              </span>
            </div>
          </div>
          
          <div class="col-md-4 text-md-end">
            <div class="action-buttons">
              <button 
                v-if="tender.status === 'open' && userStore.user?.role === 'vendor'" 
                @click="submitBid" 
                class="btn btn-success btn-lg"
              >
                <i class="fas fa-hand-paper me-2"></i>
                Submit Bid
              </button>
              
              <button 
                v-if="canEdit" 
                @click="editTender" 
                class="btn btn-primary"
              >
                <i class="fas fa-edit me-1"></i>
                Edit
              </button>
              
              <div class="dropdown d-inline">
                <button 
                  class="btn btn-outline-secondary dropdown-toggle" 
                  type="button" 
                  data-bs-toggle="dropdown"
                >
                  <i class="fas fa-ellipsis-v"></i>
                </button>
                <ul class="dropdown-menu">
                  <li><a class="dropdown-item" href="#" @click="shareTender">Share</a></li>
                  <li><a class="dropdown-item" href="#" @click="printTender">Print</a></li>
                  <li><a class="dropdown-item" href="#" @click="downloadPDF">Download PDF</a></li>
                  <li v-if="canManage"><hr class="dropdown-divider"></li>
                  <li v-if="canManage">
                    <a class="dropdown-item text-warning" href="#" @click="closeTender">Close Tender</a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <!-- Main Content -->
        <div class="row">
          <!-- Left Column - Main Details -->
          <div class="col-lg-8">
            <!-- Overview Card -->
            <div class="card mb-4">
              <div class="card-header">
                <h5 class="mb-0">
                  <i class="fas fa-info-circle me-2"></i>
                  Tender Overview
                </h5>
              </div>
              <div class="card-body">
                <div class="row mb-3">
                  <div class="col-md-6">
                    <strong>Organization:</strong>
                    <p>{{ tender.organization }}</p>
                  </div>
                  <div class="col-md-6">
                    <strong>Estimated Value:</strong>
                    <p class="text-success fw-bold">${{ formatCurrency(tender.estimatedValue) }}</p>
                  </div>
                </div>
                
                <div class="row mb-3">
                  <div class="col-md-6">
                    <strong>Deadline:</strong>
                    <p>
                      {{ formatDate(tender.deadline) }}
                      <span :class="getDeadlineClass(tender.deadline)">
                        ({{ getTimeRemaining(tender.deadline) }})
                      </span>
                    </p>
                  </div>
                  <div class="col-md-6">
                    <strong>Published:</strong>
                    <p>{{ formatDate(tender.publishDate) }}</p>
                  </div>
                </div>

                <div class="mb-3">
                  <strong>Description:</strong>
                  <div class="mt-2" v-html="formattedDescription"></div>
                </div>

                <!-- Location -->
                <div v-if="tender.location" class="mb-3">
                  <strong>Location:</strong>
                  <p>
                    {{ tender.location.city }}, {{ tender.location.state }}, {{ tender.location.country }}
                  </p>
                </div>

                <!-- Contact Information -->
                <div v-if="tender.contactInfo" class="mb-3">
                  <strong>Contact Information:</strong>
                  <div class="mt-2">
                    <p class="mb-1">
                      <i class="fas fa-user me-2"></i>
                      {{ tender.contactInfo.name }}
                      <span v-if="tender.contactInfo.department" class="text-muted">
                        ({{ tender.contactInfo.department }})
                      </span>
                    </p>
                    <p class="mb-1">
                      <i class="fas fa-envelope me-2"></i>
                      <a :href="`mailto:${tender.contactInfo.email}`">{{ tender.contactInfo.email }}</a>
                    </p>
                    <p v-if="tender.contactInfo.phone" class="mb-0">
                      <i class="fas fa-phone me-2"></i>
                      <a :href="`tel:${tender.contactInfo.phone}`">{{ tender.contactInfo.phone }}</a>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Requirements Card -->
            <div v-if="tender.requirements && tender.requirements.length > 0" class="card mb-4">
              <div class="card-header">
                <h5 class="mb-0">
                  <i class="fas fa-list-check me-2"></i>
                  Requirements
                </h5>
              </div>
              <div class="card-body">
                <div 
                  v-for="(requirement, index) in tender.requirements" 
                  :key="index" 
                  class="requirement-item mb-3"
                >
                  <div class="d-flex align-items-start">
                    <div class="requirement-icon me-3">
                      <i :class="requirement.mandatory ? 'fas fa-star text-warning' : 'far fa-circle text-muted'"></i>
                    </div>
                    <div class="flex-grow-1">
                      <h6 class="fw-bold">{{ requirement.title }}</h6>
                      <p class="text-muted mb-0">{{ requirement.description }}</p>
                      <small v-if="requirement.mandatory" class="text-warning">
                        <i class="fas fa-exclamation-triangle me-1"></i>
                        Mandatory Requirement
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Evaluation Criteria -->
            <div v-if="tender.evaluationCriteria && tender.evaluationCriteria.length > 0" class="card mb-4">
              <div class="card-header">
                <h5 class="mb-0">
                  <i class="fas fa-chart-bar me-2"></i>
                  Evaluation Criteria
                </h5>
              </div>
              <div class="card-body">
                <div class="table-responsive">
                  <table class="table table-borderless">
                    <thead>
                      <tr>
                        <th>Criterion</th>
                        <th>Weight</th>
                        <th>Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(criteria, index) in tender.evaluationCriteria" :key="index">
                        <td class="fw-bold">{{ criteria.criterion }}</td>
                        <td>
                          <span class="badge bg-primary">{{ criteria.weight }}%</span>
                        </td>
                        <td class="text-muted">{{ criteria.description }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <!-- Documents -->
            <div v-if="tender.documents && tender.documents.length > 0" class="card mb-4">
              <div class="card-header">
                <h5 class="mb-0">
                  <i class="fas fa-file-alt me-2"></i>
                  Tender Documents
                </h5>
              </div>
              <div class="card-body">
                <div class="row g-3">
                  <div 
                    v-for="(document, index) in tender.documents" 
                    :key="index" 
                    class="col-md-6"
                  >
                    <div class="document-card border rounded p-3">
                      <div class="d-flex align-items-center">
                        <div class="document-icon me-3">
                          <i :class="getDocumentIcon(document.type)" class="text-primary"></i>
                        </div>
                        <div class="flex-grow-1">
                          <h6 class="mb-1">{{ document.name }}</h6>
                          <small class="text-muted">{{ document.type }}</small>
                        </div>
                        <div>
                          <a 
                            :href="document.url" 
                            class="btn btn-sm btn-outline-primary" 
                            target="_blank"
                          >
                            <i class="fas fa-download"></i>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Bids Summary (for admins) -->
            <div v-if="canViewBids && bids.length > 0" class="card mb-4">
              <div class="card-header">
                <h5 class="mb-0">
                  <i class="fas fa-handshake me-2"></i>
                  Submitted Bids ({{ bids.length }})
                </h5>
              </div>
              <div class="card-body">
                <div class="table-responsive">
                  <table class="table">
                    <thead>
                      <tr>
                        <th>Company</th>
                        <th>Bid Amount</th>
                        <th>Submitted</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="bid in bids" :key="bid.id">
                        <td class="fw-bold">{{ bid.companyName }}</td>
                        <td class="text-success">${{ formatCurrency(bid.bidAmount) }}</td>
                        <td>{{ formatDate(bid.submissionDate) }}</td>
                        <td>
                          <span :class="`bid-status ${bid.status}`">{{ bid.status }}</span>
                        </td>
                        <td>
                          <button 
                            @click="viewBidDetails(bid)" 
                            class="btn btn-sm btn-primary"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Column - Sidebar -->
          <div class="col-lg-4">
            <!-- Quick Stats -->
            <div class="card mb-4">
              <div class="card-header">
                <h6 class="mb-0">Quick Stats</h6>
              </div>
              <div class="card-body">
                <div class="d-flex justify-content-between mb-2">
                  <span>Bids Received:</span>
                  <strong>{{ tender.bidCount || 0 }}</strong>
                </div>
                <div class="d-flex justify-content-between mb-2">
                  <span>Days Remaining:</span>
                  <strong :class="getDeadlineClass(tender.deadline)">
                    {{ getDaysRemaining(tender.deadline) }}
                  </strong>
                </div>
                <div class="d-flex justify-content-between mb-2">
                  <span>Category:</span>
                  <strong>{{ tender.category }}</strong>
                </div>
                <div class="d-flex justify-content-between">
                  <span>Status:</span>
                  <span :class="`status-badge status-${tender.status}`">
                    {{ tender.status.toUpperCase() }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Timeline -->
            <div class="card mb-4">
              <div class="card-header">
                <h6 class="mb-0">Tender Timeline</h6>
              </div>
              <div class="card-body">
                <div class="timeline">
                  <div class="timeline-item">
                    <div class="timeline-content">
                      <h6>Published</h6>
                      <p class="text-muted mb-0">{{ formatDate(tender.publishDate) }}</p>
                    </div>
                  </div>
                  
                  <div v-if="tender.status !== 'open'" class="timeline-item">
                    <div class="timeline-content">
                      <h6>Closed</h6>
                      <p class="text-muted mb-0">{{ formatDate(tender.deadline) }}</p>
                    </div>
                  </div>
                  
                  <div v-if="tender.awardDate" class="timeline-item">
                    <div class="timeline-content">
                      <h6>Awarded</h6>
                      <p class="text-muted mb-0">{{ formatDate(tender.awardDate) }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Blockchain Info -->
            <div v-if="tender.blockchainTxHash" class="card mb-4">
              <div class="card-header">
                <h6 class="mb-0">
                  <i class="fas fa-link me-2"></i>
                  Blockchain
                </h6>
              </div>
              <div class="card-body">
                <div class="mb-2">
                  <small class="text-muted">Transaction Hash:</small>
                  <div class="blockchain-address">
                    {{ tender.blockchainTxHash }}
                  </div>
                </div>
                <div v-if="tender.contractAddress">
                  <small class="text-muted">Contract Address:</small>
                  <div class="blockchain-address">
                    {{ tender.contractAddress }}
                  </div>
                </div>
                <div class="mt-2">
                  <a 
                    :href="`https://etherscan.io/tx/${tender.blockchainTxHash}`" 
                    target="_blank" 
                    class="btn btn-sm btn-outline-primary"
                  >
                    <i class="fas fa-external-link-alt me-1"></i>
                    View on Etherscan
                  </a>
                </div>
              </div>
            </div>

            <!-- Related Tenders -->
            <div v-if="relatedTenders.length > 0" class="card">
              <div class="card-header">
                <h6 class="mb-0">Related Tenders</h6>
              </div>
              <div class="card-body">
                <div 
                  v-for="related in relatedTenders" 
                  :key="related.id" 
                  class="border-bottom pb-2 mb-2"
                >
                  <h6 class="mb-1">
                    <router-link :to="`/tender/${related.id}`" class="text-decoration-none">
                      {{ related.title }}
                    </router-link>
                  </h6>
                  <small class="text-muted">{{ related.category }} • {{ formatDate(related.deadline) }}</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Error State -->
      <div v-else class="text-center py-5">
        <i class="fas fa-exclamation-triangle text-warning" style="font-size: 3rem;"></i>
        <h3 class="text-muted mt-3">Tender Not Found</h3>
        <p class="text-muted">The requested tender could not be found or may have been removed.</p>
        <router-link to="/tenders" class="btn btn-primary">
          <i class="fas fa-arrow-left me-2"></i>
          Back to Tenders
        </router-link>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../stores/userStore'
import { useTenderStore } from '../stores/tenderStore'
import { format, differenceInDays, differenceInHours } from 'date-fns'
import { useToast } from 'vue-toastification'

export default {
  name: 'TenderDetail',
  props: {
    id: {
      type: String,
      required: true
    }
  },
  setup(props) {
    const route = useRoute()
    const router = useRouter()
    const userStore = useUserStore()
    const tenderStore = useTenderStore()
    const toast = useToast()
    
    const loading = ref(true)
    const tender = ref(null)
    const bids = ref([])
    const relatedTenders = ref([])

    const canEdit = computed(() => 
      userStore.user && 
      (userStore.user.role === 'admin' || 
       (tender.value && tender.value.createdBy === userStore.user.address))
    )

    const canManage = computed(() => 
      userStore.user && userStore.user.role === 'admin'
    )

    const canViewBids = computed(() =>
      userStore.user && 
      (userStore.user.role === 'admin' || 
       (tender.value && tender.value.createdBy === userStore.user.address))
    )

    const formattedDescription = computed(() => {
      if (!tender.value) return ''
      return tender.value.description.replace(/\n/g, '<br>')
    })

    const formatDate = (date) => {
      return format(new Date(date), 'MMM dd, yyyy HH:mm')
    }

    const formatCurrency = (value) => {
      return new Intl.NumberFormat('en-US').format(value)
    }

    const getTimeRemaining = (deadline) => {
      const now = new Date()
      const end = new Date(deadline)
      const days = differenceInDays(end, now)
      const hours = differenceInHours(end, now) % 24
      
      if (days > 0) {
        return `${days} days ${hours}h`
      } else if (hours > 0) {
        return `${hours} hours`
      } else {
        return 'Expired'
      }
    }

    const getDaysRemaining = (deadline) => {
      const days = differenceInDays(new Date(deadline), new Date())
      return days > 0 ? days : 0
    }

    const getDeadlineClass = (deadline) => {
      const days = getDaysRemaining(deadline)
      if (days <= 0) return 'text-danger'
      if (days <= 7) return 'text-warning'
      return 'text-success'
    }

    const getDocumentIcon = (type) => {
      const icons = {
        specification: 'fas fa-file-alt',
        terms: 'fas fa-gavel',
        drawing: 'fas fa-drafting-compass',
        other: 'fas fa-file'
      }
      return icons[type] || icons.other
    }

    const submitBid = () => {
      if (!userStore.user) {
        toast.error('Please connect your wallet first')
        return
      }
      router.push(`/submit-bid/${tender.value.id}`)
    }

    const editTender = () => {
      router.push(`/edit-tender/${tender.value.id}`)
    }

    const closeTender = async () => {
      if (confirm('Are you sure you want to close this tender?')) {
        try {
          await tenderStore.updateTender(tender.value.id, { status: 'closed' })
          tender.value.status = 'closed'
          toast.success('Tender closed successfully')
        } catch (error) {
          toast.error('Failed to close tender: ' + error.message)
        }
      }
    }

    const shareTender = () => {
      if (navigator.share) {
        navigator.share({
          title: tender.value.title,
          text: tender.value.description,
          url: window.location.href
        })
      } else {
        navigator.clipboard.writeText(window.location.href)
        toast.success('Link copied to clipboard')
      }
    }

    const printTender = () => {
      window.print()
    }

    const downloadPDF = () => {
      toast.info('PDF download feature coming soon!')
    }

    const viewBidDetails = (bid) => {
      router.push(`/bid/${bid.id}`)
    }

    const loadTenderDetails = async () => {
      try {
        loading.value = true
        
        const tenderId = props.id || route.params.id
        if (!tenderId) {
          throw new Error('No tender ID provided')
        }
        
        const tenderData = await tenderStore.fetchTenderById(tenderId)
        tender.value = tenderData
        
        // Load bids if user can view them
        if (canViewBids.value) {
          bids.value = await tenderStore.getTenderBids(tenderId)
        }
        
        // Load related tenders (same category)
        const searchResults = await tenderStore.searchTenders({
          category: tenderData.category,
          limit: 5
        })
        relatedTenders.value = searchResults.filter(t => t.id !== tenderId)
        
      } catch (error) {
        console.error('Failed to load tender details:', error)
        toast.error('Failed to load tender details: ' + error.message)
        tender.value = null
      } finally {
        loading.value = false
      }
    }

    onMounted(() => {
      loadTenderDetails()
    })

    return {
      loading,
      tender,
      bids,
      relatedTenders,
      userStore,
      canEdit,
      canManage,
      canViewBids,
      formattedDescription,
      formatDate,
      formatCurrency,
      getTimeRemaining,
      getDaysRemaining,
      getDeadlineClass,
      getDocumentIcon,
      submitBid,
      editTender,
      closeTender,
      shareTender,
      printTender,
      downloadPDF,
      viewBidDetails
    }
  }
}
</script>

<style scoped>
.tender-category {
  font-size: 0.75rem;
  padding: 0.25rem 0.75rem;
  background-color: var(--bs-light);
  color: var(--bs-dark);
  border-radius: 50px;
  font-weight: 500;
}

.action-buttons .btn {
  margin-left: 0.5rem;
}

.requirement-item {
  border-left: 3px solid var(--bs-primary);
  padding-left: 1rem;
}

.requirement-icon {
  width: 20px;
  text-align: center;
}

.document-card {
  transition: all 0.3s ease;
}

.document-card:hover {
  background-color: var(--bs-light);
}

.document-icon {
  font-size: 1.5rem;
  width: 40px;
  text-align: center;
}

.bid-status {
  padding: 0.25rem 0.75rem;
  border-radius: 50px;
  font-size: 0.75rem;
  font-weight: 500;
}

.bid-status.submitted {
  background-color: var(--bs-info);
  color: white;
}

.bid-status.under_review {
  background-color: var(--bs-warning);
  color: var(--bs-dark);
}

.bid-status.awarded {
  background-color: var(--bs-success);
  color: white;
}

.bid-status.rejected {
  background-color: var(--bs-danger);
  color: white;
}

@media print {
  .action-buttons,
  .dropdown {
    display: none !important;
  }
}
</style>
