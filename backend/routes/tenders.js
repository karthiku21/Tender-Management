const express = require('express');
const router = express.Router();
const { body, validationResult, query } = require('express-validator');
const Tender = require('../models/Tender');
const Bid = require('../models/Bid');
const auth = require('../middleware/auth');
const { upload, uploadMultiple } = require('../middleware/upload');

// Validation rules
const createTenderValidation = [
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
  body('description').trim().isLength({ min: 10, max: 5000 }).withMessage('Description must be between 10 and 5000 characters'),
  body('category').isIn(['construction', 'it', 'consulting', 'supplies', 'maintenance', 'other']).withMessage('Invalid category'),
  body('organization').trim().isLength({ min: 2, max: 100 }).withMessage('Organization name must be between 2 and 100 characters'),
  body('estimatedValue').isNumeric().isFloat({ min: 0 }).withMessage('Estimated value must be a positive number'),
  body('deadline').isISO8601().custom((value) => {
    if (new Date(value) <= new Date()) {
      throw new Error('Deadline must be in the future');
    }
    return true;
  }),
  body('contactInfo.name').trim().isLength({ min: 2, max: 100 }).withMessage('Contact name is required'),
  body('contactInfo.email').isEmail().withMessage('Valid email is required'),
];

// GET /api/tenders - Get all tenders with filtering and pagination
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      category,
      search,
      sortBy = 'deadline',
      sortOrder = 'asc',
      minValue,
      maxValue,
      location
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (minValue) filter.estimatedValue = { $gte: parseFloat(minValue) };
    if (maxValue) {
      filter.estimatedValue = filter.estimatedValue || {};
      filter.estimatedValue.$lte = parseFloat(maxValue);
    }
    if (location) {
      filter.$or = [
        { 'location.country': new RegExp(location, 'i') },
        { 'location.state': new RegExp(location, 'i') },
        { 'location.city': new RegExp(location, 'i') }
      ];
    }
    
    // Text search
    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { organization: new RegExp(search, 'i') }
      ];
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Execute query with population of bid count
    const tenders = await Tender.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('bidCount')
      .lean();

    // Get total count for pagination
    const total = await Tender.countDocuments(filter);

    res.json({
      success: true,
      data: tenders,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit)
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching tenders',
      error: error.message
    });
  }
});

// GET /api/tenders/stats - Get tender statistics
router.get('/stats', async (req, res) => {
  try {
    const stats = await Promise.all([
      Tender.countDocuments(),
      Tender.countDocuments({ status: 'open' }),
      Tender.countDocuments({ status: 'awarded' }),
      Tender.aggregate([
        { $group: { _id: null, totalValue: { $sum: '$estimatedValue' } } }
      ]),
      Tender.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      Tender.find({ status: 'open' }).limit(5).select('title deadline estimatedValue')
    ]);

    res.json({
      success: true,
      data: {
        total: stats[0],
        active: stats[1],
        awarded: stats[2],
        totalValue: stats[3][0]?.totalValue || 0,
        byCategory: stats[4],
        recent: stats[5]
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
});

// GET /api/tenders/search - Advanced search
router.get('/search', [
  query('q').optional().trim(),
  query('category').optional().isIn(['construction', 'it', 'consulting', 'supplies', 'maintenance', 'other']),
  query('minValue').optional().isNumeric(),
  query('maxValue').optional().isNumeric(),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: errors.array()
      });
    }

    const { q, category, minValue, maxValue, deadline } = req.query;
    
    const searchCriteria = { status: 'open' };
    
    if (q) {
      searchCriteria.$text = { $search: q };
    }
    
    if (category) {
      searchCriteria.category = category;
    }
    
    if (minValue || maxValue) {
      searchCriteria.estimatedValue = {};
      if (minValue) searchCriteria.estimatedValue.$gte = parseFloat(minValue);
      if (maxValue) searchCriteria.estimatedValue.$lte = parseFloat(maxValue);
    }

    if (deadline) {
      searchCriteria.deadline = { $lte: new Date(deadline) };
    }

    const tenders = await Tender.find(searchCriteria)
      .populate('bidCount')
      .sort({ deadline: 1 })
      .limit(20);

    res.json({
      success: true,
      data: tenders,
      count: tenders.length
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error performing search',
      error: error.message
    });
  }
});

// GET /api/tenders/:id - Get tender by ID
router.get('/:id', async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id)
      .populate('bidCount')
      .populate('awardedBid');

    if (!tender) {
      return res.status(404).json({
        success: false,
        message: 'Tender not found'
      });
    }

    // Increment view count
    await tender.incrementViews();

    res.json({
      success: true,
      data: tender
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching tender',
      error: error.message
    });
  }
});

// POST /api/tenders - Create new tender
router.post('/', createTenderValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: errors.array()
      });
    }

    // In a real app, get creator from JWT token
    const createdBy = req.body.createdBy || '0x742d35Cc7A9A18Fba83ce6D2D3e1D5F5f0Fd5428';

    const tender = new Tender({
      ...req.body,
      createdBy,
      status: 'open' // Auto-publish for demo
    });

    await tender.save();

    // Emit socket event for new tender
    if (req.io) {
      req.io.emit('new_tender', {
        id: tender._id,
        title: tender.title,
        category: tender.category,
        deadline: tender.deadline
      });
    }

    res.status(201).json({
      success: true,
      message: 'Tender created successfully',
      data: tender
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating tender',
      error: error.message
    });
  }
});

