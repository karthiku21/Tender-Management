<template>
  <div class="submit-bid-page">
    <div class="container py-4">
      <div class="row justify-content-center">
        <div class="col-lg-8">
          <!-- Page Header -->
          <div class="text-center mb-4">
            <h1 class="display-6 fw-bold">Submit Your Bid</h1>
            <p class="text-muted">Submit a competitive bid for this tender opportunity</p>
          </div>

          <!-- Tender Info Card -->
          <div v-if="tender" class="card mb-4">
            <div class="card-header bg-primary text-white">
              <h5 class="mb-0">Tender Information</h5>
            </div>
            <div class="card-body">
              <h6>{{ tender.title }}</h6>
              <p class="text-muted">{{ tender.description.substring(0, 200) }}...</p>
              <div class="row">
                <div class="col-md-6">
                  <small class="text-muted">Estimated Value:</small>
                  <p class="fw-bold text-success">${{ formatCurrency(tender.estimatedValue) }}</p>
                </div>
                <div class="col-md-6">
                  <small class="text-muted">Deadline:</small>
                  <p class="fw-bold">{{ formatDate(tender.deadline) }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Bid Form -->
          <div class="card">
            <div class="card-header">
              <h5 class="mb-0">Bid Details</h5>
            </div>
            <div class="card-body">
              <form @submit.prevent="submitBid">
                <div class="row g-3">
                  <!-- Company Information -->
                  <div class="col-12">
                    <h6 class="border-bottom pb-2 mb-3">Company Information</h6>
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label">Company Name *</label>
                    <input 
                      v-model="form.companyName" 
                      type="text" 
                      class="form-control" 
                      required
                    >
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label">Contact Person *</label>
                    <input 
                      v-model="form.contactPerson.name" 
                      type="text" 
                      class="form-control" 
                      required
                    >
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label">Email *</label>
                    <input 
                      v-model="form.contactPerson.email" 
                      type="email" 
                      class="form-control" 
                      required
                    >
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label">Phone *</label>
                    <input 
                      v-model="form.contactPerson.phone" 
                      type="tel" 
                      class="form-control" 
                      required
                    >
                  </div>

                  <!-- Financial Proposal -->
                  <div class="col-12">
                    <h6 class="border-bottom pb-2 mb-3 mt-4">Financial Proposal</h6>
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label">Bid Amount (USD) *</label>
                    <div class="input-group">
                      <span class="input-group-text">$</span>
                      <input 
                        v-model.number="form.bidAmount" 
                        type="number" 
                        class="form-control" 
                        min="0" 
                        step="0.01" 
                        required
                      >
                    </div>
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label">Payment Terms</label>
                    <input 
                      v-model="form.paymentTerms" 
                      type="text" 
                      class="form-control" 
                      placeholder="e.g., 30 days from invoice"
                    >
                  </div>

                  <!-- Timeline -->
                  <div class="col-12">
                    <h6 class="border-bottom pb-2 mb-3 mt-4">Project Timeline</h6>
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label">Start Date *</label>
                    <input 
                      v-model="form.proposedTimeline.startDate" 
                      type="date" 
                      class="form-control" 
                      required
                    >
                  </div>
                  
                  <div class="col-md-6">
                    <label class="form-label">End Date *</label>
                    <input 
                      v-model="form.proposedTimeline.endDate" 
                      type="date" 
                      class="form-control" 
                      required
                    >
                  </div>

                  <!-- Technical Proposal -->
                  <div class="col-12">
                    <h6 class="border-bottom pb-2 mb-3 mt-4">Technical Proposal</h6>
                  </div>
                  
                  <div class="col-12">
                    <label class="form-label">Technical Approach *</label>
                    <textarea 
                      v-model="form.technicalProposal.approach" 
                      class="form-control" 
                      rows="4" 
                      placeholder="Describe your technical approach to this project"
                      required
                    ></textarea>
                  </div>
                  
                  <div class="col-12">
                    <label class="form-label">Methodology</label>
                    <textarea 
                      v-model="form.technicalProposal.methodology" 
                      class="form-control" 
                      rows="3" 
                      placeholder="Explain your methodology and processes"
                    ></textarea>
                  </div>

                  <!-- Previous Experience -->
                  <div class="col-12">
                    <h6 class="border-bottom pb-2 mb-3 mt-4">Company Profile</h6>
                  </div>
                  
                  <div class="col-md-4">
                    <label class="form-label">Established Year</label>
                    <input 
                      v-model.number="form.companyProfile.establishedYear" 
                      type="number" 
                      class="form-control" 
                      min="1900" 
                      :max="new Date().getFullYear()"
                    >
                  </div>
                  
                  <div class="col-md-4">
                    <label class="form-label">Employee Count</label>
                    <input 
                      v-model.number="form.companyProfile.employeeCount" 
                      type="number" 
                      class="form-control" 
                      min="1"
                    >
                  </div>
                  
                  <div class="col-md-4">
                    <label class="form-label">Annual Revenue (USD)</label>
                    <input 
                      v-model.number="form.companyProfile.annualRevenue" 
                      type="number" 
                      class="form-control" 
                      min="0"
                    >
                  </div>
                </div>

                <!-- Submit Button -->
                <div class="d-flex justify-content-between mt-4">
                  <router-link :to="`/tender/${tenderId}`" class="btn btn-outline-secondary">
                    <i class="fas fa-arrow-left me-2"></i>
                    Back to Tender
                  </router-link>
                  
                  <button 
                    type="submit" 
                    class="btn btn-success btn-lg" 
                    :disabled="submitting"
                  >
                    <span v-if="submitting" class="spinner-border spinner-border-sm me-2"></span>
                    <i v-else class="fas fa-paper-plane me-2"></i>
                    {{ submitting ? 'Submitting...' : 'Submit Bid' }}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../stores/userStore'
import { useTenderStore } from '../stores/tenderStore'
import { useToast } from 'vue-toastification'
import { format } from 'date-fns'

export default {
  name: 'SubmitBid',
  props: {
    tenderId: {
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
    
    const tender = ref(null)
    const submitting = ref(false)
    
    const form = ref({
      companyName: '',
      contactPerson: {
        name: '',
        email: '',
        phone: '',
        position: ''
      },
      bidAmount: 0,
      paymentTerms: '',
      proposedTimeline: {
        startDate: '',
        endDate: ''
      },
      technicalProposal: {
        approach: '',
        methodology: ''
      },
      companyProfile: {
        establishedYear: new Date().getFullYear(),
        employeeCount: 0,
        annualRevenue: 0
      }
    })

    const formatCurrency = (value) => {
      return new Intl.NumberFormat('en-US').format(value)
    }

    const formatDate = (date) => {
      return format(new Date(date), 'MMM dd, yyyy HH:mm')
    }

    const submitBid = async () => {
      if (!userStore.user) {
        toast.error('Please connect your wallet first')
        return
      }

      try {
        submitting.value = true
        
        const bidData = {
          ...form.value,
          tenderId: props.tenderId,
          bidder: userStore.user.address
        }
        
        console.log('Submitting bid with data:', bidData)
        
        const result = await tenderStore.submitBid(props.tenderId, bidData)
        
        console.log('Bid submitted successfully:', result)
        toast.success('Bid submitted successfully!')
        
        // Navigate to My Bids page to see the submitted bid
        router.push('/my-bids')
        
      } catch (error) {
        console.error('Failed to submit bid:', error)
        toast.error('Failed to submit bid: ' + error.message)
      } finally {
        submitting.value = false
      }
    }

    onMounted(async () => {
      if (!userStore.user) {
        toast.error('Please connect your wallet first')
        router.push(`/tender/${props.tenderId}`)
        return
      }

      try {
        tender.value = await tenderStore.fetchTenderById(props.tenderId)
        
        if (tender.value.status !== 'open') {
          toast.error('This tender is no longer accepting bids')
          router.push(`/tender/${props.tenderId}`)
          return
        }
        
        if (new Date(tender.value.deadline) <= new Date()) {
          toast.error('The deadline for this tender has passed')
          router.push(`/tender/${props.tenderId}`)
          return
        }
        
      } catch (error) {
        console.error('Failed to load tender:', error)
        toast.error('Failed to load tender details')
        router.push('/tenders')
      }
    })

    return {
      tender,
      form,
      submitting,
      formatCurrency,
      formatDate,
      submitBid
    }
  }
}
</script>

<style scoped>
.submit-bid-page {
  background-color: #f8f9fa;
  min-height: 100vh;
}

.card {
  border: none;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.form-control:focus {
  border-color: var(--bs-success);
  box-shadow: 0 0 0 0.2rem rgba(25, 135, 84, 0.25);
}

.btn-success {
  background: linear-gradient(135deg, var(--bs-success), #146c43);
  border: none;
}

.btn-success:hover {
  background: linear-gradient(135deg, #146c43, #0f5132);
  transform: translateY(-1px);
}
</style>
