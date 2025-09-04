const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { authenticateToken, requireAnyRole } = require('../middleware/auth');

// Mock contracts database (in real app, use MongoDB Contract model)
let contracts = [
  {
    id: '1',
    contractId: 'CTR-2024-001',
    tenderId: '1',
    vendorId: '2',
    tenderTitle: 'IT Infrastructure Upgrade',
    vendorName: 'TechCorp Solutions',
    vendorEmail: 'contact@techcorp.com',
    value: 150000,
    startDate: '2024-01-15',
    endDate: '2024-06-15',
    status: 'active',
    progress: 65,
    terms: 'Standard terms and conditions apply...',
    createdAt: new Date('2024-01-10'),
    updatedAt: new Date('2024-02-15')
  },
  {
    id: '2',
    contractId: 'CTR-2024-002',
    tenderId: '2',
    vendorId: '3',
    tenderTitle: 'Office Renovation',
    vendorName: 'BuildRight Ltd',
    vendorEmail: 'info@buildright.com',
    value: 85000,
    startDate: '2024-02-01',
    endDate: '2024-04-30',
    status: 'active',
    progress: 90,
    terms: 'Construction contract with warranty provisions...',
    createdAt: new Date('2024-01-25'),
    updatedAt: new Date('2024-03-01')
  }
];

// Validation rules
const createContractValidation = [
  body('tenderId').notEmpty().withMessage('Tender ID is required'),
  body('vendorId').notEmpty().withMessage('Vendor ID is required'),
  body('value').isFloat({ min: 0 }).withMessage('Contract value must be a positive number'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('terms').isLength({ min: 10 }).withMessage('Contract terms must be at least 10 characters')
];

const updateContractValidation = [
  body('value').optional().isFloat({ min: 0 }).withMessage('Contract value must be a positive number'),
  body('startDate').optional().isISO8601().withMessage('Valid start date is required'),
  body('endDate').optional().isISO8601().withMessage('Valid end date is required'),
  body('status').optional().isIn(['draft', 'active', 'completed', 'cancelled']).withMessage('Invalid status'),
  body('progress').optional().isInt({ min: 0, max: 100 }).withMessage('Progress must be between 0 and 100')
];

// GET /api/contracts - Get all contracts
router.get('/', authenticateToken, requireAnyRole(['admin', 'tender_creator']), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const status = req.query.status;

    let filteredContracts = contracts;
    
    // Filter by status if provided
    if (status) {
      filteredContracts = contracts.filter(contract => contract.status === status);
    }

    const paginatedContracts = filteredContracts.slice(skip, skip + limit);

    res.json({
      contracts: paginatedContracts,
      pagination: {
        current: page,
        pages: Math.ceil(filteredContracts.length / limit),
        total: filteredContracts.length
      }
    });
  } catch (error) {
    console.error('Error fetching contracts:', error);
    res.status(500).json({ error: 'Failed to fetch contracts' });
  }
});

// GET /api/contracts/:id - Get specific contract
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const contract = contracts.find(c => c.id === req.params.id);
    
    if (!contract) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    // Check permissions - vendors can only see their own contracts
    if (req.user.role === 'vendor' && contract.vendorId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ contract });
  } catch (error) {
    console.error('Error fetching contract:', error);
    res.status(500).json({ error: 'Failed to fetch contract details' });
  }
});

// POST /api/contracts - Create new contract
router.post('/', authenticateToken, requireAnyRole(['admin', 'tender_creator']), createContractValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      tenderId,
      vendorId,
      tenderTitle,
      vendorName,
      vendorEmail,
      value,
      startDate,
      endDate,
      terms
    } = req.body;

    // Generate contract ID
    const contractId = `CTR-${new Date().getFullYear()}-${String(contracts.length + 1).padStart(3, '0')}`;

    // Create new contract
    const newContract = {
      id: (contracts.length + 1).toString(),
      contractId,
      tenderId,
      vendorId,
      tenderTitle,
      vendorName,
      vendorEmail,
      value,
      startDate,
      endDate,
      status: 'draft',
      progress: 0,
      terms,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: req.user.id
    };

    contracts.push(newContract);

    res.status(201).json({
      message: 'Contract created successfully',
      contract: newContract
    });
  } catch (error) {
    console.error('Error creating contract:', error);
    res.status(500).json({ error: 'Failed to create contract' });
  }
});

// PUT /api/contracts/:id - Update contract
router.put('/:id', authenticateToken, requireAnyRole(['admin', 'tender_creator']), updateContractValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const contractIndex = contracts.findIndex(c => c.id === req.params.id);
    
    if (contractIndex === -1) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    // Update contract
    contracts[contractIndex] = {
      ...contracts[contractIndex],
      ...req.body,
      updatedAt: new Date(),
      updatedBy: req.user.id
    };

    res.json({
      message: 'Contract updated successfully',
      contract: contracts[contractIndex]
    });
  } catch (error) {
    console.error('Error updating contract:', error);
    res.status(500).json({ error: 'Failed to update contract' });
  }
});

