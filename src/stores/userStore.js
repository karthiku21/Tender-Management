import { defineStore } from 'pinia'
import { ref } from 'vue'
import { ethers } from 'ethers'

export const useUserStore = defineStore('user', () => {
  const user = ref(null)
  const provider = ref(null)
  const signer = ref(null)
  const isConnected = ref(false)
  const isConnecting = ref(false)
  const isAdmin = ref(false)
  const availableAccounts = ref([])

  // Check for admin session on store initialization
  const checkAdminSession = () => {
    const adminSession = localStorage.getItem('adminSession')
    if (adminSession) {
      const session = JSON.parse(adminSession)
      isAdmin.value = session.isAdmin || false
      console.log('Admin session restored:', isAdmin.value)
    }
  }
  
  // Initialize admin session check
  checkAdminSession()
  
  const setAdminRole = (adminStatus) => {
    isAdmin.value = adminStatus
    console.log('Admin role set:', adminStatus)
  }
  
  const loadAllAccounts = async () => {
    try {
      if (window.ethereum) {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' })
        availableAccounts.value = accounts
        console.log('Available accounts:', accounts)
        return accounts
      }
    } catch (error) {
      console.error('Error loading accounts:', error)
    }
    return []
  }
  
  const switchAccount = async (accountAddress) => {
    try {
      if (window.ethereum) {
        // Request to switch account
        await window.ethereum.request({
          method: 'wallet_requestPermissions',
          params: [{ eth_accounts: {} }]
        })
        
        // Reconnect with the new account
        await connectWallet()
        return true
      }
    } catch (error) {
      console.error('Error switching account:', error)
      return false
    }
  }

  const connectToSpecificAccount = async (accountAddress, accountIndex = 0) => {
    try {
      isConnecting.value = true
      
      // Check if MetaMask is installed
      if (typeof window.ethereum === 'undefined') {
        throw new Error('MetaMask is not installed. Please install MetaMask extension.')
      }

      // First try to switch to Hardhat local network
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0x539' }], // 1337 in hex
        });
      } catch (switchError) {
        // If the network doesn't exist, add it
        if (switchError.code === 4902) {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: '0x539', // 1337 in hex
                chainName: 'Hardhat Local',
                nativeCurrency: {
                  name: 'Ethereum',
                  symbol: 'ETH',
                  decimals: 18
                },
                rpcUrls: ['http://127.0.0.1:8545'],
                blockExplorerUrls: null
              }
            ]
          });
        }
      }
      
      // Create provider and signer
      const web3Provider = new ethers.BrowserProvider(window.ethereum)
      await web3Provider.send("eth_requestAccounts", [])
      
      provider.value = web3Provider
      
      // Get balance for the specific account
      let balance = '0'
      try {
        const balanceWei = await provider.value.getBalance(accountAddress)
        balance = ethers.formatEther(balanceWei)
      } catch (balanceError) {
        console.warn('Could not fetch balance:', balanceError)
        balance = '10000' // Default for Hardhat
      }
      
      // Determine user role and name based on address
      let userRole = 'vendor' // default role
      let userName = `User #${accountIndex + 1}`
      
      // Admin addresses (first two accounts are admin)
      const adminAddresses = [
        '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', // Account #0
        '0x70997970C51812dc3A010C7d01b50e0d17dc79C8'  // Account #1
      ]
      
      if (adminAddresses.includes(accountAddress)) {
        userRole = 'admin'
        userName = `Admin #${accountIndex + 1}`
        isAdmin.value = true
      } else {
        userRole = 'vendor'
        userName = `Vendor #${accountIndex + 1}`
        isAdmin.value = false
      }
      
      // Create user object
      user.value = {
        address: accountAddress,
        balance,
        name: userName,
        role: userRole,
        email: userRole === 'admin' ? 'admin@tenderchain.com' : 'vendor@example.com'
      }
      
      isConnected.value = true
      console.log('Connected to specific account:', user.value)
      
      // Listen for account changes
      if (window.ethereum) {
        window.ethereum.on('accountsChanged', handleAccountsChanged)
        window.ethereum.on('chainChanged', handleChainChanged)
      }
      
    } catch (error) {
      console.error('Failed to connect to specific account:', error)
      isConnected.value = false
      isAdmin.value = false
      user.value = null
      provider.value = null
      signer.value = null
      throw error
    } finally {
      isConnecting.value = false
    }
  }

  const connectWallet = async () => {
    // Prevent multiple simultaneous connection attempts
    if (isConnecting.value) {
      throw new Error('Wallet connection already in progress')
    }
    
    try {
      isConnecting.value = true
      
      // Check if MetaMask is installed
      if (typeof window.ethereum === 'undefined') {
        throw new Error('MetaMask is not installed. Please install MetaMask extension.')
      }

      console.log('Starting wallet connection...')
      
      // First try to switch to Hardhat local network
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0x539' }], // 1337 in hex
        });
      } catch (switchError) {
        // If the network doesn't exist, add it
        if (switchError.code === 4902) {
          try {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [
                {
                  chainId: '0x539', // 1337 in hex
                  chainName: 'Hardhat Local',
                  nativeCurrency: {
                    name: 'Ethereum',
                    symbol: 'ETH',
                    decimals: 18
                  },
                  rpcUrls: ['http://127.0.0.1:8545'],
                  blockExplorerUrls: null
                }
              ]
            });
          } catch (addError) {
            console.error('Failed to add Hardhat network:', addError);
            throw new Error('Please manually add Hardhat Local network to MetaMask (Chain ID: 1337, RPC: http://127.0.0.1:8545)');
          }
        } else {
          console.error('Failed to switch network:', switchError);
          throw new Error('Please switch to Hardhat Local network in MetaMask');
        }
      }
      
      // Request account access
      let accounts
      try {
        accounts = await window.ethereum.request({ 
          method: 'eth_requestAccounts',
          params: []
        })
      } catch (accountError) {
        if (accountError.code === 4001) {
          throw new Error('User rejected the connection request')
        }
        throw new Error('Failed to request accounts: ' + accountError.message)
      }

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found. Please check your MetaMask.')
      }

      const address = accounts[0]
      console.log('Connected to address:', address)
      
      // Simple provider creation without complex error handling
      let web3Provider, web3Signer
      try {
        web3Provider = new ethers.BrowserProvider(window.ethereum)
        await web3Provider.send("eth_requestAccounts", [])
        web3Signer = await web3Provider.getSigner()
        
        provider.value = web3Provider
        signer.value = web3Signer
      } catch (providerError) {
        console.error('Provider error:', providerError)
        throw new Error('Failed to initialize wallet provider. Please try refreshing the page.')
      }
      
      // Get balance
      let balance = '0'
      try {
        const balanceWei = await provider.value.getBalance(address)
        balance = ethers.formatEther(balanceWei)
      } catch (balanceError) {
        console.warn('Could not fetch balance:', balanceError)
        balance = 'Unable to fetch'
      }
      
      // Determine user role based on address
      let userRole = 'vendor' // default role
      let userName = `User ${address.slice(0, 6)}...${address.slice(-4)}`
      
      // Admin addresses (first account is admin)
      const adminAddresses = [
        '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', // Account #0
        '0x70997970C51812dc3A010C7d01b50e0d17dc79C8'  // Account #1
      ]
      
      if (adminAddresses.includes(address)) {
        userRole = 'admin'
        userName = `Admin ${address.slice(0, 6)}...${address.slice(-4)}`
      }
      
      // Mock user data - in real app, fetch from backend
      user.value = {
        address,
        balance,
        name: userName,
        role: userRole,
        email: userRole === 'admin' ? 'admin@tenderchain.com' : 'vendor@example.com'
      }
      
      isConnected.value = true
      
      // Listen for account changes
      if (window.ethereum) {
        window.ethereum.on('accountsChanged', handleAccountsChanged)
        window.ethereum.on('chainChanged', handleChainChanged)
      }
      
    } catch (error) {
      console.error('Failed to connect wallet:', error)
      isConnected.value = false
      user.value = null
      provider.value = null
      signer.value = null
      
      // Provide user-friendly error messages
      let userMessage = error.message
      if (error.code === 4001) {
        userMessage = 'Connection rejected. Please try again and approve the connection.'
      } else if (error.message.includes('network')) {
        userMessage = 'Network connection issue. Please ensure Hardhat Local network is added to MetaMask.'
      } else if (error.message.includes('locked')) {
        userMessage = 'MetaMask is locked. Please unlock MetaMask and try again.'
      } else if (error.code === -32002) {
        userMessage = 'A connection request is already pending. Please check MetaMask.'
      }
      
      throw new Error(userMessage)
    } finally {
      isConnecting.value = false
    }
  }

  const checkWalletConnection = async () => {
    // Don't check if already connecting or connected
    if (isConnecting.value || isConnected.value) {
      return
    }
    
    try {
      if (typeof window.ethereum !== 'undefined' && window.ethereum.isConnected()) {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' })
        if (accounts.length > 0) {
          console.log('Auto-connecting to existing wallet connection')
          // Don't call connectWallet here, just set the connection state
          const address = accounts[0]
          
          try {
            provider.value = new ethers.BrowserProvider(window.ethereum)
            signer.value = await provider.value.getSigner()
            
            const balance = await provider.value.getBalance(address)
            
            user.value = {
              address,
              balance: ethers.formatEther(balance),
              name: `User ${address.slice(0, 6)}...${address.slice(-4)}`,
              role: 'vendor',
              email: 'user@example.com'
            }
            
            isConnected.value = true
          } catch (error) {
            console.warn('Auto-connection failed:', error)
          }
        }
      }
    } catch (error) {
      console.error('Failed to check wallet connection:', error)
    }
  }

  const handleAccountsChanged = async (accounts) => {
    // Prevent recursive calls during connection process
    if (isConnecting.value) {
      return
    }
    
    if (accounts.length === 0) {
      logout()
    } else if (!isConnected.value) {
      // Only reconnect if not already connected
      await connectWallet()
    }
  }

  const handleChainChanged = () => {
    // Reload the page when chain changes
    window.location.reload()
  }

  const logout = () => {
    user.value = null
    provider.value = null
    signer.value = null
    isConnected.value = false
    isConnecting.value = false
    
    // Remove event listeners
    if (typeof window.ethereum !== 'undefined') {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
      window.ethereum.removeListener('chainChanged', handleChainChanged)
    }
  }

  const switchRole = (newRole) => {
    if (user.value) {
      user.value.role = newRole
    }
  }

  const disconnectWallet = () => {
    logout()
  }

  return {
    user,
    provider,
    signer,
    isConnected,
    isConnecting,
    isAdmin,
    availableAccounts,
    connectWallet,
    connectToSpecificAccount,
    checkWalletConnection,
    logout,
    disconnectWallet,
    switchRole,
    setAdminRole,
    checkAdminSession,
    loadAllAccounts,
    switchAccount
  }
})
