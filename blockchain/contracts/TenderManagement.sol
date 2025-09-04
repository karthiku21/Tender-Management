// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title TenderManagement
 * @dev Smart contract for managing tenders and bids on blockchain
 * @author TenderChain Team
 */
contract TenderManagement is Ownable, AccessControl, ReentrancyGuard, Pausable {
    
    // Role definitions
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant TENDER_CREATOR_ROLE = keccak256("TENDER_CREATOR_ROLE");
    bytes32 public constant EVALUATOR_ROLE = keccak256("EVALUATOR_ROLE");
    
    // Tender status enumeration
    enum TenderStatus { Draft, Open, Closed, Awarded, Cancelled }
    
    // Bid status enumeration
    enum BidStatus { Submitted, UnderReview, Shortlisted, Rejected, Awarded }
    
    // Tender structure
    struct Tender {
        uint256 id;
        string title;
        string description;
        string category;
        address creator;
        uint256 estimatedValue;
        uint256 deadline;
        uint256 createdAt;
        TenderStatus status;
        uint256 bidCount;
        uint256 awardedBidId;
        bool exists;
    }
    
    // Bid structure
    struct Bid {
        uint256 id;
        uint256 tenderId;
        address bidder;
        string companyName;
        uint256 bidAmount;
        bytes32 proposalHash; // Hash of the complete proposal
        uint256 submittedAt;
        BidStatus status;
        uint256 evaluationScore;
        bool exists;
    }
    
    // Evaluation criteria structure
    struct EvaluationCriteria {
        string name;
        uint256 weight; // Weight in percentage (0-100)
        bool mandatory;
    }
    
    // Contract state variables
    uint256 private nextTenderId = 1;
    uint256 private nextBidId = 1;
    
    mapping(uint256 => Tender) public tenders;
    mapping(uint256 => Bid) public bids;
    mapping(uint256 => EvaluationCriteria[]) public tenderCriteria;
    mapping(uint256 => uint256[]) public tenderBids; // tenderId => bidIds[]
    mapping(address => uint256[]) public userTenders; // creator => tenderIds[]
    mapping(address => uint256[]) public userBids; // bidder => bidIds[]
    
    // Security features
    mapping(address => bool) public blacklistedAddresses;
    mapping(uint256 => mapping(address => bool)) public hasSubmittedBid;
    
    // Contract statistics
    uint256 public totalTenders;
    uint256 public totalBids;
    uint256 public totalValueAwarded;
    
    // Events
    event TenderCreated(
        uint256 indexed tenderId,
        address indexed creator,
        string title,
        uint256 estimatedValue,
        uint256 deadline
    );
    
    event TenderStatusChanged(
        uint256 indexed tenderId,
        TenderStatus oldStatus,
        TenderStatus newStatus,
        address changedBy
    );
    
    event BidSubmitted(
        uint256 indexed bidId,
        uint256 indexed tenderId,
        address indexed bidder,
        string companyName,
        uint256 bidAmount
    );
    
    event BidStatusChanged(
        uint256 indexed bidId,
        uint256 indexed tenderId,
        BidStatus oldStatus,
        BidStatus newStatus,
        address changedBy
    );
    
    event TenderAwarded(
        uint256 indexed tenderId,
        uint256 indexed winningBidId,
        address indexed winner,
        uint256 awardAmount
    );
    
    event EvaluationScoreUpdated(
        uint256 indexed bidId,
        uint256 score,
        address evaluator
    );
    
    event EmergencyStop(address admin);
    event EmergencyResume(address admin);
    
    // Modifiers
    modifier tenderExists(uint256 _tenderId) {
        require(tenders[_tenderId].exists, "Tender does not exist");
        _;
    }
    
    modifier bidExists(uint256 _bidId) {
        require(bids[_bidId].exists, "Bid does not exist");
        _;
    }
    
    modifier onlyTenderCreator(uint256 _tenderId) {
        require(
            tenders[_tenderId].creator == msg.sender || hasRole(ADMIN_ROLE, msg.sender),
            "Only tender creator or admin can perform this action"
        );
        _;
    }
    
    modifier onlyEvaluator() {
        require(
            hasRole(EVALUATOR_ROLE, msg.sender) || hasRole(ADMIN_ROLE, msg.sender),
            "Only evaluators or admins can perform this action"
        );
        _;
    }
    
    modifier notBlacklisted(address _address) {
        require(!blacklistedAddresses[_address], "Address is blacklisted");
        _;
    }
    
    modifier validTenderStatus(uint256 _tenderId, TenderStatus _expectedStatus) {
        require(tenders[_tenderId].status == _expectedStatus, "Invalid tender status");
        _;
    }
    
    // Constructor
    constructor() Ownable(msg.sender) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        _grantRole(TENDER_CREATOR_ROLE, msg.sender);
        _grantRole(EVALUATOR_ROLE, msg.sender);
    }
    
    /**
     * @dev Creates a new tender
     * @param _title Title of the tender
     * @param _description Description of the tender
     * @param _category Category of the tender
     * @param _estimatedValue Estimated value in wei
     * @param _deadline Deadline timestamp
     */
    function createTender(
        string memory _title,
        string memory _description,
        string memory _category,
        uint256 _estimatedValue,
        uint256 _deadline
    ) external whenNotPaused notBlacklisted(msg.sender) returns (uint256) {
        require(bytes(_title).length > 0, "Title cannot be empty");
        require(bytes(_description).length > 0, "Description cannot be empty");
        require(_estimatedValue > 0, "Estimated value must be greater than 0");
        require(_deadline > block.timestamp, "Deadline must be in the future");
        require(
            hasRole(TENDER_CREATOR_ROLE, msg.sender) || hasRole(ADMIN_ROLE, msg.sender),
            "Not authorized to create tenders"
        );
        
        uint256 tenderId = nextTenderId++;
        
        tenders[tenderId] = Tender({
            id: tenderId,
            title: _title,
            description: _description,
            category: _category,
            creator: msg.sender,
            estimatedValue: _estimatedValue,
            deadline: _deadline,
            createdAt: block.timestamp,
            status: TenderStatus.Open,
            bidCount: 0,
            awardedBidId: 0,
            exists: true
        });
        
        userTenders[msg.sender].push(tenderId);
        totalTenders++;
        
        emit TenderCreated(tenderId, msg.sender, _title, _estimatedValue, _deadline);
        
        return tenderId;
    }
    
    /**
     * @dev Submits a bid for a tender
     * @param _tenderId ID of the tender
     * @param _companyName Name of the bidding company
     * @param _bidAmount Bid amount in wei
     * @param _proposalHash Hash of the complete proposal document
     */
    function submitBid(
        uint256 _tenderId,
        string memory _companyName,
        uint256 _bidAmount,
        bytes32 _proposalHash
    ) external whenNotPaused notBlacklisted(msg.sender) tenderExists(_tenderId) returns (uint256) {
        Tender storage tender = tenders[_tenderId];
        
        require(tender.status == TenderStatus.Open, "Tender is not open for bidding");
        require(block.timestamp <= tender.deadline, "Tender deadline has passed");
        require(!hasSubmittedBid[_tenderId][msg.sender], "Already submitted a bid for this tender");
        require(_bidAmount > 0, "Bid amount must be greater than 0");
        require(bytes(_companyName).length > 0, "Company name cannot be empty");
        require(_proposalHash != bytes32(0), "Proposal hash cannot be empty");
        require(msg.sender != tender.creator, "Tender creator cannot bid on their own tender");
        
        uint256 bidId = nextBidId++;
        
        bids[bidId] = Bid({
            id: bidId,
            tenderId: _tenderId,
            bidder: msg.sender,
            companyName: _companyName,
            bidAmount: _bidAmount,
            proposalHash: _proposalHash,
            submittedAt: block.timestamp,
            status: BidStatus.Submitted,
            evaluationScore: 0,
            exists: true
        });
        
        tenderBids[_tenderId].push(bidId);
        userBids[msg.sender].push(bidId);
        hasSubmittedBid[_tenderId][msg.sender] = true;
        tender.bidCount++;
        totalBids++;
        
        emit BidSubmitted(bidId, _tenderId, msg.sender, _companyName, _bidAmount);
        
        return bidId;
    }
    
    /**
     * @dev Updates the status of a tender
     * @param _tenderId ID of the tender
     * @param _newStatus New status for the tender
     */
    function updateTenderStatus(
        uint256 _tenderId,
        TenderStatus _newStatus
    ) external tenderExists(_tenderId) onlyTenderCreator(_tenderId) {
        Tender storage tender = tenders[_tenderId];
        TenderStatus oldStatus = tender.status;
        
        require(oldStatus != _newStatus, "Status is already set to this value");
        require(_isValidStatusTransition(oldStatus, _newStatus), "Invalid status transition");
        
        tender.status = _newStatus;
        
        emit TenderStatusChanged(_tenderId, oldStatus, _newStatus, msg.sender);
    }
    
    /**
     * @dev Updates the evaluation score of a bid
     * @param _bidId ID of the bid
     * @param _score Evaluation score (0-100)
     */
    function updateBidEvaluationScore(
        uint256 _bidId,
        uint256 _score
    ) external bidExists(_bidId) onlyEvaluator {
        require(_score <= 100, "Score cannot exceed 100");
        
        Bid storage bid = bids[_bidId];
        Tender storage tender = tenders[bid.tenderId];
        
        require(tender.status == TenderStatus.Closed, "Tender must be closed for evaluation");
        
        bid.evaluationScore = _score;
        
        if (bid.status == BidStatus.Submitted) {
            bid.status = BidStatus.UnderReview;
            emit BidStatusChanged(_bidId, bid.tenderId, BidStatus.Submitted, BidStatus.UnderReview, msg.sender);
        }
        
        emit EvaluationScoreUpdated(_bidId, _score, msg.sender);
    }
    
    /**
     * @dev Awards a tender to the winning bid
     * @param _tenderId ID of the tender
     * @param _winningBidId ID of the winning bid
     */
    function awardTender(
        uint256 _tenderId,
        uint256 _winningBidId
    ) external tenderExists(_tenderId) bidExists(_winningBidId) onlyTenderCreator(_tenderId) {
        Tender storage tender = tenders[_tenderId];
        Bid storage winningBid = bids[_winningBidId];
        
        require(tender.status == TenderStatus.Closed, "Tender must be closed before awarding");
        require(winningBid.tenderId == _tenderId, "Bid does not belong to this tender");
        require(winningBid.status == BidStatus.UnderReview || winningBid.status == BidStatus.Shortlisted, "Invalid bid status for awarding");
        
        // Update tender
        tender.status = TenderStatus.Awarded;
        tender.awardedBidId = _winningBidId;
        
        // Update winning bid
        winningBid.status = BidStatus.Awarded;
        
        // Update other bids to rejected
        uint256[] memory bidIds = tenderBids[_tenderId];
        for (uint256 i = 0; i < bidIds.length; i++) {
            if (bidIds[i] != _winningBidId) {
                Bid storage loseBid = bids[bidIds[i]];
                if (loseBid.status != BidStatus.Rejected) {
                    BidStatus oldStatus = loseBid.status;
                    loseBid.status = BidStatus.Rejected;
                    emit BidStatusChanged(bidIds[i], _tenderId, oldStatus, BidStatus.Rejected, msg.sender);
                }
            }
        }
        
        totalValueAwarded += winningBid.bidAmount;
        
        emit TenderAwarded(_tenderId, _winningBidId, winningBid.bidder, winningBid.bidAmount);
        emit TenderStatusChanged(_tenderId, TenderStatus.Closed, TenderStatus.Awarded, msg.sender);
        emit BidStatusChanged(_winningBidId, _tenderId, BidStatus.UnderReview, BidStatus.Awarded, msg.sender);
    }
    
    /**
     * @dev Adds evaluation criteria for a tender
     * @param _tenderId ID of the tender
     * @param _criteria Array of evaluation criteria
     */
    function addEvaluationCriteria(
        uint256 _tenderId,
        EvaluationCriteria[] memory _criteria
    ) external tenderExists(_tenderId) onlyTenderCreator(_tenderId) {
        require(_criteria.length > 0, "At least one criterion is required");
        
        // Validate total weight is 100%
        uint256 totalWeight = 0;
        for (uint256 i = 0; i < _criteria.length; i++) {
            require(bytes(_criteria[i].name).length > 0, "Criterion name cannot be empty");
            require(_criteria[i].weight > 0, "Criterion weight must be greater than 0");
            totalWeight += _criteria[i].weight;
        }
        require(totalWeight == 100, "Total weight must equal 100%");
        
        // Clear existing criteria
        delete tenderCriteria[_tenderId];
        
        // Add new criteria
        for (uint256 i = 0; i < _criteria.length; i++) {
            tenderCriteria[_tenderId].push(_criteria[i]);
        }
    }
    
    /**
     * @dev Closes tender automatically when deadline is reached
     * @param _tenderId ID of the tender
     */
    function closeTenderOnDeadline(uint256 _tenderId) external tenderExists(_tenderId) {
        Tender storage tender = tenders[_tenderId];
        require(tender.status == TenderStatus.Open, "Tender is not open");
        require(block.timestamp > tender.deadline, "Deadline has not passed yet");
        
        tender.status = TenderStatus.Closed;
        
        emit TenderStatusChanged(_tenderId, TenderStatus.Open, TenderStatus.Closed, msg.sender);
    }
    
    // View functions
    
    /**
     * @dev Gets tender details
     * @param _tenderId ID of the tender
     * @return Tender details
     */
    function getTender(uint256 _tenderId) external view tenderExists(_tenderId) returns (Tender memory) {
        return tenders[_tenderId];
    }
    
    /**
     * @dev Gets bid details
     * @param _bidId ID of the bid
     * @return Bid details
     */
    function getBid(uint256 _bidId) external view bidExists(_bidId) returns (Bid memory) {
        return bids[_bidId];
    }
    
    /**
     * @dev Gets all bids for a tender
     * @param _tenderId ID of the tender
     * @return Array of bid IDs
     */
    function getTenderBids(uint256 _tenderId) external view tenderExists(_tenderId) returns (uint256[] memory) {
        return tenderBids[_tenderId];
    }
    
    /**
     * @dev Gets evaluation criteria for a tender
     * @param _tenderId ID of the tender
     * @return Array of evaluation criteria
     */
    function getTenderCriteria(uint256 _tenderId) external view tenderExists(_tenderId) returns (EvaluationCriteria[] memory) {
        return tenderCriteria[_tenderId];
    }
    
    /**
     * @dev Gets tenders created by a user
     * @param _creator Address of the creator
     * @return Array of tender IDs
     */
    function getUserTenders(address _creator) external view returns (uint256[] memory) {
        return userTenders[_creator];
    }
    
    /**
     * @dev Gets bids submitted by a user
     * @param _bidder Address of the bidder
     * @return Array of bid IDs
     */
    function getUserBids(address _bidder) external view returns (uint256[] memory) {
        return userBids[_bidder];
    }
    
    /**
     * @dev Gets contract statistics
     * @return totalTenders, totalBids, totalValueAwarded
     */
    function getContractStats() external view returns (uint256, uint256, uint256) {
        return (totalTenders, totalBids, totalValueAwarded);
    }
    
    // Admin functions
    
    /**
     * @dev Blacklists an address
     * @param _address Address to blacklist
     */
    function blacklistAddress(address _address) external onlyRole(ADMIN_ROLE) {
        blacklistedAddresses[_address] = true;
    }
    
    /**
     * @dev Removes an address from blacklist
     * @param _address Address to remove from blacklist
     */
    function removeFromBlacklist(address _address) external onlyRole(ADMIN_ROLE) {
        blacklistedAddresses[_address] = false;
    }
    
    /**
     * @dev Emergency stop function
     */
    function emergencyStop() external onlyRole(ADMIN_ROLE) {
        _pause();
        emit EmergencyStop(msg.sender);
    }
    
    /**
     * @dev Resume from emergency stop
     */
    function emergencyResume() external onlyRole(ADMIN_ROLE) {
        _unpause();
        emit EmergencyResume(msg.sender);
    }
    
    /**
     * @dev Grant tender creator role to an address
     * @param _address Address to grant role to
     */
    function grantTenderCreatorRole(address _address) external onlyRole(ADMIN_ROLE) {
        _grantRole(TENDER_CREATOR_ROLE, _address);
    }
    
    /**
     * @dev Grant evaluator role to an address
     * @param _address Address to grant role to
     */
    function grantEvaluatorRole(address _address) external onlyRole(ADMIN_ROLE) {
        _grantRole(EVALUATOR_ROLE, _address);
    }
    
    // Internal functions
    
    /**
     * @dev Validates tender status transitions
     * @param _currentStatus Current status
     * @param _newStatus New status
     * @return bool Whether transition is valid
     */
    function _isValidStatusTransition(TenderStatus _currentStatus, TenderStatus _newStatus) internal pure returns (bool) {
        if (_currentStatus == TenderStatus.Draft) {
            return _newStatus == TenderStatus.Open || _newStatus == TenderStatus.Cancelled;
        } else if (_currentStatus == TenderStatus.Open) {
            return _newStatus == TenderStatus.Closed || _newStatus == TenderStatus.Cancelled;
        } else if (_currentStatus == TenderStatus.Closed) {
            return _newStatus == TenderStatus.Awarded || _newStatus == TenderStatus.Open;
        }
        return false;
    }
}
