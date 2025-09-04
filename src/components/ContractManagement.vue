<template>
  <div class="contract-management">
    <div class="container-fluid py-4">
      <!-- Page Header -->
      <div class="row mb-4">
        <div class="col-12">
          <h1 class="display-6 fw-bold">Contract Management</h1>
          <p class="text-muted">Monitor and manage awarded tender contracts</p>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="row mb-4">
        <div class="col-12">
          <div class="card">
            <div class="card-body">
              <div class="row g-3">
                <div class="col-md-3">
                  <button class="btn btn-primary w-100">
                    <i class="fas fa-plus me-2"></i>
                    Generate Contract
                  </button>
                </div>
                <div class="col-md-3">
                  <button class="btn btn-outline-primary w-100">
                    <i class="fas fa-file-contract me-2"></i>
                    Templates
                  </button>
                </div>
                <div class="col-md-3">
                  <button class="btn btn-outline-success w-100">
                    <i class="fas fa-chart-line me-2"></i>
                    Reports
                  </button>
                </div>
                <div class="col-md-3">
                  <button class="btn btn-outline-info w-100">
                    <i class="fas fa-archive me-2"></i>
                    Archive
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Contracts List -->
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
              <h5 class="mb-0">Active Contracts</h5>
              <div class="d-flex gap-2">
                <select class="form-select form-select-sm" v-model="filterStatus" style="width: auto;">
                  <option value="">All Status</option>
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <button class="btn btn-outline-primary btn-sm">
                  <i class="fas fa-filter"></i>
                </button>
              </div>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-hover">
                  <thead>
                    <tr>
                      <th>Contract ID</th>
                      <th>Tender</th>
                      <th>Vendor</th>
                      <th>Value</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Progress</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="contract in filteredContracts" :key="contract.id">
                      <td>
                        <span class="contract-id">{{ contract.contractId }}</span>
                      </td>
                      <td>
                        <div>
                          <div class="fw-medium">{{ contract.tenderTitle }}</div>
                          <small class="text-muted">{{ contract.tenderCategory }}</small>
                        </div>
                      </td>
                      <td>
                        <div>
                          <div class="fw-medium">{{ contract.vendorName }}</div>
                          <small class="text-muted">{{ contract.vendorEmail }}</small>
                        </div>
                      </td>
                      <td class="text-success">${{ formatCurrency(contract.value) }}</td>
                      <td>{{ formatDate(contract.startDate) }}</td>
                      <td>{{ formatDate(contract.endDate) }}</td>
                      <td>
                        <div class="progress" style="height: 6px;">
                          <div 
                            class="progress-bar" 
                            :style="{ width: contract.progress + '%' }"
                          ></div>
                        </div>
                        <small class="text-muted">{{ contract.progress }}%</small>
                      </td>
                      <td>
                        <span :class="`contract-status ${contract.status}`">
                          {{ contract.status.toUpperCase() }}
                        </span>
                      </td>
                      <td>
                        <div class="btn-group btn-group-sm">
                          <button 
                            class="btn btn-outline-primary"
                            @click="viewContract(contract)"
                            title="View Contract"
                          >
                            <i class="fas fa-eye"></i>
                          </button>
                          <button 
                            class="btn btn-outline-success"
                            @click="downloadContract(contract)"
                            title="Download"
                          >
                            <i class="fas fa-download"></i>
                          </button>
                          <button 
                            class="btn btn-outline-warning"
                            @click="editContract(contract)"
                            title="Edit"
                          >
                            <i class="fas fa-edit"></i>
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
      </div>

      <!-- Contract Details Modal -->
      <div class="modal fade" id="contractModal" tabindex="-1">
        <div class="modal-dialog modal-lg">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">Contract Details</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body" v-if="selectedContract">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label">Contract ID</label>
                  <input type="text" class="form-control" :value="selectedContract.contractId" readonly>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Status</label>
                  <select class="form-select" v-model="selectedContract.status">
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div class="col-12">
                  <label class="form-label">Tender Title</label>
                  <input type="text" class="form-control" :value="selectedContract.tenderTitle" readonly>
                </div>
                <div class="col-md-6">
                  <label class="form-label">Start Date</label>
                  <input type="date" class="form-control" v-model="selectedContract.startDate">
                </div>
                <div class="col-md-6">
                  <label class="form-label">End Date</label>
                  <input type="date" class="form-control" v-model="selectedContract.endDate">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Contract Value</label>
                  <input type="number" class="form-control" v-model="selectedContract.value">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Progress (%)</label>
                  <input type="number" class="form-control" v-model="selectedContract.progress" min="0" max="100">
                </div>
                <div class="col-12">
                  <label class="form-label">Terms & Conditions</label>
                  <textarea class="form-control" rows="4" v-model="selectedContract.terms"></textarea>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
              <button type="button" class="btn btn-primary" @click="saveContract">Save Changes</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { format } from 'date-fns'

