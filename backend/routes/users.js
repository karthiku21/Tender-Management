const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { authenticateToken, requireAnyRole } = require('../middleware/auth');

// Mock user database (in real app, use MongoDB User model)
let users = [
  {
    id: '1',
    email: 'admin@tender.com',
    password: '$2a$10$8ZH.E8.0Z8ZH.E8.0Z8ZH.OHE8.0Z8ZH.E8.0Z8ZH.E8.0Z8ZH.E8', // password: admin123
    name: 'Admin User',
    role: 'admin',
    walletAddress: '0x1234...abcd',
    createdAt: new Date('2024-01-01')
  },
  {
    id: '2',
    email: 'vendor@example.com',
    password: '$2a$10$8ZH.E8.0Z8ZH.E8.0Z8ZH.OHE8.0Z8ZH.E8.0Z8ZH.E8.0Z8ZH.E8', // password: vendor123
    name: 'Vendor User',
    role: 'vendor',
    companyName: 'Example Corp',
    walletAddress: '0x5678...efgh',
    createdAt: new Date('2024-01-02')
  }
];

// Validation rules
const registerValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('name').isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('role').isIn(['vendor', 'tender_creator']).withMessage('Role must be vendor or tender_creator'),
  body('walletAddress').matches(/^0x[a-fA-F0-9]{40}$/).withMessage('Valid Ethereum wallet address required')
];

const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
];

// POST /api/users/register - Register new user
router.post('/register', registerValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, name, role, companyName, walletAddress } = req.body;

    // Check if user already exists
    const existingUser = users.find(user => 
      user.email === email || user.walletAddress === walletAddress
    );

    if (existingUser) {
      return res.status(400).json({ 
        error: 'User already exists with this email or wallet address' 
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = {
      id: (users.length + 1).toString(),
      email,
      password: hashedPassword,
      name,
      role,
      companyName: companyName || '',
      walletAddress,
      createdAt: new Date(),
      isVerified: false
    };

    users.push(newUser);

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: newUser.id, 
        email: newUser.email, 
        role: newUser.role,
        walletAddress: newUser.walletAddress
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    // Remove password from response
    const { password: _, ...userResponse } = newUser;

    res.status(201).json({
      message: 'User registered successfully',
      user: userResponse,
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Failed to register user' });
  }
});

// POST /api/users/login - Login user
router.post('/login', loginValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        role: user.role,
        walletAddress: user.walletAddress
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    // Remove password from response
    const { password: _, ...userResponse } = user;

    res.json({
      message: 'Login successful',
      user: userResponse,
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Failed to login' });
  }
});

// POST /api/users/wallet-login - Login with wallet signature
router.post('/wallet-login', async (req, res) => {
  try {
    const { walletAddress, signature, message } = req.body;

    if (!walletAddress || !signature || !message) {
      return res.status(400).json({ error: 'Wallet address, signature, and message are required' });
    }

    // Find user by wallet address
    const user = users.find(u => u.walletAddress.toLowerCase() === walletAddress.toLowerCase());
    if (!user) {
      return res.status(401).json({ error: 'Wallet not registered' });
    }

    // In a real application, you would verify the signature here
    // For now, we'll skip signature verification for demo purposes

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        role: user.role,
        walletAddress: user.walletAddress
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    // Remove password from response
    const { password: _, ...userResponse } = user;

    res.json({
      message: 'Wallet login successful',
      user: userResponse,
      token
    });
  } catch (error) {
    console.error('Wallet login error:', error);
    res.status(500).json({ error: 'Failed to login with wallet' });
  }
});

// GET /api/users/profile - Get current user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = users.find(u => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Remove password from response
    const { password: _, ...userResponse } = user;
    res.json({ user: userResponse });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// PUT /api/users/profile - Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { name, companyName, phone, address } = req.body;

    const userIndex = users.findIndex(u => u.id === req.user.id);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update user data
    users[userIndex] = {
      ...users[userIndex],
      name: name || users[userIndex].name,
      companyName: companyName || users[userIndex].companyName,
      phone: phone || users[userIndex].phone,
      address: address || users[userIndex].address,
      updatedAt: new Date()
    };

    // Remove password from response
    const { password: _, ...userResponse } = users[userIndex];

    res.json({
      message: 'Profile updated successfully',
      user: userResponse
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// GET /api/users - Get all users (admin only)
router.get('/', authenticateToken, requireAnyRole(['admin']), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Filter out passwords
    const usersResponse = users
      .slice(skip, skip + limit)
      .map(({ password, ...user }) => user);

    res.json({
      users: usersResponse,
      pagination: {
        current: page,
        pages: Math.ceil(users.length / limit),
        total: users.length
      }
    });
  } catch (error) {
    console.error('Users fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// PUT /api/users/:id/role - Update user role (admin only)
router.put('/:id/role', authenticateToken, requireAnyRole(['admin']), async (req, res) => {
  try {
    const { role } = req.body;

    if (!['vendor', 'tender_creator', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const userIndex = users.findIndex(u => u.id === req.params.id);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    users[userIndex].role = role;
    users[userIndex].updatedAt = new Date();

    // Remove password from response
    const { password: _, ...userResponse } = users[userIndex];

    res.json({
      message: 'User role updated successfully',
      user: userResponse
    });
  } catch (error) {
    console.error('Role update error:', error);
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

// POST /api/users/logout - Logout user (optional - JWT is stateless)
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    // In a real application, you might maintain a blacklist of tokens
    // For JWT, logout is typically handled on the client side
    res.json({ message: 'Logout successful' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Failed to logout' });
  }
});

module.exports = router;
