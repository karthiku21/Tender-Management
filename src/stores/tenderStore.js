import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useTenderStore = defineStore('tender', () => {
  const tenders = ref([])
  const bids = ref([])
  const currentTender = ref(null)
  const loading = ref(false)
  const error = ref(null)

  // Storage keys for localStorage
  const STORAGE_KEYS = {
    TENDERS: 'tenderchain_tenders',
    BIDS: 'tenderchain_bids'
  }

  // Load data from localStorage
  const loadFromStorage = () => {
    try {
      const storedTenders = localStorage.getItem(STORAGE_KEYS.TENDERS)
      const storedBids = localStorage.getItem(STORAGE_KEYS.BIDS)
      
      if (storedTenders) {
        tenders.value = JSON.parse(storedTenders)
        console.log('Loaded tenders from storage:', tenders.value.length)
      }
      
      if (storedBids) {
        bids.value = JSON.parse(storedBids)
        console.log('Loaded bids from storage:', bids.value.length)
      }
      
      // Initialize sample data if empty
      initializeSampleData()
    } catch (error) {
      console.error('Failed to load from storage:', error)
    }
  }

  // Initialize with some sample data if empty
  const initializeSampleData = () => {
    if (tenders.value.length === 0) {
      console.log('Initializing sample tender data...')
      const sampleTenders = [
        {
          id: 'sample-1',
          title: 'Website Development Project',
          description: 'Looking for a skilled web developer to create a modern responsive website with React.js frontend and Node.js backend.',
          budget: '5000 ETH',
          estimatedValue: 5000,
          category: 'software',
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'active',
          createdAt: new Date().toISOString(),
          createdBy: 'admin',
          bidsCount: 0
        },
        {
          id: 'sample-2',
          title: 'Office Building Construction',
          description: 'Construction of a 3-story office building with modern amenities and parking facilities.',
          budget: '50000 ETH',
          estimatedValue: 50000,
          category: 'construction',
          deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'active',
          createdAt: new Date().toISOString(),
          createdBy: 'admin',
          bidsCount: 0
        }
      ]
      
      tenders.value = sampleTenders
      saveToStorage()
      console.log('Sample tenders initialized:', tenders.value.length)
    }
    
    if (bids.value.length === 0) {
      console.log('Initializing sample bid data...')
      const sampleBids = [
        {
          id: 'bid-sample-1',
          tenderId: 'sample-1',
          vendorAddress: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
          companyName: 'TechSolutions LLC',
          contactEmail: 'contact@techsolutions.com',
          contactPhone: '+1-555-0123',
          bidAmount: '4500',
          deliveryTime: '30',
          experience: '5',
          proposal: 'We will deliver a high-quality website using the latest technologies and best practices.',
          technicalApproach: 'Using React.js for frontend and Node.js/Express for backend with MongoDB database.',
          submittedAt: new Date().toISOString(),
          status: 'pending'
        },
        {
          id: 'bid-sample-2',
          tenderId: 'sample-2',
          vendorAddress: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
          companyName: 'BuildCorp Construction',
          contactEmail: 'info@buildcorp.com',
          contactPhone: '+1-555-0456',
          bidAmount: '45000',
          deliveryTime: '180',
          experience: '15',
          proposal: 'We have extensive experience in commercial building construction with a focus on quality and timely delivery.',
          technicalApproach: 'Using modern construction techniques with eco-friendly materials and advanced project management.',
          submittedAt: new Date().toISOString(),
          status: 'pending'
        }
      ]
      
      bids.value = sampleBids
      saveToStorage()
      console.log('Sample bids initialized:', bids.value.length)
    }
  }

  // Save data to localStorage
  const saveToStorage = () => {
    try {
      localStorage.setItem(STORAGE_KEYS.TENDERS, JSON.stringify(tenders.value))
      localStorage.setItem(STORAGE_KEYS.BIDS, JSON.stringify(bids.value))
      console.log('Data saved to storage - Tenders:', tenders.value.length, 'Bids:', bids.value.length)
    } catch (error) {
      console.error('Failed to save to storage:', error)
    }
  }

  // Computed properties
  const activeTenders = computed(() => 
    tenders.value.filter(tender => tender.status === 'open')
  )

  const myTenders = computed(() => {
    return tenders.value.filter(tender => true) // Show all for demo
  })

  const closedTenders = computed(() => 
    tenders.value.filter(tender => tender.status === 'closed')
  )

  // Bid-related computed properties
  const myBids = computed(() => {
    return bids.value.filter(bid => bid.vendorAddress) // Will be filtered by current user
  })

  const allBids = computed(() => {
    return bids.value
  })

  const getBidsByTender = (tenderId) => {
    return bids.value.filter(bid => bid.tenderId === tenderId)
  }

  const getBidsByVendor = (vendorAddress) => {
    return bids.value.filter(bid => bid.vendorAddress === vendorAddress)
  }

  // Actions
  const fetchTenders = async () => {
    try {
      loading.value = true
      error.value = null
      
      // First load from storage
      loadFromStorage()
      
      // If no tenders in storage, load mock data
      if (tenders.value.length === 0) {
        // Mock data for demonstration
        const mockTenders = [
        {
          id: '1',
          title: 'Construction of New Office Building',
          description: 'We are seeking qualified contractors for the construction of a modern 5-story office building with sustainable features including LEED certification, solar panels, and energy-efficient systems.',
          budget: '500000',
          estimatedValue: 500000,
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          publishDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'open',
          category: 'Construction',
          organization: 'ABC Corporation',
          location: {
            city: 'New York',
            state: 'NY',
            country: 'USA'
          },
          contactInfo: {
            name: 'John Smith',
            department: 'Procurement',
            email: 'john.smith@abc.corp',
            phone: '+1-555-0123'
          },
          requirements: [
            { title: 'Valid construction license', description: 'Must have active general contractor license', mandatory: true },
            { title: 'Insurance coverage', description: 'Minimum $2M liability insurance', mandatory: true },
            { title: 'Previous experience', description: 'At least 3 similar projects in last 5 years', mandatory: false }
          ],
          evaluationCriteria: [
            { criterion: 'Price', weight: 40, description: 'Competitive pricing' },
            { criterion: 'Experience', weight: 30, description: 'Previous project experience' },
            { criterion: 'Timeline', weight: 20, description: 'Project completion schedule' },
            { criterion: 'Quality', weight: 10, description: 'Quality of proposal' }
          ],
          documents: [
            { name: 'Building Plans', type: 'drawing', url: '#' },
            { name: 'Technical Specifications', type: 'specification', url: '#' },
            { name: 'Terms & Conditions', type: 'terms', url: '#' }
          ],
          bidCount: 3,
          createdBy: '0xABCD...1234',
          createdAt: new Date().toISOString(),
          bids: []
        },
        {
          id: '2',
          title: 'IT Infrastructure Upgrade',
          description: 'Complete overhaul of our IT infrastructure including servers, networking equipment, security systems, and cloud migration services. The project includes hardware procurement, installation, configuration, and staff training.',
          budget: '150000',
          estimatedValue: 150000,
          deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
          publishDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'open',
          category: 'Technology',
          organization: 'TechStart Solutions',
          location: {
            city: 'San Francisco',
            state: 'CA',
            country: 'USA'
          },
          contactInfo: {
            name: 'Sarah Johnson',
            department: 'IT Operations',
            email: 'sarah.johnson@techstart.com',
            phone: '+1-555-0456'
          },
          requirements: [
            { title: 'IT certification', description: 'CompTIA, Cisco, or equivalent certifications', mandatory: true },
            { title: 'Support services', description: 'Minimum 1-year warranty and support', mandatory: true },
            { title: '24/7 availability', description: 'Emergency support availability', mandatory: false }
          ],
          evaluationCriteria: [
            { criterion: 'Technical Expertise', weight: 35, description: 'Technical capabilities and certifications' },
            { criterion: 'Cost', weight: 30, description: 'Total cost of ownership' },
            { criterion: 'Support', weight: 25, description: 'Support and maintenance services' },
            { criterion: 'Timeline', weight: 10, description: 'Implementation timeline' }
          ],
          documents: [
            { name: 'Current Infrastructure Report', type: 'specification', url: '#' },
            { name: 'Security Requirements', type: 'specification', url: '#' },
            { name: 'Contract Terms', type: 'terms', url: '#' }
          ],
          bidCount: 5,
          createdBy: '0xEFGH...5678',
          createdAt: new Date().toISOString(),
          bids: []
        },
        {
          id: '3',
          title: 'Marketing Campaign Design',
          description: 'Create a comprehensive marketing campaign for our new product launch including digital marketing materials, print advertisements, social media content, and brand guidelines.',
          budget: '75000',
          estimatedValue: 75000,
          deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
          publishDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          status: 'open',
          category: 'Marketing',
          organization: 'InnovateCorp',
          location: {
            city: 'Chicago',
            state: 'IL',
            country: 'USA'
          },
          contactInfo: {
            name: 'Mike Brown',
            department: 'Marketing',
            email: 'mike.brown@innovatecorp.com',
            phone: '+1-555-0789'
          },
          requirements: [
            { title: 'Portfolio submission', description: 'Recent portfolio of similar campaigns', mandatory: true },
            { title: 'Creative brief presentation', description: 'Initial creative concepts presentation', mandatory: true },
            { title: 'Timeline proposal', description: 'Detailed project timeline', mandatory: false }
          ],
          evaluationCriteria: [
            { criterion: 'Creativity', weight: 40, description: 'Creative quality and innovation' },
            { criterion: 'Experience', weight: 30, description: 'Relevant industry experience' },
            { criterion: 'Cost', weight: 20, description: 'Cost effectiveness' },
            { criterion: 'Timeline', weight: 10, description: 'Delivery schedule' }
          ],
          documents: [
            { name: 'Brand Guidelines', type: 'specification', url: '#' },
            { name: 'Product Information', type: 'specification', url: '#' },
            { name: 'Campaign Brief', type: 'other', url: '#' }
          ],
          bidCount: 7,
          createdBy: '0xIJKL...9012',
          createdAt: new Date().toISOString(),
          bids: []
        }
      ]
      
        tenders.value = mockTenders
        saveToStorage() // Save mock data to storage
      }
      
      // Also fetch bids to ensure we have complete data
      if (bids.value.length === 0) {
        await fetchBids()
      }
      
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
      
      // Ensure tenders are loaded first
      if (tenders.value.length === 0) {
        await fetchTenders()
      }
      
      const tender = tenders.value.find(t => 
        t.id === id || t.id === parseInt(id) || t.id.toString() === id.toString()
      )
      
      if (tender) {
        currentTender.value = tender
        return tender
      } else {
        throw new Error(`Tender not found with ID: ${id}`)
      }
      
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
      
      const newTender = {
        id: (tenders.value.length + 1).toString(),
        ...tenderData,
        status: 'open',
        createdAt: new Date().toISOString(),
        bids: []
      }
      
      tenders.value.push(newTender)
      
      // Save to storage immediately
      saveToStorage()
      
      console.log('New tender created and saved:', newTender)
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
      
      // Find the tender
      const tender = tenders.value.find(t => t.id === tenderId || t.id === parseInt(tenderId))
      if (!tender) {
        throw new Error('Tender not found')
      }

      // Check if user already submitted a bid for this tender
      const existingBid = bids.value.find(bid => 
        bid.tenderId === tenderId && bid.vendorAddress === bidData.bidder
      )
      
      if (existingBid) {
        throw new Error('You have already submitted a bid for this tender')
      }
      
      // Generate new bid ID
      const newBidId = `bid_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      
      // Create timeline string from dates
      let timelineText = bidData.paymentTerms || 'Standard terms'
      if (bidData.proposedTimeline?.startDate && bidData.proposedTimeline?.endDate) {
        const startDate = new Date(bidData.proposedTimeline.startDate)
        const endDate = new Date(bidData.proposedTimeline.endDate)
        const months = Math.round((endDate - startDate) / (1000 * 60 * 60 * 24 * 30))
        timelineText = `${months} months (${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()})`
      }
      
      // Create new bid object
      const newBid = {
        id: newBidId,
        tenderId: tenderId.toString(),
        tenderTitle: tender.title,
        vendorAddress: bidData.bidder,
        vendorName: bidData.companyName || `Vendor ${bidData.bidder.slice(0, 6)}...${bidData.bidder.slice(-4)}`,
        bidAmount: bidData.bidAmount,
        proposedTimeline: timelineText,
        submissionDate: new Date().toISOString(),
        status: 'submitted',
        documents: bidData.documents || [],
        experience: `Company established ${bidData.companyProfile?.establishedYear || 'N/A'}, ${bidData.companyProfile?.employeeCount || 0} employees`,
        technicalScore: null,
        financialScore: null,
        overallScore: null,
        notes: null,
        evaluatedBy: null,
        evaluatedAt: null,
        // Additional bid details
        contactPerson: bidData.contactPerson,
        methodology: bidData.technicalProposal?.methodology || 'Not specified',
        approach: bidData.technicalProposal?.approach || 'Not specified',
        paymentTerms: bidData.paymentTerms,
        companyProfile: bidData.companyProfile
      }
      
      // Add to main bids array
      bids.value.push(newBid)
      
      // Update tender bid count and add to tender's local bids array
      if (!tender.bids) {
        tender.bids = []
      }
      tender.bids.push(newBid)
      tender.bidCount = tender.bids.length
      
      // Save to localStorage
      saveToStorage()
      
      console.log('Bid submitted successfully:', newBid)
      console.log('Total bids now:', bids.value.length)
      return newBid
      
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
      
      const tender = tenders.value.find(t => t.id === tenderId)
      if (tender) {
        tender.status = status
      }
      
    } catch (err) {
      error.value = err.message
      console.error('Failed to update tender status:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const getTenderBids = async (tenderId) => {
    try {
      const tender = tenders.value.find(t => t.id === tenderId || t.id === parseInt(tenderId))
      return tender ? tender.bids || [] : []
    } catch (err) {
      console.error('Failed to get tender bids:', err)
      return []
    }
  }

  const searchTenders = async (searchParams) => {
    try {
      let filteredTenders = [...tenders.value]
      
      if (searchParams.category) {
        filteredTenders = filteredTenders.filter(t => 
          t.category.toLowerCase() === searchParams.category.toLowerCase()
        )
      }
      
      if (searchParams.query) {
        filteredTenders = filteredTenders.filter(t => 
          t.title.toLowerCase().includes(searchParams.query.toLowerCase()) ||
          t.description.toLowerCase().includes(searchParams.query.toLowerCase())
        )
      }
      
      if (searchParams.limit) {
        filteredTenders = filteredTenders.slice(0, searchParams.limit)
      }
      
      return filteredTenders
    } catch (err) {
      console.error('Failed to search tenders:', err)
      return []
    }
  }

  const updateTender = async (id, updateData) => {
    try {
      loading.value = true
      error.value = null
      
      const index = tenders.value.findIndex(t => t.id === id || t.id === parseInt(id))
      if (index !== -1) {
        tenders.value[index] = { ...tenders.value[index], ...updateData }
        return tenders.value[index]
      } else {
        throw new Error('Tender not found')
      }
    } catch (err) {
      error.value = err.message
      console.error('Failed to update tender:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // Bid Management Functions
  const fetchBids = async () => {
    try {
      loading.value = true
      error.value = null
      
      // Load from storage first
      loadFromStorage()
      
      // Only load mock data if no real bids exist in storage
      if (bids.value.length === 0) {
        // Mock bid data for demonstration
        const mockBids = [
          {
            id: 'bid_demo_1',
            tenderId: '1',
            tenderTitle: 'Construction of New Office Building',
            vendorAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
            vendorName: 'BuildCorp Ltd.',
            bidAmount: 485000,
            proposedTimeline: '8 months',
            submissionDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'submitted',
            documents: ['proposal.pdf', 'timeline.pdf'],
            experience: '15+ years in commercial construction',
            technicalScore: 85,
            financialScore: 90,
            overallScore: 87.5,
            notes: 'Strong technical proposal with competitive pricing',
            evaluatedBy: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
            evaluatedAt: null
          },
          {
            id: 'bid_demo_2',
            tenderId: '1',
            tenderTitle: 'Construction of New Office Building',
            vendorAddress: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
            vendorName: 'Premier Construction Inc.',
            bidAmount: 520000,
            proposedTimeline: '7 months',
            submissionDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'under_review',
            documents: ['detailed_proposal.pdf', 'references.pdf'],
            experience: '20+ years, LEED certified projects',
            technicalScore: 92,
            financialScore: 78,
            overallScore: 85,
            notes: 'Excellent technical capabilities, higher cost',
            evaluatedBy: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
            evaluatedAt: new Date().toISOString()
          },
          {
            id: 'bid_demo_3',
            tenderId: '2',
            tenderTitle: 'IT Infrastructure Upgrade',
            vendorAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
            vendorName: 'TechSolutions Pro',
            bidAmount: 145000,
            proposedTimeline: '4 months',
            submissionDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'accepted',
            documents: ['tech_proposal.pdf', 'certifications.pdf'],
            experience: 'Cisco Gold Partner, 10+ years',
            technicalScore: 88,
            financialScore: 95,
            overallScore: 91.5,
            notes: 'Best value proposition, proven track record',
            evaluatedBy: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
            evaluatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
          },
          {
            id: 'bid_demo_4',
            tenderId: '3',
            tenderTitle: 'Software Development Services',
            vendorAddress: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
            vendorName: 'DevMasters LLC',
            bidAmount: 75000,
            proposedTimeline: '6 months',
            submissionDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
            status: 'rejected',
            documents: ['dev_proposal.pdf'],
            experience: '5+ years in web development',
            technicalScore: 70,
            financialScore: 85,
            overallScore: 77.5,
            notes: 'Limited experience with required technologies',
            evaluatedBy: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
            evaluatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
          }
        ]
        
        bids.value = mockBids
        saveToStorage() // Save mock data to storage
      }
      
      // Update tender bid counts (for all bids, including newly submitted ones)
      tenders.value.forEach(tender => {
        const tenderBids = bids.value.filter(bid => bid.tenderId === tender.id)
        tender.bidCount = tenderBids.length
        tender.bids = tenderBids
      })
      
    } catch (err) {
      error.value = err.message
      console.error('Failed to fetch bids:', err)
    } finally {
      loading.value = false
    }
  }

  const fetchBidById = async (bidId) => {
    try {
      loading.value = true
      error.value = null
      
      const bid = bids.value.find(b => b.id === bidId)
      if (!bid) {
        throw new Error('Bid not found')
      }
      
      return bid
    } catch (err) {
      error.value = err.message
      console.error('Failed to fetch bid:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const evaluateBid = async (bidId, evaluation) => {
    try {
      loading.value = true
      error.value = null
      
      const bidIndex = bids.value.findIndex(b => b.id === bidId)
      if (bidIndex === -1) {
        throw new Error('Bid not found')
      }
      
      bids.value[bidIndex] = {
        ...bids.value[bidIndex],
        ...evaluation,
        status: evaluation.status || 'under_review',
        evaluatedAt: new Date().toISOString()
      }
      
      // Save to storage
      saveToStorage()
      
      return bids.value[bidIndex]
    } catch (err) {
      error.value = err.message
      console.error('Failed to evaluate bid:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const acceptBid = async (bidId) => {
    try {
      loading.value = true
      error.value = null
      
      const bidIndex = bids.value.findIndex(b => b.id === bidId)
      if (bidIndex === -1) {
        throw new Error('Bid not found')
      }
      
      // Accept this bid and reject others for the same tender
      const tenderId = bids.value[bidIndex].tenderId
      bids.value = bids.value.map(bid => {
        if (bid.tenderId === tenderId) {
          return {
            ...bid,
            status: bid.id === bidId ? 'accepted' : 'rejected',
            evaluatedAt: new Date().toISOString()
          }
        }
        return bid
      })
      
      // Update tender status
      const tenderIndex = tenders.value.findIndex(t => t.id === tenderId)
      if (tenderIndex !== -1) {
        tenders.value[tenderIndex].status = 'awarded'
      }
      
      // Save to storage
      saveToStorage()
      
      return bids.value[bidIndex]
    } catch (err) {
      error.value = err.message
      console.error('Failed to accept bid:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const rejectBid = async (bidId, reason) => {
    try {
      loading.value = true
      error.value = null
      
      const bidIndex = bids.value.findIndex(b => b.id === bidId)
      if (bidIndex === -1) {
        throw new Error('Bid not found')
      }
      
      bids.value[bidIndex] = {
        ...bids.value[bidIndex],
        status: 'rejected',
        rejectionReason: reason,
        evaluatedAt: new Date().toISOString()
      }
      
      // Save to storage
      saveToStorage()
      
      return bids.value[bidIndex]
    } catch (err) {
      error.value = err.message
      console.error('Failed to reject bid:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  // Debug function to clear all data (for testing)
  const clearAllData = () => {
    tenders.value = []
    bids.value = []
    currentTender.value = null
    
    // Clear localStorage
    localStorage.removeItem(STORAGE_KEYS.TENDERS)
    localStorage.removeItem(STORAGE_KEYS.BIDS)
    
    console.log('All data cleared from memory and storage')
  }

  // Initialize store by loading data from storage
  const initializeStore = () => {
    loadFromStorage()
    console.log('Store initialized with data from storage')
  }

  // Auto-initialize when store is created
  initializeStore()

  return {
    tenders,
    bids,
    currentTender,
    loading,
    error,
    activeTenders,
    myTenders,
    closedTenders,
    myBids,
    allBids,
    allTenders: tenders,
    getBidsByTender,
    getBidsByVendor,
    fetchTenders,
    fetchTenderById,
    createTender,
    submitBid,
    updateTenderStatus,
    getTenderBids,
    searchTenders,
    updateTender,
    fetchBids,
    fetchBidById,
    evaluateBid,
    acceptBid,
    rejectBid,
    clearAllData,
    initializeStore,
    loadFromStorage,
    saveToStorage,
    initializeSampleData
  }
})
