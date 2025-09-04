const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Bid = require('../models/Bid');
const Tender = require('../models/Tender');
const { authenticateToken, requireAnyRole } = require('../middleware/auth');

// Validation rules for bid submission
const submitBidValidation = [
  body('tenderId').isMongoId().withMessage('Valid tender ID is required'),
  body('bidAmount').isFloat({ min: 0 }).withMessage('Bid amount must be a positive number'),
  body('description').isLength({ min: 10, max: 1000 }).withMessage('Description must be between 10 and 1000 characters'),
  body('deliveryTime').isInt({ min: 1 }).withMessage('Delivery time must be a positive number'),
  body('validityPeriod').isInt({ min: 1 }).withMessage('Validity period must be a positive number')
];

// GET /api/bids - Get all bids (admin only)
router.get('/', authenticateToken, requireAnyRole(['admin']), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const bids = await Bid.find()
      .populate('tenderId', 'title category')
      .populate('vendorId', 'name email')
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Bid.countDocuments();

    res.json({
      bids,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Error fetching bids:', error);
    res.status(500).json({ error: 'Failed to fetch bids' });
  }
});

// GET /api/bids/my-bids - Get current vendor's bids
router.get('/my-bids', authenticateToken, requireAnyRole(['vendor']), async (req, res) => {
  try {
    const bids = await Bid.find({ vendorId: req.user.id })
      .populate('tenderId', 'title category deadline estimatedValue')
      .sort({ submittedAt: -1 });

    res.json({ bids });
  } catch (error) {
    console.error('Error fetching vendor bids:', error);
    res.status(500).json({ error: 'Failed to fetch your bids' });
  }
});

// GET /api/bids/:id - Get specific bid details
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const bid = await Bid.findById(req.params.id)
      .populate('tenderId', 'title description category deadline estimatedValue')
      .populate('vendorId', 'name email companyName');

    if (!bid) {
      return res.status(404).json({ error: 'Bid not found' });
    }

    // Check permissions
    if (req.user.role !== 'admin' && 
        req.user.role !== 'tender_creator' && 
        bid.vendorId._id.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ bid });
  } catch (error) {
    console.error('Error fetching bid:', error);
    res.status(500).json({ error: 'Failed to fetch bid details' });
  }
});

// POST /api/bids - Submit a new bid
router.post('/', authenticateToken, requireAnyRole(['vendor']), submitBidValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { tenderId, bidAmount, description, deliveryTime, validityPeriod, technicalProposal } = req.body;

    // Check if tender exists and is active
    const tender = await Tender.findById(tenderId);
    if (!tender) {
      return res.status(404).json({ error: 'Tender not found' });
    }

    if (tender.status !== 'active') {
      return res.status(400).json({ error: 'Tender is not accepting bids' });
    }

    if (new Date() > new Date(tender.deadline)) {
      return res.status(400).json({ error: 'Tender deadline has passed' });
    }

    // Check if vendor already submitted a bid for this tender
    const existingBid = await Bid.findOne({ 
      tenderId: tenderId, 
      vendorId: req.user.id 
    });

    if (existingBid) {
      return res.status(400).json({ error: 'You have already submitted a bid for this tender' });
    }

    // Create new bid
    const bid = new Bid({
      tenderId,
      vendorId: req.user.id,
      bidAmount,
      description,
      deliveryTime,
      validityPeriod,
      technicalProposal: technicalProposal || '',
      status: 'submitted',
      submittedAt: new Date()
    });

    await bid.save();

    // Update tender bid count
    await Tender.findByIdAndUpdate(tenderId, {
      $inc: { bidCount: 1 }
    });

    res.status(201).json({ 
      message: 'Bid submitted successfully', 
      bid: await bid.populate('tenderId', 'title category')
    });
  } catch (error) {
    console.error('Error submitting bid:', error);
    res.status(500).json({ error: 'Failed to submit bid' });
  }
});

