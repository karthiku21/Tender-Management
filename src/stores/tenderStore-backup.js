import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'

export const useTenderStore = defineStore('tender', () => {
  const tenders = ref([])
  const currentTender = ref(null)
  const loading = ref(false)
  const error = ref(null)

  // API base URL
  const API_BASE = '/api/tenders'

  // Computed properties
  const activeTenders = computed(() => 
    tenders.value.filter(tender => tender.status === 'open')
  )

  const myTenders = computed(() => {
    // This will be computed dynamically when user store is available
    return tenders.value.filter(tender => {
      // For now, return all tenders. This can be filtered in components
      return true
    })
  })

  const closedTenders = computed(() => 
    tenders.value.filter(tender => tender.status === 'closed')
  )

  // Actions
  const fetchTenders = async () => {
    try {
      loading.value = true
      error.value = null
      
      // Mock data for demonstration
      const mockTenders = [
        {
          id: '1',
          title: 'Construction of New Office Building',
          description: 'We are seeking qualified contractors for the construction of a modern 5-story office building with sustainable features.',
          budget: '500000',
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
          status: 'open',
          category: 'Construction',
          createdBy: '0xABCD...1234',
          createdAt: new Date().toISOString(),
          requirements: ['Valid construction license', 'Insurance coverage', 'Previous experience'],
          bids: []
        },
        {
          id: '2',
          title: 'IT Infrastructure Upgrade',
          description: 'Complete overhaul of our IT infrastructure including servers, networking equipment, and security systems.',
          budget: '150000',
          deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(), // 21 days from now
          status: 'open',
          category: 'Technology',
          createdBy: '0xEFGH...5678',
          createdAt: new Date().toISOString(),
          requirements: ['IT certification', 'Support services', '24/7 availability'],
          bids: []
        },
        {
          id: '3',
          title: 'Marketing Campaign Design',
          description: 'Create a comprehensive marketing campaign for our new product launch including digital and print materials.',
          budget: '75000',
          deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days from now
          status: 'open',
          category: 'Marketing',
          createdBy: '0xIJKL...9012',
          createdAt: new Date().toISOString(),
          requirements: ['Portfolio submission', 'Creative brief presentation', 'Timeline proposal'],
          bids: []
        }
      ]
      
      tenders.value = mockTenders
      
      /* 
      // Real API call (commented out for demo)
      const response = await axios.get(API_BASE)
      tenders.value = response.data
      */
    } catch (err) {
      error.value = err.message
      console.error('Failed to fetch tenders:', err)
    } finally {
      loading.value = false
    }
  }
      error.value = null
      const response = await axios.get(API_BASE)
      tenders.value = response.data
    } catch (err) {
      error.value = err.message
      console.error('Failed to fetch tenders:', err)
    } finally {
      loading.value = false
    }
  }

  const fetchTenderById = async (id) => {
    try {
      loading.value = true
      error.value = null
      const response = await axios.get(`${API_BASE}/${id}`)
      currentTender.value = response.data
      return response.data
    } catch (err) {
      error.value = err.message
      console.error('Failed to fetch tender:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const createTender = async (tenderData) => {
    try {
      loading.value = true
      error.value = null
      const response = await axios.post(API_BASE, tenderData)
      tenders.value.unshift(response.data)
      return response.data
    } catch (err) {
      error.value = err.message
      console.error('Failed to create tender:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateTender = async (id, tenderData) => {
    try {
      loading.value = true
      error.value = null
      const response = await axios.put(`${API_BASE}/${id}`, tenderData)
      const index = tenders.value.findIndex(t => t.id === id)
      if (index !== -1) {
        tenders.value[index] = response.data
      }
      return response.data
    } catch (err) {
      error.value = err.message
      console.error('Failed to update tender:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const deleteTender = async (id) => {
    try {
      loading.value = true
      error.value = null
      await axios.delete(`${API_BASE}/${id}`)
      tenders.value = tenders.value.filter(t => t.id !== id)
    } catch (err) {
      error.value = err.message
      console.error('Failed to delete tender:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const submitBid = async (tenderId, bidData) => {
    try {
      loading.value = true
      error.value = null
      const response = await axios.post(`${API_BASE}/${tenderId}/bids`, bidData)
      
      // Update the tender with the new bid
      const tenderIndex = tenders.value.findIndex(t => t.id === tenderId)
      if (tenderIndex !== -1) {
        if (!tenders.value[tenderIndex].bids) {
          tenders.value[tenderIndex].bids = []
        }
        tenders.value[tenderIndex].bids.push(response.data)
      }
      
      return response.data
    } catch (err) {
      error.value = err.message
      console.error('Failed to submit bid:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const awardTender = async (tenderId, bidId) => {
    try {
      loading.value = true
      error.value = null
      const response = await axios.post(`${API_BASE}/${tenderId}/award`, { bidId })
      
      // Update tender status
      const tenderIndex = tenders.value.findIndex(t => t.id === tenderId)
      if (tenderIndex !== -1) {
        tenders.value[tenderIndex].status = 'awarded'
        tenders.value[tenderIndex].awardedBid = bidId
      }
      
      return response.data
    } catch (err) {
      error.value = err.message
      console.error('Failed to award tender:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const getTenderBids = async (tenderId) => {
    try {
      loading.value = true
      error.value = null
      const response = await axios.get(`${API_BASE}/${tenderId}/bids`)
      return response.data
    } catch (err) {
      error.value = err.message
      console.error('Failed to fetch bids:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const searchTenders = async (searchParams) => {
    try {
      loading.value = true
      error.value = null
      const response = await axios.get(`${API_BASE}/search`, { params: searchParams })
      return response.data
    } catch (err) {
      error.value = err.message
      console.error('Failed to search tenders:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // Reset store
  const reset = () => {
    tenders.value = []
    currentTender.value = null
    loading.value = false
    error.value = null
  }

  return {
    // State
    tenders,
    currentTender,
    loading,
    error,
    
    // Computed
    activeTenders,
    myTenders,
    closedTenders,
    
    // Actions
    fetchTenders,
    fetchTenderById,
    createTender,
    updateTender,
    deleteTender,
    submitBid,
    awardTender,
    getTenderBids,
    searchTenders,
    reset
  }
})
