<template>
  <div class="contract-management">
    <div class="container mt-4">
      <!-- Admin Header -->
      <div class="row mb-4">
        <div class="col-12">
          <div class="card bg-danger text-white">
            <div class="card-body">
              <h4 class="mb-0">
                <i class="bi bi-file-earmark-plus"></i> Contract Management
                <span class="badge bg-light text-dark ms-2">Admin Only</span>
              </h4>
              <p class="mb-0">Create and manage tender contracts for vendor bidding</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Create New Contract Form -->
      <div class="row">
        <div class="col-lg-8">
          <div class="card shadow">
            <div class="card-header">
              <h5 class="mb-0">
                <i class="bi bi-plus-circle"></i> Create New Tender Contract
              </h5>
            </div>
            <div class="card-body">
              <form @submit.prevent="createContract">
                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label class="form-label">Contract Title</label>
                    <input 
                      type="text" 
                      class="form-control" 
                      v-model="contractForm.title"
                      placeholder="Enter contract title"
                      required
                    >
                  </div>
                  <div class="col-md-6 mb-3">
                    <label class="form-label">Category</label>
                    <select class="form-select" v-model="contractForm.category" required>
                      <option value="">Select Category</option>
                      <option value="construction">Construction</option>
                      <option value="software">Software Development</option>
                      <option value="consulting">Consulting</option>
                      <option value="supply">Supply Chain</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div class="mb-3">
                  <label class="form-label">Description</label>
                  <textarea 
                    class="form-control" 
                    rows="4"
                    v-model="contractForm.description"
                    placeholder="Detailed description of the contract requirements"
                    required
                  ></textarea>
                </div>

                <div class="row">
                  <div class="col-md-4 mb-3">
                    <label class="form-label">Budget Range (ETH)</label>
                    <div class="input-group">
                      <input 
                        type="number" 
                        step="0.01"
                        class="form-control" 
                        v-model="contractForm.minBudget"
                        placeholder="Min"
                        required
                      >
                      <span class="input-group-text">-</span>
                      <input 
                        type="number" 
                        step="0.01"
                        class="form-control" 
                        v-model="contractForm.maxBudget"
                        placeholder="Max"
                        required
                      >
                    </div>
                  </div>
                  <div class="col-md-4 mb-3">
                    <label class="form-label">Deadline</label>
                    <input 
                      type="datetime-local" 
                      class="form-control" 
                      v-model="contractForm.deadline"
                      required
                    >
                  </div>
                  <div class="col-md-4 mb-3">
                    <label class="form-label">Duration (Days)</label>
                    <input 
                      type="number" 
                      class="form-control" 
                      v-model="contractForm.duration"
                      placeholder="Project duration"
                      required
                    >
                  </div>
                </div>

                <div class="row">
                  <div class="col-md-6 mb-3">
                    <label class="form-label">Required Skills</label>
                    <input 
                      type="text" 
                      class="form-control" 
                      v-model="contractForm.skills"
                      placeholder="e.g., JavaScript, React, Node.js (comma separated)"
                    >
                  </div>
                  <div class="col-md-6 mb-3">
                    <label class="form-label">Location</label>
                    <input 
                      type="text" 
                      class="form-control" 
                      v-model="contractForm.location"
                      placeholder="Project location or Remote"
                    >
                  </div>
                </div>

                <div class="mb-3">
                  <label class="form-label">Requirements & Specifications</label>
                  <textarea 
                    class="form-control" 
                    rows="3"
                    v-model="contractForm.requirements"
                    placeholder="Specific requirements, deliverables, and technical specifications"
                  ></textarea>
                </div>

                <div class="mb-3">
                  <div class="form-check">
                    <input 
                      class="form-check-input" 
                      type="checkbox" 
                      v-model="contractForm.isUrgent"
                      id="urgentContract"
                    >
                    <label class="form-check-label" for="urgentContract">
                      Mark as Urgent Contract
                    </label>
                  </div>
                </div>

                <div class="d-flex justify-content-between">
                  <button type="button" class="btn btn-secondary" @click="resetForm">
                    <i class="bi bi-arrow-clockwise"></i> Reset Form
                  </button>
                  <button type="submit" class="btn btn-danger" :disabled="creating">
                    <span v-if="creating" class="spinner-border spinner-border-sm me-2"></span>
                    <i class="bi bi-plus-lg"></i> Create Contract
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <!-- Contract Statistics -->
        <div class="col-lg-4">
          <div class="card shadow mb-4">
            <div class="card-header bg-primary text-white">
              <h6 class="mb-0">
                <i class="bi bi-graph-up"></i> Contract Statistics
              </h6>
            </div>
            <div class="card-body">
              <div class="row text-center">
                <div class="col-6">
                  <h4 class="text-primary">{{ tenderStore.allTenders.length }}</h4>
                  <small class="text-muted">Total Contracts</small>
                </div>
                <div class="col-6">
                  <h4 class="text-success">{{ activeTenders }}</h4>
                  <small class="text-muted">Active</small>
                </div>
              </div>
            </div>
          </div>

          <!-- Recent Contracts -->
          <div class="card shadow">
            <div class="card-header">
              <h6 class="mb-0">
                <i class="bi bi-clock-history"></i> Recent Contracts
              </h6>
            </div>
            <div class="card-body">
              <div v-if="recentContracts.length === 0" class="text-muted text-center py-3">
                No contracts created yet
              </div>
              <div v-for="contract in recentContracts" :key="contract.id" class="mb-2">
                <div class="d-flex justify-content-between align-items-center">
                  <div>
                    <small class="fw-bold">{{ contract.title.substring(0, 25) }}...</small>
                    <br>
                    <small class="text-muted">{{ formatDate(contract.createdAt) }}</small>
                  </div>
                  <span class="badge bg-success">Active</span>
                </div>
                <hr v-if="recentContracts.indexOf(contract) < recentContracts.length - 1">
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Success Modal -->
    <div class="modal fade" id="successModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header bg-success text-white">
            <h5 class="modal-title">
              <i class="bi bi-check-circle"></i> Contract Created Successfully
            </h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <p>Your tender contract has been created successfully and is now available for vendors to bid.</p>
            <div class="alert alert-info">
              <strong>Contract ID:</strong> {{ lastCreatedContract?.id }}
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-success" data-bs-dismiss="modal">
              Continue Managing Contracts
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
  name: 'AdminContractManagement',
  setup() {
    const router = useRouter()
    const tenderStore = useTenderStore()
    const userStore = useUserStore()
    
    const creating = ref(false)
    const lastCreatedContract = ref(null)
    
    const contractForm = ref({
      title: '',
      category: '',
      description: '',
      minBudget: '',
      maxBudget: '',
      deadline: '',
      duration: '',
      skills: '',
      location: '',
      requirements: '',
      isUrgent: false
    })
    
    const activeTenders = computed(() => {
      return tenderStore.allTenders.filter(t => t.status === 'active').length
    })
    
    const recentContracts = computed(() => {
      return tenderStore.allTenders
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5)
    })
    
    const createContract = async () => {
      creating.value = true
      try {
        const contractData = {
          id: Date.now().toString(),
          title: contractForm.value.title,
          category: contractForm.value.category,
          description: contractForm.value.description,
          budget: `${contractForm.value.minBudget} - ${contractForm.value.maxBudget} ETH`,
          estimatedValue: parseFloat(contractForm.value.maxBudget) || 0,
          deadline: contractForm.value.deadline,
          duration: `${contractForm.value.duration} days`,
          skills: contractForm.value.skills.split(',').map(s => s.trim()),
          location: contractForm.value.location || 'Remote',
          requirements: contractForm.value.requirements,
          isUrgent: contractForm.value.isUrgent,
          status: 'open', // Changed from 'active' to 'open' to match filter
          createdAt: new Date().toISOString(),
          createdBy: userStore.user?.address || 'admin',
          bidsCount: 0,
          organization: 'Admin Portal'
        }
        
        await tenderStore.createTender(contractData)
        lastCreatedContract.value = contractData
        
        console.log('Contract created successfully:', contractData)
        
        // Show success alert
        alert(`Contract "${contractData.title}" created successfully! Contract ID: ${contractData.id}`)
        
        // Reset form
        resetForm()
        
        console.log('Contract created successfully:', contractData)
      } catch (error) {
        console.error('Error creating contract:', error)
        alert('Failed to create contract. Please try again.')
      } finally {
        creating.value = false
      }
    }
    
    const resetForm = () => {
      contractForm.value = {
        title: '',
        category: '',
        description: '',
        minBudget: '',
        maxBudget: '',
        deadline: '',
        duration: '',
        skills: '',
        location: '',
        requirements: '',
        isUrgent: false
      }
    }
    
    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString()
    }
    
    onMounted(async () => {
      console.log('AdminContractManagement mounted - checking admin status:', userStore.isAdmin)
      
      // Check for admin session first
      userStore.checkAdminSession()
      
      // Check admin access
      if (!userStore.isAdmin) {
        console.warn('AdminContractManagement: User is not admin, redirecting to login')
        // Redirect to admin login
        router.push('/admin-login')
        return
      }
      
      console.log('AdminContractManagement: Admin access confirmed')
      
      // Load existing tenders and initialize sample data
      await tenderStore.loadFromStorage()
      console.log('AdminContractManagement: Loaded tenders:', tenderStore.allTenders.length)
      
      // Force initialization of sample data if still empty
      if (tenderStore.allTenders.length === 0) {
        console.log('Force initializing sample data...')
        await tenderStore.initializeSampleData()
      }
    })
    
    return {
      contractForm,
      creating,
      lastCreatedContract,
      tenderStore,
      activeTenders,
      recentContracts,
      createContract,
      resetForm,
      formatDate
    }
  }
}
</script>

