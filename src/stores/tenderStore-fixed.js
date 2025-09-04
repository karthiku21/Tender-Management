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

  const fetchTenderById = async (id) => {
    try {
      loading.value = true
      error.value = null
      
      // Find tender in mock data
      const tender = tenders.value.find(t => t.id === id)
      if (tender) {
        currentTender.value = tender
      } else {
        throw new Error('Tender not found')
      }
      
      /*
      // Real API call (commented out for demo)
      const response = await axios.get(`${API_BASE}/${id}`)
      currentTender.value = response.data
      */
    } catch (err) {
      error.value = err.message
      console.error('Failed to fetch tender:', err)
    } finally {
      loading.value = false
    }
  }

  const createTender = async (tenderData) => {
    try {
      loading.value = true
      error.value = null
      
      // Mock creation for demo
      const newTender = {
        id: (tenders.value.length + 1).toString(),
        ...tenderData,
        status: 'open',
        createdAt: new Date().toISOString(),
        bids: []
      }
      
      tenders.value.push(newTender)
      
      /*
      // Real API call (commented out for demo)
      const response = await axios.post(API_BASE, tenderData)
      tenders.value.push(response.data)
      */
      
      return newTender
    } catch (err) {
      error.value = err.message
      console.error('Failed to create tender:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const submitBid = async (tenderId, bidData) => {
    try {
      loading.value = true
      error.value = null
      
      // Find tender and add bid
      const tender = tenders.value.find(t => t.id === tenderId)
      if (tender) {
        const newBid = {
          id: (tender.bids.length + 1).toString(),
          ...bidData,
          submittedAt: new Date().toISOString(),
          status: 'pending'
        }
        tender.bids.push(newBid)
      }
      
      /*
      // Real API call (commented out for demo)
      const response = await axios.post(`${API_BASE}/${tenderId}/bids`, bidData)
      const tender = tenders.value.find(t => t.id === tenderId)
      if (tender) {
        tender.bids.push(response.data)
      }
      */
    } catch (err) {
      error.value = err.message
      console.error('Failed to submit bid:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateTenderStatus = async (tenderId, status) => {
    try {
      loading.value = true
      error.value = null
      
      // Update tender status in mock data
      const tender = tenders.value.find(t => t.id === tenderId)
      if (tender) {
        tender.status = status
      }
      
      /*
      // Real API call (commented out for demo)
      await axios.patch(`${API_BASE}/${tenderId}`, { status })
      const tender = tenders.value.find(t => t.id === tenderId)
      if (tender) {
        tender.status = status
      }
      */
    } catch (err) {
      error.value = err.message
      console.error('Failed to update tender status:', err)
      throw err
    } finally {
      loading.value = false
    }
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
    submitBid,
    updateTenderStatus
  }
})
