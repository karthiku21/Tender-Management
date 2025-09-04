const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { authenticateToken, requireAnyRole } = require('../middleware/auth');

// Mock blockchain interaction (in real app, use ethers.js or web3.js)
const mockBlockchainData = {
  contractAddress: '0x1234567890123456789012345678901234567890',
  network: 'localhost',
  networkId: 1337,
  deployedBlock: 0,
  tenders: new Map(),
  bids: new Map(),
  transactions: []
};

// Validation rules
const deployTenderValidation = [
  body('tenderId').notEmpty().withMessage('Tender ID is required'),
  body('title').isLength({ min: 5 }).withMessage('Title must be at least 5 characters'),
  body('deadline').isISO8601().withMessage('Valid deadline is required'),
  body('estimatedValue').isFloat({ min: 0 }).withMessage('Estimated value must be a positive number')
];

const submitBidValidation = [
  body('tenderId').notEmpty().withMessage('Tender ID is required'),
  body('bidAmount').isFloat({ min: 0 }).withMessage('Bid amount must be a positive number'),
  body('deliveryTime').isInt({ min: 1 }).withMessage('Delivery time must be a positive number')
];

// GET /api/blockchain/status - Get blockchain connection status
router.get('/status', async (req, res) => {
  try {
    // In a real application, you would check actual blockchain connection
    const status = {
      connected: true,
      network: mockBlockchainData.network,
      networkId: mockBlockchainData.networkId,
      contractAddress: mockBlockchainData.contractAddress,
      blockNumber: 12345 + Math.floor(Math.random() * 1000),
      gasPrice: '20000000000', // 20 gwei
      lastSyncTime: new Date()
    };

    res.json({ status });
  } catch (error) {
    console.error('Error checking blockchain status:', error);
    res.status(500).json({ error: 'Failed to check blockchain status' });
  }
});

// POST /api/blockchain/deploy-tender - Deploy tender to blockchain
router.post('/deploy-tender', authenticateToken, requireAnyRole(['admin', 'tender_creator']), deployTenderValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { tenderId, title, description, deadline, estimatedValue, category } = req.body;

    // Mock blockchain deployment
    const blockchainTender = {
      id: tenderId,
      title,
      description,
      deadline: new Date(deadline).getTime(),
      estimatedValue,
      category,
      creator: req.user.walletAddress || '0x0000000000000000000000000000000000000000',
      status: 'active',
      bidCount: 0,
      deployedAt: Date.now(),
      blockNumber: 12345 + Math.floor(Math.random() * 1000),
      transactionHash: '0x' + Math.random().toString(16).substr(2, 64)
    };

    mockBlockchainData.tenders.set(tenderId, blockchainTender);

    // Mock transaction
    const transaction = {
      hash: blockchainTender.transactionHash,
      from: req.user.walletAddress,
      to: mockBlockchainData.contractAddress,
      value: '0',
      gasUsed: '150000',
      gasPrice: '20000000000',
      blockNumber: blockchainTender.blockNumber,
      timestamp: Date.now(),
      type: 'deployTender',
      data: { tenderId, title }
    };

    mockBlockchainData.transactions.push(transaction);

    res.json({
      message: 'Tender deployed to blockchain successfully',
      transaction: {
        hash: transaction.hash,
        blockNumber: transaction.blockNumber,
        gasUsed: transaction.gasUsed
      },
      tender: blockchainTender
    });
  } catch (error) {
    console.error('Error deploying tender to blockchain:', error);
    res.status(500).json({ error: 'Failed to deploy tender to blockchain' });
  }
});