<style scoped>
.contract-management {
  min-height: 100vh;
  background-color: #f8f9fa;
}

.card {
  border: none;
  border-radius: 15px;
}

.card-header {
  border-radius: 15px 15px 0 0 !important;
  border-bottom: none;
  font-weight: 600;
}

.form-control, .form-select {
  border-radius: 10px;
  border: 2px solid #e9ecef;
  padding: 12px;
  transition: all 0.3s ease;
}

.form-control:focus, .form-select:focus {
  border-color: #dc3545;
  box-shadow: 0 0 0 0.2rem rgba(220, 53, 69, 0.25);
}

.btn {
  border-radius: 10px;
  padding: 10px 20px;
  font-weight: 600;
}

.btn-danger {
  background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
  border: none;
}

.btn-secondary {
  background: linear-gradient(135deg, #6c757d 0%, #545b62 100%);
  border: none;
}

.badge {
  border-radius: 20px;
  font-size: 0.7em;
}

.bi {
  margin-right: 8px;
}

.input-group .form-control {
  border-radius: 10px 0 0 10px;
}

.input-group .form-control:last-child {
  border-radius: 0 10px 10px 0;
}

.input-group-text {
  background-color: #e9ecef;
  border: 2px solid #e9ecef;
  border-left: none;
  border-right: none;
}
</style>
