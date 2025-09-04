const mongoose = require('mongoose');

const tenderSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Tender title is required'],
    trim: true,
    maxLength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Tender description is required'],
    maxLength: [5000, 'Description cannot exceed 5000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['construction', 'it', 'consulting', 'supplies', 'maintenance', 'other']
  },
  organization: {
    type: String,
    required: [true, 'Organization name is required'],
    trim: true
  },
  estimatedValue: {
    type: Number,
    required: [true, 'Estimated value is required'],
    min: [0, 'Estimated value must be positive']
  },
  currency: {
    type: String,
    default: 'USD',
    enum: ['USD', 'EUR', 'GBP', 'ETH']
  },
  deadline: {
    type: Date,
    required: [true, 'Deadline is required'],
    validate: {
      validator: function(value) {
        return value > new Date();
      },
      message: 'Deadline must be in the future'
    }
  },
  publishDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['draft', 'open', 'closed', 'awarded', 'cancelled'],
    default: 'draft'
  },
  requirements: [{
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    mandatory: {
      type: Boolean,
      default: true
    }
  }],
  documents: [{
    name: {
      type: String,
      required: true
    },
    url: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['specification', 'terms', 'drawing', 'other'],
      default: 'other'
    },
    uploadDate: {
      type: Date,
      default: Date.now
    }
  }],
  evaluationCriteria: [{
    criterion: {
      type: String,
      required: true
    },
    weight: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    description: String
  }],
  createdBy: {
    type: String, // Ethereum address
    required: [true, 'Creator address is required'],
    match: [/^0x[a-fA-F0-9]{40}$/, 'Invalid Ethereum address']
  },
  contactInfo: {
    name: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email address']
    },
    phone: String,
    department: String
  },
  location: {
    country: String,
    state: String,
    city: String,
    address: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  // Blockchain related fields
  blockchainTxHash: {
    type: String,
    match: [/^0x[a-fA-F0-9]{64}$/, 'Invalid transaction hash']
  },
  contractAddress: {
    type: String,
    match: [/^0x[a-fA-F0-9]{40}$/, 'Invalid contract address']
  },
  // Performance tracking
  views: {
    type: Number,
    default: 0
  },
  featured: {
    type: Boolean,
    default: false
  },
  // Awards and results
  awardedBid: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bid'
  },
  awardDate: Date,
  awardReason: String,
  // Audit trail
  statusHistory: [{
    status: String,
    changedBy: String,
    changeDate: {
      type: Date,
      default: Date.now
    },
    reason: String,
    txHash: String
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
tenderSchema.index({ status: 1, deadline: 1 });
tenderSchema.index({ category: 1, status: 1 });
tenderSchema.index({ createdBy: 1 });
tenderSchema.index({ publishDate: -1 });
tenderSchema.index({ 'location.country': 1, 'location.state': 1 });

// Virtual for bid count
tenderSchema.virtual('bidCount', {
  ref: 'Bid',
  localField: '_id',
  foreignField: 'tender',
  count: true
});

// Virtual for time remaining
tenderSchema.virtual('timeRemaining').get(function() {
  if (this.deadline) {
    const now = new Date();
    const deadline = new Date(this.deadline);
    const diffMs = deadline - now;
    
    if (diffMs <= 0) return 'Expired';
    
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) {
      return `${days} days ${hours} hours`;
    } else {
      return `${hours} hours`;
    }
  }
  return null;
});

// Pre-save middleware
tenderSchema.pre('save', function(next) {
  // Auto-close tender if deadline passed
  if (this.deadline && this.deadline <= new Date() && this.status === 'open') {
    this.status = 'closed';
    this.statusHistory.push({
      status: 'closed',
      changedBy: 'system',
      reason: 'Deadline reached'
    });
  }
  
  // Validate evaluation criteria weights sum to 100
  if (this.evaluationCriteria && this.evaluationCriteria.length > 0) {
    const totalWeight = this.evaluationCriteria.reduce((sum, criteria) => sum + criteria.weight, 0);
    if (totalWeight !== 100) {
      return next(new Error('Evaluation criteria weights must sum to 100'));
    }
  }
  
  next();
});

// Static methods
tenderSchema.statics.findActive = function() {
  return this.find({ 
    status: 'open', 
    deadline: { $gt: new Date() } 
  }).sort({ deadline: 1 });
};

tenderSchema.statics.findByCategory = function(category) {
  return this.find({ category, status: 'open' });
};

tenderSchema.statics.findExpiring = function(days = 7) {
  const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + days);
  
  return this.find({
    status: 'open',
    deadline: { $lte: expiryDate, $gt: new Date() }
  });
};

// Instance methods
tenderSchema.methods.addStatusChange = function(status, changedBy, reason, txHash) {
  this.statusHistory.push({
    status,
    changedBy,
    reason,
    txHash
  });
  this.status = status;
  return this.save();
};

tenderSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

tenderSchema.methods.canBid = function() {
  return this.status === 'open' && this.deadline > new Date();
};

module.exports = mongoose.model('Tender', tenderSchema);
