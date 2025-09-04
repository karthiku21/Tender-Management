<template>
  <div class="admin-dashboard">
    <div class="container-fluid py-4">
      <!-- Page Header -->
      <div class="row mb-4">
        <div class="col-12">
          <h1 class="display-6 fw-bold">Admin Dashboard</h1>
          <p class="text-muted">Manage tenders, monitor bids, and oversee the platform</p>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="row g-4 mb-4">
        <div class="col-md-3">
          <div class="stats-card">
            <div class="stats-icon">
              <i class="fas fa-file-contract"></i>
            </div>
            <h3 class="stats-value">{{ stats.totalTenders }}</h3>
            <p class="stats-label">Total Tenders</p>
          </div>
        </div>
        
        <div class="col-md-3">
          <div class="stats-card">
            <div class="stats-icon">
              <i class="fas fa-handshake"></i>
            </div>
            <h3 class="stats-value">{{ stats.activeTenders }}</h3>
            <p class="stats-label">Active Tenders</p>
          </div>
        </div>
        
        <div class="col-md-3">
          <div class="stats-card">
            <div class="stats-icon">
              <i class="fas fa-users"></i>
            </div>
            <h3 class="stats-value">{{ stats.totalBids }}</h3>
            <p class="stats-label">Total Bids</p>
          </div>
        </div>
        
        <div class="col-md-3">
          <div class="stats-card">
            <div class="stats-icon">
              <i class="fas fa-dollar-sign"></i>
            </div>
            <h3 class="stats-value">${{ formatCurrency(stats.totalValue) }}</h3>
            <p class="stats-label">Total Value</p>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="row">
        <!-- Recent Tenders -->
        <div class="col-lg-8">
          <div class="card mb-4">
            <div class="card-header d-flex justify-content-between align-items-center">
              <h5 class="mb-0">Recent Tenders</h5>
              <router-link to="/create-tender" class="btn btn-primary btn-sm">
                <i class="fas fa-plus me-1"></i>
                Create New
              </router-link>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-hover">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Value</th>
                      <th>Deadline</th>
                      <th>Bids</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="tender in recentTenders" :key="tender.id">
                      <td>
                        <router-link :to="`/tender/${tender.id}`" class="text-decoration-none">
                          {{ tender.title }}
                        </router-link>
                      </td>
                      <td>{{ tender.category }}</td>
                      <td class="text-success">${{ formatCurrency(tender.estimatedValue) }}</td>
                      <td>{{ formatDate(tender.deadline) }}</td>
                      <td>{{ tender.bidCount || 0 }}</td>
                      <td>
                        <span :class="`status-badge status-${tender.status}`">
                          {{ tender.status.toUpperCase() }}
                        </span>
                      </td>
                      <td>
                        <div class="btn-group btn-group-sm">
                          <router-link :to="`/tender/${tender.id}`" class="btn btn-outline-primary">
                            <i class="fas fa-eye"></i>
                          </router-link>
                          <button @click="manageTender(tender)" class="btn btn-outline-secondary">
                            <i class="fas fa-cog"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="col-lg-4">
          <div class="card mb-4">
            <div class="card-header">
              <h6 class="mb-0">Quick Actions</h6>
            </div>
            <div class="card-body">
              <div class="d-grid gap-2">
                <router-link to="/create-tender" class="btn btn-primary">
                  <i class="fas fa-plus me-2"></i>
                  Create New Tender
                </router-link>
                <button @click="exportData" class="btn btn-outline-secondary">
                  <i class="fas fa-download me-2"></i>
                  Export Data
                </button>
                <button @click="generateReport" class="btn btn-outline-info">
                  <i class="fas fa-chart-bar me-2"></i>
                  Generate Report
                </button>
              </div>
            </div>
          </div>

          <!-- System Status -->
          <div class="card">
            <div class="card-header">
              <h6 class="mb-0">System Status</h6>
            </div>
            <div class="card-body">
              <div class="d-flex justify-content-between mb-2">
                <span>Platform Status:</span>
                <span class="badge bg-success">Online</span>
              </div>
              <div class="d-flex justify-content-between mb-2">
                <span>Blockchain Network:</span>
                <span class="badge bg-success">Connected</span>
              </div>
              <div class="d-flex justify-content-between">
                <span>Last Update:</span>
                <span class="text-muted">{{ formatDate(new Date()) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/userStore'
import { useTenderStore } from '../stores/tenderStore'
import { useToast } from 'vue-toastification'
import { format } from 'date-fns'

export default {
  name: 'AdminDashboard',
  setup() {
    const router = useRouter()
    const userStore = useUserStore()
    const tenderStore = useTenderStore()
    const toast = useToast()
    
    const stats = ref({
      totalTenders: 0,
      activeTenders: 0,
      totalBids: 0,
      totalValue: 0
    })
    
    const recentTenders = ref([])

    const formatCurrency = (value) => {
      return new Intl.NumberFormat('en-US').format(value)
    }

    const formatDate = (date) => {
      return format(new Date(date), 'MMM dd, yyyy')
    }

    const manageTender = (tender) => {
      toast.info('Tender management features coming soon!')
    }

    const exportData = () => {
      toast.info('Data export feature coming soon!')
    }

    const generateReport = () => {
      toast.info('Report generation feature coming soon!')
    }

    onMounted(async () => {
      console.log('AdminDashboard mounted - checking admin status:', userStore.isAdmin)
      
      // Check for admin session first
      userStore.checkAdminSession()
      
      // Check if user is admin using the isAdmin flag
      if (!userStore.isAdmin) {
        console.warn('AdminDashboard: Admin access denied')
        toast.error('Access denied. Admin privileges required.')
        // Redirect to admin login
        router.push('/admin-login')
        return
      }

      try {
        console.log('AdminDashboard: Admin access confirmed, loading data...')
        
        // Load data from storage first
        await tenderStore.loadFromStorage()
        
        // Force initialization of sample data if still empty
        if (tenderStore.allTenders.length === 0) {
          console.log('Force initializing sample data...')
          await tenderStore.initializeSampleData()
        }
        
        recentTenders.value = tenderStore.allTenders.slice(0, 10)
        
        // Calculate stats
        stats.value = {
          totalTenders: tenderStore.allTenders.length,
          activeTenders: tenderStore.allTenders.filter(t => t.status === 'active').length,
          totalBids: tenderStore.allBids.length,
          totalValue: tenderStore.allTenders.reduce((sum, tender) => {
            const value = parseFloat(tender.budget?.toString().replace(/[^0-9.-]/g, '') || 0)
            return sum + value
          }, 0)
        }
        
        console.log('AdminDashboard: Stats calculated:', stats.value)
        console.log('AdminDashboard: Recent tenders:', recentTenders.value.length)
      } catch (error) {
        console.error('Failed to load dashboard data:', error)
        toast.error('Failed to load dashboard data')
      }
    })

    return {
      stats,
      recentTenders,
      formatCurrency,
      formatDate,
      manageTender,
      exportData,
      generateReport
    }
  }
}
</script>

<style scoped>
.admin-dashboard {
  background-color: #f8f9fa;
  min-height: 100vh;
}

.table th {
  border-top: none;
  font-weight: 600;
  color: #495057;
}

.btn-group-sm > .btn {
  padding: 0.25rem 0.5rem;
}
</style>
