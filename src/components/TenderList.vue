<template>
  <div class="tender-list-page">
    <div class="container py-4">
      <!-- Page Header -->
      <div class="row mb-4">
        <div class="col-md-8">
          <h1 class="display-6 fw-bold">Available Tenders</h1>
          <p class="text-muted">Browse and participate in active tender opportunities</p>
        </div>
        <div class="col-md-4 text-md-end">
          <router-link 
            v-if="userStore.user?.role === 'admin'" 
            to="/create-tender" 
            class="btn btn-primary"
          >
            <i class="fas fa-plus me-2"></i>
            Create New Tender
          </router-link>
        </div>
      </div>

      <!-- Search and Filters -->
      <div class="row mb-4">
        <div class="col-12">
          <div class="card">
            <div class="card-body">
              <div class="row g-3">
                <div class="col-md-4">
                  <label class="form-label">Search</label>
                  <div class="input-group">
                    <span class="input-group-text">
                      <i class="fas fa-search"></i>
                    </span>
                    <input 
                      v-model="searchQuery" 
                      type="text" 
                      class="form-control" 
                      placeholder="Search tenders..."
                      @input="handleSearch"
                    >
                  </div>
                </div>
                
                <div class="col-md-2">
                  <label class="form-label">Category</label>
                  <select v-model="selectedCategory" class="form-select" @change="applyFilters">
                    <option value="">All Categories</option>
                    <option value="construction">Construction</option>
                    <option value="it">IT Services</option>
                    <option value="consulting">Consulting</option>
                    <option value="supplies">Supplies</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
                
                <div class="col-md-2">
                  <label class="form-label">Status</label>
                  <select v-model="selectedStatus" class="form-select" @change="applyFilters">
                    <option value="">All Status</option>
                    <option value="open">Open</option>
                    <option value="closed">Closed</option>
                    <option value="awarded">Awarded</option>
                  </select>
                </div>
                
                <div class="col-md-2">
                  <label class="form-label">Sort By</label>
                  <select v-model="sortBy" class="form-select" @change="applySorting">
                    <option value="deadline">Deadline</option>
                    <option value="value">Value</option>
                    <option value="created">Created Date</option>
                    <option value="title">Title</option>
                  </select>
                </div>
                
                <div class="col-md-2">
                  <label class="form-label">&nbsp;</label>
                  <div class="d-grid">
                    <button @click="clearFilters" class="btn btn-outline-secondary">
                      <i class="fas fa-times me-1"></i>
                      Clear
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="tenderStore.loading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="text-muted mt-2">Loading tenders...</p>
      </div>

      <!-- Tender Grid -->
      <div v-else-if="filteredTenders.length > 0" class="row g-4">
        <div 
          class="col-lg-6 col-xl-4" 
          v-for="tender in paginatedTenders" 
          :key="tender.id"
        >
          <div class="tender-card card h-100">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span class="tender-category">{{ tender.category }}</span>
              <span :class="`status-badge status-${tender.status}`">
                {{ tender.status.toUpperCase() }}
              </span>
            </div>
            
            <div class="card-body">
              <h5 class="card-title">{{ tender.title }}</h5>
              <p class="card-text text-muted">
                {{ tender.description.substring(0, 120) }}...
              </p>
              
              <div class="tender-details mb-3">
                <div class="row text-sm">
                  <div class="col-6">
                    <i class="fas fa-calendar text-muted me-1"></i>
                    <strong>Deadline:</strong>
                  </div>
                  <div class="col-6">
                    {{ formatDate(tender.deadline) }}
                  </div>
                </div>
                
                <div class="row text-sm">
                  <div class="col-6">
                    <i class="fas fa-dollar-sign text-muted me-1"></i>
                    <strong>Est. Value:</strong>
                  </div>
                  <div class="col-6">
                    ${{ formatCurrency(tender.estimatedValue) }}
                  </div>
                </div>
                
                <div class="row text-sm">
                  <div class="col-6">
                    <i class="fas fa-building text-muted me-1"></i>
                    <strong>Organization:</strong>
                  </div>
                  <div class="col-6">
                    {{ tender.organization }}
                  </div>
                </div>
                
                <div class="row text-sm" v-if="tender.bids">
                  <div class="col-6">
                    <i class="fas fa-users text-muted me-1"></i>
                    <strong>Bids:</strong>
                  </div>
                  <div class="col-6">
                    {{ tender.bids.length }} submitted
                  </div>
                </div>
              </div>
              
              <!-- Progress Bar for Deadline -->
              <div class="deadline-progress mb-3">
                <div class="d-flex justify-content-between text-sm mb-1">
                  <span>Time Remaining</span>
                  <span>{{ getTimeRemaining(tender.deadline) }}</span>
                </div>
                <div class="progress progress-custom">
                  <div 
                    class="progress-bar" 
                    :style="`width: ${getDeadlineProgress(tender.deadline)}%`"
                    :class="{
                      'bg-success': getDeadlineProgress(tender.deadline) > 50,
                      'bg-warning': getDeadlineProgress(tender.deadline) <= 50 && getDeadlineProgress(tender.deadline) > 20,
                      'bg-danger': getDeadlineProgress(tender.deadline) <= 20
                    }"
                  ></div>
                </div>
              </div>
            </div>
            
            <div class="card-footer bg-transparent">
              <div class="d-flex gap-2">
                <router-link 
                  :to="`/tender/${tender.id}`" 
                  class="btn btn-primary flex-fill"
                >
                  <i class="fas fa-eye me-1"></i>
                  View Details
                </router-link>
                
                <router-link 
                  v-if="tender.status === 'open' && userStore.user?.role === 'vendor'" 
                  :to="`/submit-bid/${tender.id}`" 
                  class="btn btn-success flex-fill"
                >
                  <i class="fas fa-hand-paper me-1"></i>
                  Submit Bid
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-5">
        <i class="fas fa-search text-muted" style="font-size: 4rem;"></i>
        <h3 class="text-muted mt-3">No tenders found</h3>
        <p class="text-muted">Try adjusting your search criteria or check back later for new opportunities.</p>
        <button @click="clearFilters" class="btn btn-primary">
          <i class="fas fa-refresh me-2"></i>
          Clear Filters
        </button>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="row mt-4">
        <div class="col-12">
          <nav aria-label="Tender pagination">
            <ul class="pagination justify-content-center">
              <li class="page-item" :class="{ disabled: currentPage === 1 }">
                <button 
                  class="page-link" 
                  @click="changePage(currentPage - 1)"
                  :disabled="currentPage === 1"
                >
                  Previous
                </button>
              </li>
              
              <li 
                v-for="page in visiblePages" 
                :key="page" 
                class="page-item" 
                :class="{ active: page === currentPage }"
              >
                <button class="page-link" @click="changePage(page)">
                  {{ page }}
                </button>
              </li>
              
              <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                <button 
                  class="page-link" 
                  @click="changePage(currentPage + 1)"
                  :disabled="currentPage === totalPages"
                >
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import { useUserStore } from '../stores/userStore'
import { useTenderStore } from '../stores/tenderStore'
import { format, differenceInDays, differenceInHours, parseISO } from 'date-fns'

