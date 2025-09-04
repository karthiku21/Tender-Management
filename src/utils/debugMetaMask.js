// MetaMask Debug Utility
export const debugMetaMask = () => {
  console.log('=== MetaMask Debug Info ===')
  console.log('window.ethereum exists:', typeof window.ethereum !== 'undefined')
  console.log('window.ethereum.isMetaMask:', window.ethereum?.isMetaMask)
  console.log('window.ethereum.isConnected:', window.ethereum?.isConnected?.())
  console.log('window.ethereum.chainId:', window.ethereum?.chainId)
  console.log('window.ethereum.selectedAddress:', window.ethereum?.selectedAddress)
  
  if (window.ethereum) {
    console.log('MetaMask provider:', window.ethereum)
    
    // Test basic request
    window.ethereum.request({ method: 'eth_accounts' })
      .then(accounts => {
        console.log('Available accounts:', accounts)
      })
      .catch(error => {
        console.error('Error getting accounts:', error)
      })
  }
  
  console.log('=== End Debug Info ===')
}

// Auto-run debug on load
if (typeof window !== 'undefined') {
  setTimeout(() => {
    debugMetaMask()
  }, 1000)
}
