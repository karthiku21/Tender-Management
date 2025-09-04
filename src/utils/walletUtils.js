// Wallet utility functions
export const WalletError = {
  ALREADY_PROCESSING: 'ALREADY_PROCESSING',
  USER_REJECTED: 'USER_REJECTED',
  NOT_INSTALLED: 'NOT_INSTALLED',
  NETWORK_ERROR: 'NETWORK_ERROR',
  UNKNOWN: 'UNKNOWN'
}

export const getWalletError = (error) => {
  const message = error.message.toLowerCase()
  
  if (message.includes('already processing eth_requestaccounts')) {
    return {
      type: WalletError.ALREADY_PROCESSING,
      message: 'Wallet connection already in progress. Please wait...',
      userFriendly: true
    }
  }
  
  if (message.includes('user rejected') || message.includes('user denied')) {
    return {
      type: WalletError.USER_REJECTED,
      message: 'Wallet connection was cancelled by user',
      userFriendly: true
    }
  }
  
  if (message.includes('metamask is not installed') || message.includes('ethereum is not defined')) {
    return {
      type: WalletError.NOT_INSTALLED,
      message: 'MetaMask wallet is not installed. Please install MetaMask to continue.',
      userFriendly: true
    }
  }
  
  if (message.includes('network') || message.includes('connection')) {
    return {
      type: WalletError.NETWORK_ERROR,
      message: 'Network connection error. Please check your internet connection.',
      userFriendly: true
    }
  }
  
  return {
    type: WalletError.UNKNOWN,
    message: error.message,
    userFriendly: false
  }
}

export const isWalletAvailable = () => {
  return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined'
}

export const getWalletStatus = async () => {
  if (!isWalletAvailable()) {
    return { connected: false, accounts: [], error: 'MetaMask not installed' }
  }
  
  try {
    const accounts = await window.ethereum.request({ method: 'eth_accounts' })
    return { connected: accounts.length > 0, accounts }
  } catch (error) {
    return { connected: false, accounts: [], error: error.message }
  }
}

// Debounce function to prevent rapid function calls
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}