// PUT /api/bids/:id - Update bid (vendor can update before deadline)
router.put('/:id', authenticateToken, requireAnyRole(['vendor']), submitBidValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const bid = await Bid.findById(req.params.id).populate('tenderId');
    if (!bid) {
      return res.status(404).json({ error: 'Bid not found' });
    }

    // Check if vendor owns this bid
    if (bid.vendorId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Check if tender is still active and deadline not passed
    if (bid.tenderId.status !== 'active' || new Date() > new Date(bid.tenderId.deadline)) {
      return res.status(400).json({ error: 'Cannot update bid after tender deadline' });
    }

    // Check if bid is still in submitted status
    if (bid.status !== 'submitted') {
      return res.status(400).json({ error: 'Cannot update bid that is already evaluated' });
    }

    const { bidAmount, description, deliveryTime, validityPeriod, technicalProposal } = req.body;

    bid.bidAmount = bidAmount;
    bid.description = description;
    bid.deliveryTime = deliveryTime;
    bid.validityPeriod = validityPeriod;
    bid.technicalProposal = technicalProposal || bid.technicalProposal;
    bid.updatedAt = new Date();

    await bid.save();

    res.json({ 
      message: 'Bid updated successfully', 
      bid: await bid.populate('tenderId', 'title category')
    });
  } catch (error) {
    console.error('Error updating bid:', error);
    res.status(500).json({ error: 'Failed to update bid' });
  }
});

// DELETE /api/bids/:id - Withdraw bid (vendor only, before deadline)
router.delete('/:id', authenticateToken, requireAnyRole(['vendor']), async (req, res) => {
  try {
    const bid = await Bid.findById(req.params.id).populate('tenderId');
    if (!bid) {
      return res.status(404).json({ error: 'Bid not found' });
    }

    // Check if vendor owns this bid
    if (bid.vendorId.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Check if tender is still active and deadline not passed
    if (bid.tenderId.status !== 'active' || new Date() > new Date(bid.tenderId.deadline)) {
      return res.status(400).json({ error: 'Cannot withdraw bid after tender deadline' });
    }

    // Check if bid is still in submitted status
    if (bid.status !== 'submitted') {
      return res.status(400).json({ error: 'Cannot withdraw bid that is already evaluated' });
    }

    await Bid.findByIdAndDelete(req.params.id);

    // Update tender bid count
    await Tender.findByIdAndUpdate(bid.tenderId._id, {
      $inc: { bidCount: -1 }
    });

    res.json({ message: 'Bid withdrawn successfully' });
  } catch (error) {
    console.error('Error withdrawing bid:', error);
    res.status(500).json({ error: 'Failed to withdraw bid' });
  }
});

// PUT /api/bids/:id/evaluate - Evaluate bid (admin/tender_creator only)
router.put('/:id/evaluate', authenticateToken, requireAnyRole(['admin', 'tender_creator']), async (req, res) => {
  try {
    const { status, evaluationNotes, score } = req.body;

    if (!['under_review', 'shortlisted', 'rejected', 'awarded'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const bid = await Bid.findById(req.params.id).populate('tenderId');
    if (!bid) {
      return res.status(404).json({ error: 'Bid not found' });
    }

    bid.status = status;
    bid.evaluationNotes = evaluationNotes || '';
    bid.score = score || bid.score;
    bid.evaluatedAt = new Date();
    bid.evaluatedBy = req.user.id;

    await bid.save();

    // If bid is awarded, update tender status
    if (status === 'awarded') {
      await Tender.findByIdAndUpdate(bid.tenderId._id, {
        status: 'awarded',
        awardedTo: bid.vendorId,
        awardedAt: new Date()
      });
    }

    res.json({ 
      message: 'Bid evaluated successfully', 
      bid: await bid.populate('vendorId', 'name email')
    });
  } catch (error) {
    console.error('Error evaluating bid:', error);
    res.status(500).json({ error: 'Failed to evaluate bid' });
  }
});

// GET /api/bids/tender/:tenderId - Get all bids for a specific tender
router.get('/tender/:tenderId', authenticateToken, requireAnyRole(['admin', 'tender_creator']), async (req, res) => {
  try {
    const bids = await Bid.find({ tenderId: req.params.tenderId })
      .populate('vendorId', 'name email companyName')
      .sort({ bidAmount: 1 }); // Sort by bid amount (lowest first)

    res.json({ bids });
  } catch (error) {
    console.error('Error fetching tender bids:', error);
    res.status(500).json({ error: 'Failed to fetch tender bids' });
  }
});

module.exports = router;