// DELETE /api/contracts/:id - Delete contract
router.delete('/:id', authenticateToken, requireAnyRole(['admin']), async (req, res) => {
  try {
    const contractIndex = contracts.findIndex(c => c.id === req.params.id);
    
    if (contractIndex === -1) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    // Check if contract can be deleted (only draft contracts)
    if (contracts[contractIndex].status !== 'draft') {
      return res.status(400).json({ error: 'Only draft contracts can be deleted' });
    }

    contracts.splice(contractIndex, 1);

    res.json({ message: 'Contract deleted successfully' });
  } catch (error) {
    console.error('Error deleting contract:', error);
    res.status(500).json({ error: 'Failed to delete contract' });
  }
});

// PUT /api/contracts/:id/progress - Update contract progress
router.put('/:id/progress', authenticateToken, requireAnyRole(['admin', 'tender_creator', 'vendor']), async (req, res) => {
  try {
    const { progress, notes } = req.body;

    if (progress < 0 || progress > 100) {
      return res.status(400).json({ error: 'Progress must be between 0 and 100' });
    }

    const contractIndex = contracts.findIndex(c => c.id === req.params.id);
    
    if (contractIndex === -1) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    // Check permissions - vendors can only update their own contracts
    if (req.user.role === 'vendor' && contracts[contractIndex].vendorId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Update progress
    contracts[contractIndex].progress = progress;
    contracts[contractIndex].progressNotes = notes || '';
    contracts[contractIndex].updatedAt = new Date();
    contracts[contractIndex].lastProgressUpdate = new Date();

    // Auto-update status based on progress
    if (progress === 100 && contracts[contractIndex].status === 'active') {
      contracts[contractIndex].status = 'completed';
      contracts[contractIndex].completedAt = new Date();
    }

    res.json({
      message: 'Contract progress updated successfully',
      contract: contracts[contractIndex]
    });
  } catch (error) {
    console.error('Error updating contract progress:', error);
    res.status(500).json({ error: 'Failed to update contract progress' });
  }
});

// GET /api/contracts/vendor/:vendorId - Get contracts for specific vendor
router.get('/vendor/:vendorId', authenticateToken, async (req, res) => {
  try {
    // Check permissions - vendors can only see their own contracts
    if (req.user.role === 'vendor' && req.params.vendorId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const vendorContracts = contracts.filter(c => c.vendorId === req.params.vendorId);

    res.json({ contracts: vendorContracts });
  } catch (error) {
    console.error('Error fetching vendor contracts:', error);
    res.status(500).json({ error: 'Failed to fetch vendor contracts' });
  }
});

// POST /api/contracts/:id/generate-document - Generate contract document
router.post('/:id/generate-document', authenticateToken, requireAnyRole(['admin', 'tender_creator']), async (req, res) => {
  try {
    const contract = contracts.find(c => c.id === req.params.id);
    
    if (!contract) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    // In a real application, you would generate a PDF document here
    // For now, we'll just return a success message
    res.json({
      message: 'Contract document generated successfully',
      downloadUrl: `/api/contracts/${contract.id}/download`,
      generatedAt: new Date()
    });
  } catch (error) {
    console.error('Error generating contract document:', error);
    res.status(500).json({ error: 'Failed to generate contract document' });
  }
});

// GET /api/contracts/:id/download - Download contract document
router.get('/:id/download', authenticateToken, async (req, res) => {
  try {
    const contract = contracts.find(c => c.id === req.params.id);
    
    if (!contract) {
      return res.status(404).json({ error: 'Contract not found' });
    }

    // Check permissions
    if (req.user.role === 'vendor' && contract.vendorId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // In a real application, you would serve the actual PDF file
    // For now, we'll return contract data as JSON
    res.json({
      message: 'This would be a PDF download in a real application',
      contract
    });
  } catch (error) {
    console.error('Error downloading contract:', error);
    res.status(500).json({ error: 'Failed to download contract' });
  }
});

// GET /api/contracts/statistics/summary - Get contract statistics
router.get('/statistics/summary', authenticateToken, requireAnyRole(['admin', 'tender_creator']), async (req, res) => {
  try {
    const totalContracts = contracts.length;
    const activeContracts = contracts.filter(c => c.status === 'active').length;
    const completedContracts = contracts.filter(c => c.status === 'completed').length;
    const draftContracts = contracts.filter(c => c.status === 'draft').length;
    const totalValue = contracts.reduce((sum, c) => sum + c.value, 0);
    const averageValue = totalContracts > 0 ? totalValue / totalContracts : 0;

    res.json({
      statistics: {
        totalContracts,
        activeContracts,
        completedContracts,
        draftContracts,
        totalValue,
        averageValue
      }
    });
  } catch (error) {
    console.error('Error fetching contract statistics:', error);
    res.status(500).json({ error: 'Failed to fetch contract statistics' });
  }
});

module.exports = router;