export default {
  name: 'ContractManagement',
  setup() {
    const toast = useToast()
    
    const contracts = ref([])
    const selectedContract = ref(null)
    const filterStatus = ref('')

    const filteredContracts = computed(() => {
      if (!filterStatus.value) return contracts.value
      return contracts.value.filter(contract => contract.status === filterStatus.value)
    })

    const formatCurrency = (value) => {
      return new Intl.NumberFormat('en-US').format(value)
    }

    const formatDate = (date) => {
      return format(new Date(date), 'MMM dd, yyyy')
    }

    const viewContract = (contract) => {
      selectedContract.value = { ...contract }
      // Open modal (Bootstrap modal)
      const modal = new bootstrap.Modal(document.getElementById('contractModal'))
      modal.show()
    }

    const downloadContract = (contract) => {
      // Generate and download contract PDF
      toast.info('Generating contract document...')
      // Implementation for PDF generation
    }

    const editContract = (contract) => {
      viewContract(contract)
    }

    const saveContract = () => {
      // Save contract changes
      const index = contracts.value.findIndex(c => c.id === selectedContract.value.id)
      if (index !== -1) {
        contracts.value[index] = { ...selectedContract.value }
        toast.success('Contract updated successfully')
      }
      
      // Close modal
      const modal = bootstrap.Modal.getInstance(document.getElementById('contractModal'))
      modal.hide()
    }

    onMounted(() => {
      // Mock contract data
      contracts.value = [
        {
          id: 1,
          contractId: 'CTR-2024-001',
          tenderTitle: 'IT Infrastructure Upgrade',
          tenderCategory: 'Technology',
          vendorName: 'TechCorp Solutions',
          vendorEmail: 'contact@techcorp.com',
          value: 150000,
          startDate: '2024-01-15',
          endDate: '2024-06-15',
          progress: 65,
          status: 'active',
          terms: 'Standard terms and conditions apply...'
        },
        {
          id: 2,
          contractId: 'CTR-2024-002',
          tenderTitle: 'Office Renovation',
          tenderCategory: 'Construction',
          vendorName: 'BuildRight Ltd',
          vendorEmail: 'info@buildright.com',
          value: 85000,
          startDate: '2024-02-01',
          endDate: '2024-04-30',
          progress: 90,
          status: 'active',
          terms: 'Construction contract with warranty provisions...'
        }
      ]
    })

    return {
      contracts,
      selectedContract,
      filterStatus,
      filteredContracts,
      formatCurrency,
      formatDate,
      viewContract,
      downloadContract,
      editContract,
      saveContract
    }
  }
}
</script>

<style scoped>
.contract-management {
  background-color: #f8f9fa;
  min-height: 100vh;
}

.contract-id {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 0.875rem;
  background-color: #e9ecef;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
}

.contract-status {
  padding: 0.25rem 0.75rem;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.contract-status.draft {
  background-color: #f8f9fa;
  color: #6c757d;
  border: 1px solid #dee2e6;
}

.contract-status.active {
  background-color: #d1ecf1;
  color: #0c5460;
}

.contract-status.completed {
  background-color: #d4edda;
  color: #155724;
}

.contract-status.cancelled {
  background-color: #f8d7da;
  color: #721c24;
}

.table th {
  border-top: none;
  font-weight: 600;
  color: #495057;
}

.progress {
  background-color: #e9ecef;
}

.progress-bar {
  background-color: var(--bs-primary);
}
</style>
