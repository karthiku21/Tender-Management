const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema({
  tender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tender',
    required: [true, 'Tender reference is required']
  },
  bidder: {
    type: String, // Ethereum address
    required: [true, 'Bidder address is required'],
    match: [/^0x[a-fA-F0-9]{40}$/, 'Invalid Ethereum address']
  },
  companyName: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    maxLength: [200, 'Company name cannot exceed 200 characters']
  },
  contactPerson: {
    name: {
      type: String,
      required: [true, 'Contact person name is required']
    },
    email: {
      type: String,
      required: [true, 'Contact email is required'],
      match: [/^\S+@\S+\.\S+$/, 'Invalid email address']
    },
    phone: {
      type: String,
      required: [true, 'Contact phone is required']
    },
    position: String
  },
  bidAmount: {
    type: Number,
    required: [true, 'Bid amount is required'],
    min: [0, 'Bid amount must be positive']
  },
  currency: {
    type: String,
    default: 'USD',
    enum: ['USD', 'EUR', 'GBP', 'ETH']
  },
  proposedTimeline: {
    startDate: {
      type: Date,
      required: [true, 'Start date is required']
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required']
    },
    milestones: [{
      title: {
        type: String,
        required: true
      },
      description: String,
      expectedDate: {
        type: Date,
        required: true
      },
      deliverables: [String]
    }]
  },
  technicalProposal: {
    approach: {
      type: String,
      required: [true, 'Technical approach is required'],
      maxLength: [5000, 'Technical approach cannot exceed 5000 characters']
    },
    methodology: {
      type: String,
      maxLength: [3000, 'Methodology cannot exceed 3000 characters']
    },
    keyFeatures: [String],
    riskMitigation: String,
    qualityAssurance: String
  },
  teamComposition: [{
    name: {
      type: String,
      required: true
    },
    role: {
      type: String,
      required: true
    },
    experience: {
      type: String,
      required: true
    },
    qualifications: [String],
    allocation: {
      type: Number, // Percentage of time
      min: 0,
      max: 100
    }
  }],
  companyProfile: {
    establishedYear: Number,
    employeeCount: Number,
    annualRevenue: Number,
    certifications: [String],
    previousProjects: [{
      title: String,
      client: String,
      value: Number,
      duration: String,
      description: String,
      completionDate: Date
    }],
    references: [{
      clientName: String,
      contactPerson: String,
      email: String,
      phone: String,
      projectDescription: String
    }]
  },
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
      enum: ['proposal', 'certificate', 'reference', 'technical', 'financial', 'other'],
      default: 'other'
    },
    uploadDate: {
      type: Date,
      default: Date.now
    },
    fileSize: Number,
    mimeType: String
  }],
  status: {
    type: String,
    enum: ['draft', 'submitted', 'under_review', 'shortlisted', 'rejected', 'awarded'],
    default: 'draft'
  },
  submissionDate: {
    type: Date,
    default: Date.now
  },
  // Evaluation scores
  evaluationScores: [{
    criterion: String,
    score: {
      type: Number,
      min: 0,
      max: 100
    },
    comments: String,
    evaluatedBy: String,
    evaluationDate: {
      type: Date,
      default: Date.now
    }
  }],
  totalScore: {
    type: Number,
    min: 0,
    max: 100
  },
  ranking: Number,
  // Blockchain related fields
  blockchainTxHash: {
    type: String,
    match: [/^0x[a-fA-F0-9]{64}$/, 'Invalid transaction hash']
  },
  bidHash: {
    type: String,
    required: true,
    unique: true
  },
  // Comments and feedback
  internalComments: [{
    comment: String,
    commentedBy: String,
    commentDate: {
      type: Date,
      default: Date.now
    },
    confidential: {
      type: Boolean,
      default: true
    }
  }],
  publicFeedback: String,
  // Financial details
  paymentTerms: {
    type: String,
    maxLength: [1000, 'Payment terms cannot exceed 1000 characters']
  },
  warrantyPeriod: String,
  maintenanceSupport: String,
  // Compliance
  complianceChecklist: [{
    requirement: String,
    status: {
      type: String,
      enum: ['compliant', 'non-compliant', 'partial', 'not-applicable'],
      default: 'not-applicable'
    },
    evidence: String,
    verifiedBy: String,
    verificationDate: Date
  }],
  // Award details (if awarded)
  awardDetails: {
    awardDate: Date,
    contractValue: Number,
    contractDuration: String,
    specialConditions: [String],
    bondRequirement: Number
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
bidSchema.index({ tender: 1, bidder: 1 }, { unique: true }); // One bid per bidder per tender
bidSchema.index({ status: 1, submissionDate: -1 });
bidSchema.index({ bidder: 1, submissionDate: -1 });
bidSchema.index({ tender: 1, totalScore: -1 });
bidSchema.index({ bidHash: 1 }, { unique: true });

// Virtual for bid duration in days
bidSchema.virtual('projectDuration').get(function() {
  if (this.proposedTimeline && this.proposedTimeline.startDate && this.proposedTimeline.endDate) {
    const diffMs = this.proposedTimeline.endDate - this.proposedTimeline.startDate;
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  }
  return null;
});

// Virtual for team size
bidSchema.virtual('teamSize').get(function() {
  return this.teamComposition ? this.teamComposition.length : 0;
});

// Pre-save middleware
bidSchema.pre('save', function(next) {
  // Generate bid hash if not exists
  if (!this.bidHash) {
    const crypto = require('crypto');
    const hashData = `${this.tender}_${this.bidder}_${this.bidAmount}_${Date.now()}`;
    this.bidHash = crypto.createHash('sha256').update(hashData).digest('hex');
  }
  
  // Calculate total score if evaluation scores exist
  if (this.evaluationScores && this.evaluationScores.length > 0) {
    const totalScore = this.evaluationScores.reduce((sum, score) => sum + score.score, 0);
    this.totalScore = totalScore / this.evaluationScores.length;
  }
  
  // Auto-set submission date when status changes to submitted
  if (this.isModified('status') && this.status === 'submitted' && !this.submissionDate) {
    this.submissionDate = new Date();
  }
  
  next();
});

// Static methods
bidSchema.statics.findByTender = function(tenderId) {
  return this.find({ tender: tenderId }).populate('tender', 'title deadline');
};

bidSchema.statics.findByBidder = function(bidderAddress) {
  return this.find({ bidder: bidderAddress }).populate('tender', 'title category status deadline');
};

bidSchema.statics.findWinningBids = function() {
  return this.find({ status: 'awarded' }).populate('tender', 'title organization');
};

bidSchema.statics.getLeaderboard = function(tenderId) {
  return this.find({ 
    tender: tenderId, 
    status: { $in: ['submitted', 'under_review', 'shortlisted'] } 
  })
  .sort({ totalScore: -1, bidAmount: 1 })
  .select('companyName bidAmount totalScore ranking submissionDate');
};

// Instance methods
bidSchema.methods.addEvaluationScore = function(criterion, score, comments, evaluatedBy) {
  this.evaluationScores.push({
    criterion,
    score,
    comments,
    evaluatedBy
  });
  return this.save();
};

bidSchema.methods.addInternalComment = function(comment, commentedBy, confidential = true) {
  this.internalComments.push({
    comment,
    commentedBy,
    confidential
  });
  return this.save();
};

bidSchema.methods.updateStatus = function(newStatus, reason) {
  this.status = newStatus;
  
  if (newStatus === 'awarded') {
    this.awardDetails = {
      awardDate: new Date(),
      contractValue: this.bidAmount
    };
  }
  
  return this.save();
};

bidSchema.methods.calculateComplianceScore = function() {
  if (!this.complianceChecklist || this.complianceChecklist.length === 0) return 0;
  
  const compliantCount = this.complianceChecklist.filter(item => 
    item.status === 'compliant'
  ).length;
  
  return (compliantCount / this.complianceChecklist.length) * 100;
};

bidSchema.methods.isEditable = function() {
  return ['draft'].includes(this.status);
};

bidSchema.methods.canWithdraw = function() {
  return ['draft', 'submitted'].includes(this.status);
};

module.exports = mongoose.model('Bid', bidSchema);