// PUT /api/tenders/:id - Update tender
router.put('/:id', createTenderValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: errors.array()
      });
    }

    const tender = await Tender.findById(req.params.id);
    
    if (!tender) {
      return res.status(404).json({
        success: false,
        message: 'Tender not found'
      });
    }

    // Check if user can edit (owner or admin)
    // In real app, verify JWT token and permissions
    
    // Cannot edit if there are bids and tender is not in draft
    const bidCount = await Bid.countDocuments({ tender: tender._id });
    if (bidCount > 0 && tender.status !== 'draft') {
      return res.status(400).json({
        success: false,
        message: 'Cannot edit tender with existing bids'
      });
    }

    Object.assign(tender, req.body);
    await tender.save();

    // Emit socket event for tender update
    if (req.io) {
      req.io.to(`tender_${tender._id}`).emit('tender_updated', tender);
    }

    res.json({
      success: true,
      message: 'Tender updated successfully',
      data: tender
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating tender',
      error: error.message
    });
  }
});

// DELETE /api/tenders/:id - Delete tender
router.delete('/:id', async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id);
    
    if (!tender) {
      return res.status(404).json({
        success: false,
        message: 'Tender not found'
      });
    }

    // Check if user can delete (owner or admin)
    // In real app, verify JWT token and permissions
    
    // Cannot delete if there are bids
    const bidCount = await Bid.countDocuments({ tender: tender._id });
    if (bidCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete tender with existing bids'
      });
    }

    await Tender.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Tender deleted successfully'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting tender',
      error: error.message
    });
  }
});

// POST /api/tenders/:id/close - Close tender
router.post('/:id/close', async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id);
    
    if (!tender) {
      return res.status(404).json({
        success: false,
        message: 'Tender not found'
      });
    }

    if (tender.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'Only open tenders can be closed'
      });
    }

    await tender.addStatusChange('closed', req.body.closedBy || 'admin', req.body.reason);

    // Emit socket event
    if (req.io) {
      req.io.to(`tender_${tender._id}`).emit('tender_closed', {
        id: tender._id,
        title: tender.title
      });
    }

    res.json({
      success: true,
      message: 'Tender closed successfully',
      data: tender
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error closing tender',
      error: error.message
    });
  }
});

// POST /api/tenders/:id/award - Award tender to winning bid
router.post('/:id/award', [
  body('bidId').isMongoId().withMessage('Valid bid ID is required'),
  body('reason').optional().trim().isLength({ max: 500 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: errors.array()
      });
    }

    const tender = await Tender.findById(req.params.id);
    const bid = await Bid.findById(req.body.bidId);
    
    if (!tender) {
      return res.status(404).json({
        success: false,
        message: 'Tender not found'
      });
    }

    if (!bid || bid.tender.toString() !== tender._id.toString()) {
      return res.status(404).json({
        success: false,
        message: 'Bid not found or does not belong to this tender'
      });
    }

    if (tender.status !== 'closed') {
      return res.status(400).json({
        success: false,
        message: 'Tender must be closed before awarding'
      });
    }

    // Update tender
    tender.status = 'awarded';
    tender.awardedBid = bid._id;
    tender.awardDate = new Date();
    tender.awardReason = req.body.reason;
    await tender.save();

    // Update winning bid
    bid.status = 'awarded';
    await bid.save();

    // Update other bids to rejected
    await Bid.updateMany(
      { tender: tender._id, _id: { $ne: bid._id } },
      { status: 'rejected' }
    );

    // Emit socket events
    if (req.io) {
      req.io.to(`tender_${tender._id}`).emit('tender_awarded', {
        tenderId: tender._id,
        winningBid: bid._id,
        winner: bid.companyName
      });
      
      req.io.to(`user_${bid.bidder}`).emit('bid_awarded', {
        bidId: bid._id,
        tenderTitle: tender.title
      });
    }

    res.json({
      success: true,
      message: 'Tender awarded successfully',
      data: {
        tender,
        winningBid: bid
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error awarding tender',
      error: error.message
    });
  }
});

// GET /api/tenders/:id/bids - Get all bids for a tender
router.get('/:id/bids', async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id);
    
    if (!tender) {
      return res.status(404).json({
        success: false,
        message: 'Tender not found'
      });
    }

    const bids = await Bid.find({ tender: req.params.id })
      .select('companyName bidAmount submissionDate status totalScore ranking')
      .sort({ totalScore: -1, bidAmount: 1 });

    res.json({
      success: true,
      data: bids
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching bids',
      error: error.message
    });
  }
});

// POST /api/tenders/:id/documents - Upload tender documents
router.post('/:id/documents', uploadMultiple('documents', 5), async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id);
    
    if (!tender) {
      return res.status(404).json({
        success: false,
        message: 'Tender not found'
      });
    }

    const documents = req.files.map(file => ({
      name: file.originalname,
      url: `/uploads/${file.filename}`,
      type: req.body.type || 'other'
    }));

    tender.documents.push(...documents);
    await tender.save();

    res.json({
      success: true,
      message: 'Documents uploaded successfully',
      data: documents
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error uploading documents',
      error: error.message
    });
  }
});

module.exports = router;