// POST /api/blockchain/submit-bid - Submit bid to blockchain
router.post('/submit-bid', authenticateToken, requireAnyRole(['vendor']), submitBidValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { tenderId, bidAmount, deliveryTime, description } = req.body;

    // Check if tender exists on blockchain
    const tender = mockBlockchainData.tenders.get(tenderId);
    if (!tender) {
      return res.status(404).json({ error: 'Tender not found on blockchain' });
    }

    if (tender.status !== 'active') {
      return res.status(400).json({ error: 'Tender is not accepting bids' });
    }

    if (Date.now() > tender.deadline) {
      return res.status(400).json({ error: 'Tender deadline has passed' });
    }

    // Mock blockchain bid submission
    const bidId = `${tenderId}-${req.user.id}-${Date.now()}`;
    const blockchainBid = {
      id: bidId,
      tenderId,
      vendor: req.user.walletAddress || '0x0000000000000000000000000000000000000000',
      vendorId: req.user.id,
      bidAmount,
      deliveryTime,
      description,
      submittedAt: Date.now(),
      blockNumber: 12345 + Math.floor(Math.random() * 1000),
      transactionHash: '0x' + Math.random().toString(16).substr(2, 64),
      status: 'submitted'
    };

    mockBlockchainData.bids.set(bidId, blockchainBid);

    // Update tender bid count
    tender.bidCount += 1;

    // Mock transaction
    const transaction = {
      hash: blockchainBid.transactionHash,
      from: req.user.walletAddress,
      to: mockBlockchainData.contractAddress,
      value: bidAmount.toString(),
      gasUsed: '100000',
      gasPrice: '20000000000',
      blockNumber: blockchainBid.blockNumber,
      timestamp: Date.now(),
      type: 'submitBid',
      data: { tenderId, bidAmount, bidId }
    };

    mockBlockchainData.transactions.push(transaction);

    res.json({
      message: 'Bid submitted to blockchain successfully',
      transaction: {
        hash: transaction.hash,
        blockNumber: transaction.blockNumber,
        gasUsed: transaction.gasUsed
      },
      bid: blockchainBid
    });
  } catch (error) {
    console.error('Error submitting bid to blockchain:', error);
    res.status(500).json({ error: 'Failed to submit bid to blockchain' });
  }
});

// GET /api/blockchain/tender/:id - Get tender from blockchain
router.get('/tender/:id', async (req, res) => {
  try {
    const tender = mockBlockchainData.tenders.get(req.params.id);
    
    if (!tender) {
      return res.status(404).json({ error: 'Tender not found on blockchain' });
    }

    res.json({ tender });
  } catch (error) {
    console.error('Error fetching tender from blockchain:', error);
    res.status(500).json({ error: 'Failed to fetch tender from blockchain' });
  }
});

// GET /api/blockchain/tender/:id/bids - Get bids for tender from blockchain
router.get('/tender/:id/bids', authenticateToken, requireAnyRole(['admin', 'tender_creator']), async (req, res) => {
  try {
    const tenderBids = Array.from(mockBlockchainData.bids.values())
      .filter(bid => bid.tenderId === req.params.id);

    res.json({ bids: tenderBids });
  } catch (error) {
    console.error('Error fetching tender bids from blockchain:', error);
    res.status(500).json({ error: 'Failed to fetch tender bids from blockchain' });
  }
});

// POST /api/blockchain/award-bid - Award bid on blockchain
router.post('/award-bid', authenticateToken, requireAnyRole(['admin', 'tender_creator']), async (req, res) => {
  try {
    const { bidId, tenderId } = req.body;

    const bid = mockBlockchainData.bids.get(bidId);
    if (!bid) {
      return res.status(404).json({ error: 'Bid not found on blockchain' });
    }

    const tender = mockBlockchainData.tenders.get(tenderId);
    if (!tender) {
      return res.status(404).json({ error: 'Tender not found on blockchain' });
    }

    // Update bid status
    bid.status = 'awarded';
    bid.awardedAt = Date.now();

    // Update tender status
    tender.status = 'awarded';
    tender.awardedTo = bid.vendor;
    tender.awardedBid = bidId;

    // Mock transaction
    const transaction = {
      hash: '0x' + Math.random().toString(16).substr(2, 64),
      from: req.user.walletAddress,
      to: mockBlockchainData.contractAddress,
      value: '0',
      gasUsed: '80000',
      gasPrice: '20000000000',
      blockNumber: 12345 + Math.floor(Math.random() * 1000),
      timestamp: Date.now(),
      type: 'awardBid',
      data: { tenderId, bidId, awardedTo: bid.vendor }
    };

    mockBlockchainData.transactions.push(transaction);

    res.json({
      message: 'Bid awarded on blockchain successfully',
      transaction: {
        hash: transaction.hash,
        blockNumber: transaction.blockNumber,
        gasUsed: transaction.gasUsed
      },
      bid,
      tender
    });
  } catch (error) {
    console.error('Error awarding bid on blockchain:', error);
    res.status(500).json({ error: 'Failed to award bid on blockchain' });
  }
});

