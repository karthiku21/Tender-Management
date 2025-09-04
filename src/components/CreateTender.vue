<template>
  <div class="create-tender-page">
    <div class="container py-4">
      <div class="row justify-content-center">
        <div class="col-lg-8">
          <!-- Page Header -->
          <div class="text-center mb-4">
            <h1 class="display-6 fw-bold">Create New Tender</h1>
            <p class="text-muted">Create a transparent and secure tender on blockchain</p>
          </div>

          <!-- Progress Steps -->
          <div class="progress-steps mb-4">
            <div class="row">
              <div v-for="(step, index) in steps" :key="index" class="col">
                <div 
                  class="step-item"
                  :class="{
                    active: currentStep === index,
                    completed: currentStep > index
                  }"
                  @click="goToStep(index)"
                >
                  <div class="step-circle">
                    <i v-if="currentStep > index" class="fas fa-check"></i>
                    <span v-else>{{ index + 1 }}</span>
                  </div>
                  <div class="step-label">{{ step.title }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Form Card -->
          <div class="card shadow">
            <div class="card-header">
              <h5 class="mb-0">
                <i :class="steps[currentStep].icon" class="me-2"></i>
                {{ steps[currentStep].title }}
              </h5>
            </div>
            
            <div class="card-body">
              <form @submit.prevent="handleSubmit">
                <!-- Step 1: Basic Information -->
                <div v-if="currentStep === 0" class="step-content">
                  <div class="row g-3">
                    <div class="col-12">
                      <label class="form-label">Tender Title *</label>
                      <input 
                        v-model="form.title" 
                        type="text" 
                        class="form-control" 
                        :class="{ 'is-invalid': errors.title }"
                        placeholder="Enter a clear and descriptive title"
                        required
                      >
                      <div v-if="errors.title" class="invalid-feedback">{{ errors.title }}</div>
                    </div>
                    
                    <div class="col-md-6">
                      <label class="form-label">Category *</label>
                      <select 
                        v-model="form.category" 
                        class="form-select" 
                        :class="{ 'is-invalid': errors.category }"
                        required
                      >
                        <option value="">Select Category</option>
                        <option value="construction">Construction</option>
                        <option value="it">IT Services</option>
                        <option value="consulting">Consulting</option>
                        <option value="supplies">Supplies</option>
                        <option value="maintenance">Maintenance</option>
                        <option value="other">Other</option>
                      </select>
                      <div v-if="errors.category" class="invalid-feedback">{{ errors.category }}</div>
                    </div>
                    
                    <div class="col-md-6">
                      <label class="form-label">Organization *</label>
                      <input 
                        v-model="form.organization" 
                        type="text" 
                        class="form-control" 
                        :class="{ 'is-invalid': errors.organization }"
                        placeholder="Your organization name"
                        required
                      >
                      <div v-if="errors.organization" class="invalid-feedback">{{ errors.organization }}</div>
                    </div>
                    
                    <div class="col-12">
                      <label class="form-label">Description *</label>
                      <textarea 
                        v-model="form.description" 
                        class="form-control" 
                        :class="{ 'is-invalid': errors.description }"
                        rows="5" 
                        placeholder="Provide detailed description of the tender requirements"
                        required
                      ></textarea>
                      <div v-if="errors.description" class="invalid-feedback">{{ errors.description }}</div>
                      <div class="form-text">{{ form.description.length }}/5000 characters</div>
                    </div>
                    
                    <div class="col-md-6">
                      <label class="form-label">Estimated Value (USD) *</label>
                      <div class="input-group">
                        <span class="input-group-text">$</span>
                        <input 
                          v-model.number="form.estimatedValue" 
                          type="number" 
                          class="form-control" 
                          :class="{ 'is-invalid': errors.estimatedValue }"
                          placeholder="0.00"
                          min="0"
                          step="0.01"
                          required
                        >
                      </div>
                      <div v-if="errors.estimatedValue" class="invalid-feedback">{{ errors.estimatedValue }}</div>
                    </div>
                    
                    <div class="col-md-6">
                      <label class="form-label">Submission Deadline *</label>
                      <input 
                        v-model="form.deadline" 
                        type="datetime-local" 
                        class="form-control" 
                        :class="{ 'is-invalid': errors.deadline }"
                        :min="minDate"
                        required
                      >
                      <div v-if="errors.deadline" class="invalid-feedback">{{ errors.deadline }}</div>
                    </div>
                  </div>
                </div>

                <!-- Step 2: Requirements -->
                <div v-if="currentStep === 1" class="step-content">
                  <div class="mb-3">
                    <label class="form-label">Tender Requirements</label>
                    <p class="text-muted">Define the specific requirements for this tender</p>
                  </div>
                  
                  <div v-for="(requirement, index) in form.requirements" :key="index" class="requirement-item mb-3">
                    <div class="card">
                      <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                          <h6 class="card-title mb-0">Requirement {{ index + 1 }}</h6>
                          <button 
                            v-if="form.requirements.length > 1"
                            @click="removeRequirement(index)" 
                            type="button" 
                            class="btn btn-sm btn-outline-danger"
                          >
                            <i class="fas fa-trash"></i>
                          </button>
                        </div>
                        
                        <div class="row g-3">
                          <div class="col-md-8">
                            <label class="form-label">Title *</label>
                            <input 
                              v-model="requirement.title" 
                              type="text" 
                              class="form-control" 
                              placeholder="Requirement title"
                              required
                            >
                          </div>
                          
                          <div class="col-md-4">
                            <label class="form-label">Type</label>
                            <div class="form-check form-switch">
                              <input 
                                v-model="requirement.mandatory" 
                                class="form-check-input" 
                                type="checkbox" 
                                :id="`mandatory-${index}`"
                              >
                              <label class="form-check-label" :for="`mandatory-${index}`">
                                {{ requirement.mandatory ? 'Mandatory' : 'Optional' }}
                              </label>
                            </div>
                          </div>
                          
                          <div class="col-12">
                            <label class="form-label">Description *</label>
                            <textarea 
                              v-model="requirement.description" 
                              class="form-control" 
                              rows="3" 
                              placeholder="Detailed description of this requirement"
                              required
                            ></textarea>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <button @click="addRequirement" type="button" class="btn btn-outline-primary">
                    <i class="fas fa-plus me-2"></i>
                    Add Requirement
                  </button>
                </div>

                <!-- Step 3: Evaluation Criteria -->
                <div v-if="currentStep === 2" class="step-content">
                  <div class="mb-3">
                    <label class="form-label">Evaluation Criteria</label>
                    <p class="text-muted">Define how bids will be evaluated. Total weight must equal 100%.</p>
                    <div class="alert alert-info">
                      <i class="fas fa-info-circle me-2"></i>
                      Current total weight: <strong>{{ totalWeight }}%</strong>
                    </div>
                  </div>
                  
                  <div v-for="(criteria, index) in form.evaluationCriteria" :key="index" class="criteria-item mb-3">
                    <div class="card">
                      <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                          <h6 class="card-title mb-0">Criteria {{ index + 1 }}</h6>
                          <button 
                            v-if="form.evaluationCriteria.length > 1"
                            @click="removeCriteria(index)" 
                            type="button" 
                            class="btn btn-sm btn-outline-danger"
                          >
                            <i class="fas fa-trash"></i>
                          </button>
                        </div>
                        
                        <div class="row g-3">
                          <div class="col-md-6">
                            <label class="form-label">Criterion Name *</label>
                            <input 
                              v-model="criteria.criterion" 
                              type="text" 
                              class="form-control" 
                              placeholder="e.g., Technical Capability"
                              required
                            >
                          </div>
                          
                          <div class="col-md-3">
                            <label class="form-label">Weight (%) *</label>
                            <input 
                              v-model.number="criteria.weight" 
                              type="number" 
                              class="form-control" 
                              min="1" 
                              max="100" 
                              required
                            >
                          </div>
                          
                          <div class="col-md-3">
                            <label class="form-label">Weight Progress</label>
                            <div class="progress">
                              <div 
                                class="progress-bar" 
                                :style="`width: ${criteria.weight}%`"
                                :class="{
                                  'bg-success': criteria.weight <= 40,
                                  'bg-warning': criteria.weight > 40 && criteria.weight <= 70,
                                  'bg-danger': criteria.weight > 70
                                }"
                              >
                                {{ criteria.weight }}%
                              </div>
                            </div>
                          </div>
                          
                          <div class="col-12">
                            <label class="form-label">Description</label>
                            <textarea 
                              v-model="criteria.description" 
                              class="form-control" 
                              rows="2" 
                              placeholder="Explain how this criterion will be evaluated"
                            ></textarea>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <button @click="addCriteria" type="button" class="btn btn-outline-primary">
                    <i class="fas fa-plus me-2"></i>
                    Add Criteria
                  </button>
                </div>

                <!-- Step 4: Contact & Location -->
                <div v-if="currentStep === 3" class="step-content">
                  <div class="row g-4">
                    <!-- Contact Information -->
                    <div class="col-12">
                      <h6 class="border-bottom pb-2 mb-3">Contact Information</h6>
                      <div class="row g-3">
                        <div class="col-md-6">
                          <label class="form-label">Contact Person *</label>
                          <input 
                            v-model="form.contactInfo.name" 
                            type="text" 
                            class="form-control" 
                            placeholder="Full name"
                            required
                          >
                        </div>
                        
                        <div class="col-md-6">
                          <label class="form-label">Department</label>
                          <input 
                            v-model="form.contactInfo.department" 
                            type="text" 
                            class="form-control" 
                            placeholder="Department name"
                          >
                        </div>
                        
                        <div class="col-md-6">
                          <label class="form-label">Email *</label>
                          <input 
                            v-model="form.contactInfo.email" 
                            type="email" 
                            class="form-control" 
                            placeholder="contact@example.com"
                            required
                          >
                        </div>
                        
                        <div class="col-md-6">
                          <label class="form-label">Phone</label>
                          <input 
                            v-model="form.contactInfo.phone" 
                            type="tel" 
                            class="form-control" 
                            placeholder="+1 (555) 123-4567"
                          >
                        </div>
                      </div>
                    </div>
                    
                    <!-- Location Information -->
                    <div class="col-12">
                      <h6 class="border-bottom pb-2 mb-3">Location Information</h6>
                      <div class="row g-3">
                        <div class="col-md-4">
                          <label class="form-label">Country</label>
                          <input 
                            v-model="form.location.country" 
                            type="text" 
                            class="form-control" 
                            placeholder="United States"
                          >
                        </div>
                        
                        <div class="col-md-4">
                          <label class="form-label">State/Province</label>
                          <input 
                            v-model="form.location.state" 
                            type="text" 
                            class="form-control" 
                            placeholder="California"
                          >
                        </div>
                        
                        <div class="col-md-4">
                          <label class="form-label">City</label>
                          <input 
                            v-model="form.location.city" 
                            type="text" 
                            class="form-control" 
                            placeholder="San Francisco"
                          >
                        </div>
                        
                        <div class="col-12">
                          <label class="form-label">Address</label>
                          <textarea 
                            v-model="form.location.address" 
                            class="form-control" 
                            rows="2" 
                            placeholder="Street address"
                          ></textarea>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Step 5: Review & Submit -->
                <div v-if="currentStep === 4" class="step-content">
                  <div class="review-section">
                    <h6 class="mb-3">Review Your Tender</h6>
                    
                    <div class="card mb-3">
                      <div class="card-body">
                        <h6 class="card-title">Basic Information</h6>
                        <div class="row">
                          <div class="col-md-6">
                            <p><strong>Title:</strong> {{ form.title }}</p>
                            <p><strong>Category:</strong> {{ form.category }}</p>
                            <p><strong>Organization:</strong> {{ form.organization }}</p>
                          </div>
                          <div class="col-md-6">
                            <p><strong>Estimated Value:</strong> ${{ formatCurrency(form.estimatedValue) }}</p>
                            <p><strong>Deadline:</strong> {{ formatDate(form.deadline) }}</p>
                          </div>
                        </div>
                        <p><strong>Description:</strong> {{ form.description.substring(0, 200) }}...</p>
                      </div>
                    </div>
                    
                    <div class="card mb-3">
                      <div class="card-body">
                        <h6 class="card-title">Requirements ({{ form.requirements.length }})</h6>
                        <ul class="list-unstyled">
                          <li v-for="req in form.requirements" :key="req.title" class="mb-1">
                            <i :class="req.mandatory ? 'fas fa-star text-warning' : 'far fa-circle text-muted'" class="me-2"></i>
                            {{ req.title }}
                          </li>
                        </ul>
                      </div>
                    </div>
                    
                    <div class="card mb-3">
                      <div class="card-body">
                        <h6 class="card-title">Evaluation Criteria</h6>
                        <div class="table-responsive">
                          <table class="table table-sm">
                            <thead>
                              <tr>
                                <th>Criterion</th>
                                <th>Weight</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr v-for="criteria in form.evaluationCriteria" :key="criteria.criterion">
                                <td>{{ criteria.criterion }}</td>
                                <td>{{ criteria.weight }}%</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                    
                    <div class="alert alert-warning">
                      <i class="fas fa-exclamation-triangle me-2"></i>
                      <strong>Important:</strong> Once created, this tender will be published on the blockchain and cannot be easily modified.
                    </div>
                  </div>
                </div>
              </form>
            </div>
            
            <!-- Card Footer with Navigation -->
            <div class="card-footer">
              <div class="d-flex justify-content-between">
                <button 
                  v-if="currentStep > 0"
                  @click="previousStep" 
                  type="button" 
                  class="btn btn-outline-secondary"
                >
                  <i class="fas fa-arrow-left me-2"></i>
                  Previous
                </button>
                <div v-else></div>
                
                <div>
                  <button 
                    v-if="currentStep < steps.length - 1"
                    @click="nextStep" 
                    type="button" 
                    class="btn btn-primary"
                    :disabled="!canProceed"
                  >
                    Next
                    <i class="fas fa-arrow-right ms-2"></i>
                  </button>
                  
                  <button 
                    v-else
                    @click="submitTender" 
                    type="button" 
                    class="btn btn-success"
                    :disabled="submitting || !isValid"
                  >
                    <span v-if="submitting" class="spinner-border spinner-border-sm me-2"></span>
                    <i v-else class="fas fa-rocket me-2"></i>
                    {{ submitting ? 'Creating...' : 'Create Tender' }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/userStore'
import { useTenderStore } from '../stores/tenderStore'
import { useToast } from 'vue-toastification'
import { format } from 'date-fns'

export default {
  name: 'CreateTender',
  setup() {
    const router = useRouter()
    const userStore = useUserStore()
    const tenderStore = useTenderStore()
    const toast = useToast()
    
    const currentStep = ref(0)
    const submitting = ref(false)
    const errors = ref({})
    
    const steps = [
      { title: 'Basic Info', icon: 'fas fa-info-circle' },
      { title: 'Requirements', icon: 'fas fa-list-check' },
      { title: 'Evaluation', icon: 'fas fa-chart-bar' },
      { title: 'Contact', icon: 'fas fa-address-card' },
      { title: 'Review', icon: 'fas fa-eye' }
    ]
    
    const form = ref({
      title: '',
      description: '',
      category: '',
      organization: '',
      estimatedValue: 0,
      deadline: '',
      requirements: [
        { title: '', description: '', mandatory: true }
      ],
      evaluationCriteria: [
        { criterion: '', weight: 0, description: '' }
      ],
      contactInfo: {
        name: '',
        email: '',
        phone: '',
        department: ''
      },
      location: {
        country: '',
        state: '',
        city: '',
        address: ''
      }
    })

    const minDate = computed(() => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      return tomorrow.toISOString().slice(0, 16)
    })

    const totalWeight = computed(() => {
      return form.value.evaluationCriteria.reduce((sum, criteria) => sum + (criteria.weight || 0), 0)
    })

    const canProceed = computed(() => {
      switch (currentStep.value) {
        case 0:
          return form.value.title && form.value.description && form.value.category && 
                 form.value.organization && form.value.estimatedValue > 0 && form.value.deadline
        case 1:
          return form.value.requirements.every(req => req.title && req.description)
        case 2:
          return form.value.evaluationCriteria.every(criteria => criteria.criterion && criteria.weight > 0) &&
                 totalWeight.value === 100
        case 3:
          return form.value.contactInfo.name && form.value.contactInfo.email
        default:
          return true
      }
    })

    const isValid = computed(() => {
      return canProceed.value && totalWeight.value === 100
    })

    const formatCurrency = (value) => {
      return new Intl.NumberFormat('en-US').format(value)
    }

    const formatDate = (dateString) => {
      if (!dateString) return ''
      return format(new Date(dateString), 'MMM dd, yyyy HH:mm')
    }

    const goToStep = (step) => {
      if (step <= currentStep.value || (step === currentStep.value + 1 && canProceed.value)) {
        currentStep.value = step
      }
    }

    const nextStep = () => {
      if (canProceed.value && currentStep.value < steps.length - 1) {
        currentStep.value++
        validateCurrentStep()
      }
    }

    const previousStep = () => {
      if (currentStep.value > 0) {
        currentStep.value--
      }
    }

    const addRequirement = () => {
      form.value.requirements.push({
        title: '',
        description: '',
        mandatory: true
      })
    }

    const removeRequirement = (index) => {
      form.value.requirements.splice(index, 1)
    }

    const addCriteria = () => {
      form.value.evaluationCriteria.push({
        criterion: '',
        weight: 0,
        description: ''
      })
    }

    const removeCriteria = (index) => {
      form.value.evaluationCriteria.splice(index, 1)
    }

    const validateCurrentStep = () => {
      errors.value = {}
      
      if (currentStep.value === 0) {
        if (!form.value.title) errors.value.title = 'Title is required'
        if (!form.value.description) errors.value.description = 'Description is required'
        if (!form.value.category) errors.value.category = 'Category is required'
        if (!form.value.organization) errors.value.organization = 'Organization is required'
        if (!form.value.estimatedValue || form.value.estimatedValue <= 0) {
          errors.value.estimatedValue = 'Estimated value must be greater than 0'
        }
        if (!form.value.deadline) errors.value.deadline = 'Deadline is required'
      }
    }

    const submitTender = async () => {
      if (!userStore.user) {
        toast.error('Please connect your wallet first')
        return
      }

      if (!isValid.value) {
        toast.error('Please complete all required fields')
        return
      }

      try {
        submitting.value = true
        
        const tenderData = {
          ...form.value,
          createdBy: userStore.user.address,
          status: 'open'
        }
        
        const newTender = await tenderStore.createTender(tenderData)
        
        toast.success('Tender created successfully!')
        router.push(`/tender/${newTender.id}`)
        
      } catch (error) {
        console.error('Failed to create tender:', error)
        toast.error('Failed to create tender: ' + error.message)
      } finally {
        submitting.value = false
      }
    }

    onMounted(() => {
      if (!userStore.user) {
        toast.error('Please connect your wallet first')
        router.push('/tenders')
        return
      }
      
      if (userStore.user.role !== 'admin') {
        toast.error('Only administrators can create tenders')
        router.push('/tenders')
        return
      }
    })

    return {
      currentStep,
      submitting,
      errors,
      steps,
      form,
      minDate,
      totalWeight,
      canProceed,
      isValid,
      formatCurrency,
      formatDate,
      goToStep,
      nextStep,
      previousStep,
      addRequirement,
      removeRequirement,
      addCriteria,
      removeCriteria,
      submitTender
    }
  }
}
</script>

<style scoped>
.progress-steps {
  margin-bottom: 2rem;
}

.step-item {
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.step-item:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 20px;
  right: -50%;
  width: 100%;
  height: 2px;
  background-color: #dee2e6;
  z-index: 1;
}

.step-item.completed:not(:last-child)::after {
  background-color: var(--bs-success);
}

.step-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #dee2e6;
  color: #6c757d;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 0.5rem;
  font-weight: bold;
  position: relative;
  z-index: 2;
  transition: all 0.3s ease;
}

.step-item.active .step-circle {
  background-color: var(--bs-primary);
  color: white;
}

.step-item.completed .step-circle {
  background-color: var(--bs-success);
  color: white;
}

.step-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #6c757d;
}

.step-item.active .step-label {
  color: var(--bs-primary);
}

.step-item.completed .step-label {
  color: var(--bs-success);
}

.step-content {
  min-height: 400px;
}

.requirement-item,
.criteria-item {
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.review-section .card {
  border-left: 4px solid var(--bs-primary);
}

@media (max-width: 768px) {
  .step-item:not(:last-child)::after {
    display: none;
  }
  
  .step-circle {
    width: 35px;
    height: 35px;
  }
  
  .step-label {
    font-size: 0.75rem;
  }
}
</style>