export default {
  name: 'TenderList',
  setup() {
    const userStore = useUserStore()
    const tenderStore = useTenderStore()
    
    // Filter and search state
    const searchQuery = ref('')
    const selectedCategory = ref('')
    const selectedStatus = ref('')
    const sortBy = ref('deadline')
    const currentPage = ref(1)
    const itemsPerPage = ref(9)

    // Computed properties
    const filteredTenders = computed(() => {
      let tenders = [...(tenderStore.allTenders || tenderStore.tenders || [])]
      
      // Apply search filter
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        tenders = tenders.filter(tender => 
          tender.title.toLowerCase().includes(query) ||
          tender.description.toLowerCase().includes(query) ||
          (tender.organization || '').toLowerCase().includes(query)
        )
      }
      
      // Apply category filter
      if (selectedCategory.value) {
        tenders = tenders.filter(tender => tender.category === selectedCategory.value)
      }
      
      // Apply status filter - show active/open tenders
      const statusFilter = selectedStatus.value || 'active'
      if (statusFilter === 'active') {
        tenders = tenders.filter(tender => tender.status === 'active' || tender.status === 'open')
      } else {
        tenders = tenders.filter(tender => tender.status === selectedStatus.value)
      }
      
      // Apply sorting
      tenders.sort((a, b) => {
        switch (sortBy.value) {
          case 'deadline':
            return new Date(a.deadline) - new Date(b.deadline)
          case 'value':
            return (b.estimatedValue || 0) - (a.estimatedValue || 0)
          case 'created':
            return new Date(b.createdAt) - new Date(a.createdAt)
          case 'title':
            return a.title.localeCompare(b.title)
          default:
            return 0
        }
      })
      
      return tenders
    })

    const totalPages = computed(() => 
      Math.ceil(filteredTenders.value.length / itemsPerPage.value)
    )

    const paginatedTenders = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage.value
      const end = start + itemsPerPage.value
      return filteredTenders.value.slice(start, end)
    })

    const visiblePages = computed(() => {
      const pages = []
      const total = totalPages.value
      const current = currentPage.value
      
      if (total <= 7) {
        for (let i = 1; i <= total; i++) {
          pages.push(i)
        }
      } else {
        if (current <= 4) {
          for (let i = 1; i <= 5; i++) pages.push(i)
          pages.push('...')
          pages.push(total)
        } else if (current >= total - 3) {
          pages.push(1)
          pages.push('...')
          for (let i = total - 4; i <= total; i++) pages.push(i)
        } else {
          pages.push(1)
          pages.push('...')
          for (let i = current - 1; i <= current + 1; i++) pages.push(i)
          pages.push('...')
          pages.push(total)
        }
      }
      
      return pages
    })

    // Methods
    const formatDate = (date) => {
      return format(new Date(date), 'MMM dd, yyyy')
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

    const getDeadlineProgress = (deadline) => {
      const now = new Date()
      const end = new Date(deadline)
      const start = new Date(end.getTime() - (30 * 24 * 60 * 60 * 1000)) // Assuming 30 days duration
      
      const total = end.getTime() - start.getTime()
      const remaining = end.getTime() - now.getTime()
      
      return Math.max(0, Math.min(100, (remaining / total) * 100))
    }

    const handleSearch = () => {
      currentPage.value = 1
    }

    const applyFilters = () => {
      currentPage.value = 1
    }

    const applySorting = () => {
      currentPage.value = 1
    }

    const clearFilters = () => {
      searchQuery.value = ''
      selectedCategory.value = ''
      selectedStatus.value = ''
      sortBy.value = 'deadline'
      currentPage.value = 1
    }

    const changePage = (page) => {
      if (page >= 1 && page <= totalPages.value) {
        currentPage.value = page
      }
    }

    // Watch for changes in filters to reset pagination
    watch([searchQuery, selectedCategory, selectedStatus], () => {
      currentPage.value = 1
    })

    onMounted(async () => {
      try {
        console.log('TenderList: Loading tenders from storage...')
        await tenderStore.loadFromStorage()
        
        // Initialize sample data if empty
        if (tenderStore.allTenders.length === 0) {
          console.log('TenderList: No tenders found, initializing sample data...')
          await tenderStore.initializeSampleData()
        }
        
        console.log('TenderList: Loaded tenders:', tenderStore.allTenders.length)
      } catch (error) {
        console.error('Failed to load tenders:', error)
      }
    })

    return {
      userStore,
      tenderStore,
      searchQuery,
      selectedCategory,
      selectedStatus,
      sortBy,
      currentPage,
      filteredTenders,
      paginatedTenders,
      totalPages,
      visiblePages,
      formatDate,
      formatCurrency,
      getTimeRemaining,
      getDeadlineProgress,
      handleSearch,
      applyFilters,
      applySorting,
      clearFilters,
      changePage
    }
  }
}
</script>

<style scoped>
.tender-card {
  border: none;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.tender-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.tender-category {
  font-size: 0.75rem;
  padding: 0.25rem 0.75rem;
  background-color: var(--bs-light);
  color: var(--bs-dark);
  border-radius: 50px;
  font-weight: 500;
}

.tender-details .row {
  margin-bottom: 0.5rem;
}

.text-sm {
  font-size: 0.875rem;
}

.deadline-progress .progress {
  height: 6px;
}

.page-link {
  border-radius: 8px;
  margin: 0 2px;
  border: 1px solid #dee2e6;
}

.page-item.active .page-link {
  background-color: var(--bs-primary);
  border-color: var(--bs-primary);
}
</style>