// GET /api/blockchain/transactions - Get recent blockchain transactions
router.get('/transactions', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const transactions = mockBlockchainData.transactions
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(skip, skip + limit);

    res.json({
      transactions,
      pagination: {
        current: page,
        pages: Math.ceil(mockBlockchainData.transactions.length / limit),
        total: mockBlockchainData.transactions.length
      }
    });
  } catch (error) {
    console.error('Error fetching blockchain transactions:', error);
    res.status(500).json({ error: 'Failed to fetch blockchain transactions' });
  }
});

// GET /api/blockchain/user/:address/transactions - Get transactions for specific user
router.get('/user/:address/transactions', authenticateToken, async (req, res) => {
  try {
    const userAddress = req.params.address.toLowerCase();
    
    // Check permissions
    if (req.user.role !== 'admin' && 
        req.user.walletAddress?.toLowerCase() !== userAddress) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const userTransactions = mockBlockchainData.transactions
      .filter(tx => tx.from?.toLowerCase() === userAddress || tx.to?.toLowerCase() === userAddress)
      .sort((a, b) => b.timestamp - a.timestamp);

    res.json({ transactions: userTransactions });
  } catch (error) {
    console.error('Error fetching user transactions:', error);
    res.status(500).json({ error: 'Failed to fetch user transactions' });
  }
});

// POST /api/blockchain/verify-transaction - Verify transaction on blockchain
router.post('/verify-transaction', async (req, res) => {
  try {
    const { hash } = req.body;

    if (!hash) {
      return res.status(400).json({ error: 'Transaction hash is required' });
    }

    const transaction = mockBlockchainData.transactions.find(tx => tx.hash === hash);

    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    // Mock verification result
    const verificationResult = {
      hash: transaction.hash,
      confirmed: true,
      confirmations: Math.floor(Math.random() * 20) + 5,
      blockNumber: transaction.blockNumber,
      timestamp: transaction.timestamp,
      status: 'success',
      gasUsed: transaction.gasUsed,
      from: transaction.from,
      to: transaction.to,
      value: transaction.value
    };

    res.json({
      message: 'Transaction verified successfully',
      verification: verificationResult
    });
  } catch (error) {
    console.error('Error verifying transaction:', error);
    res.status(500).json({ error: 'Failed to verify transaction' });
  }
});

// GET /api/blockchain/contract/info - Get smart contract information
router.get('/contract/info', async (req, res) => {
  try {
    const contractInfo = {
      address: mockBlockchainData.contractAddress,
      network: mockBlockchainData.network,
      networkId: mockBlockchainData.networkId,
      deployedBlock: mockBlockchainData.deployedBlock,
      version: '1.0.0',
      totalTenders: mockBlockchainData.tenders.size,
      totalBids: mockBlockchainData.bids.size,
      totalTransactions: mockBlockchainData.transactions.length,
      lastActivity: mockBlockchainData.transactions.length > 0 
        ? new Date(Math.max(...mockBlockchainData.transactions.map(tx => tx.timestamp)))
        : null
    };

    res.json({ contract: contractInfo });
  } catch (error) {
    console.error('Error fetching contract info:', error);
    res.status(500).json({ error: 'Failed to fetch contract information' });
  }
});

module.exports = router;
