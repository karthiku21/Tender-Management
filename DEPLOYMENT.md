# Vercel Deployment Guide

## Prerequisites
1. [Vercel Account](https://vercel.com)
2. [Vercel CLI](https://vercel.com/docs/cli) installed globally: `npm i -g vercel`
3. [MongoDB Atlas](https://www.mongodb.com/atlas) database (free tier available)

## Step 1: Database Setup (MongoDB Atlas)
1. Create a MongoDB Atlas account
2. Create a new cluster (free tier is sufficient)
3. Create a database user with read/write permissions
4. Whitelist your IP addresses (or use 0.0.0.0/0 for all IPs)
5. Get your connection string (looks like: `mongodb+srv://username:password@cluster0.xyz.mongodb.net/tender_management`)

## Step 2: Environment Variables
1. Copy `.env.example` to `.env.local` (for local testing)
2. Update the values:
   ```
   MONGODB_URI=mongodb+srv://your-username:your-password@cluster0.xyz.mongodb.net/tender_management?retryWrites=true&w=majority
   JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
   NODE_ENV=production
   FRONTEND_URL=https://your-app-name.vercel.app
   ```

## Step 3: Deploy to Vercel

### Option A: Using Vercel CLI (Recommended)
1. Open terminal in project root
2. Run: `vercel login` (if not already logged in)
3. Run: `vercel`
4. Follow the prompts:
   - Set up and deploy: Yes
   - Which scope: Your account
   - Link to existing project: No
   - Project name: tender-management-blockchain (or your choice)
   - Directory: ./
5. Add environment variables:
   ```bash
   vercel env add MONGODB_URI
   vercel env add JWT_SECRET
   vercel env add NODE_ENV
   vercel env add FRONTEND_URL
   ```
6. Redeploy: `vercel --prod`

### Option B: Using Vercel Dashboard
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "Import Project"
3. Import from Git repository
4. Configure:
   - Framework: Vue.js
   - Root directory: ./
   - Build command: npm run build
   - Output directory: dist
5. Add environment variables in Settings → Environment Variables
6. Deploy

## Step 4: Post-Deployment Configuration
1. Update `FRONTEND_URL` environment variable with your actual Vercel URL
2. Redeploy if needed
3. Test the application

## Step 5: Blockchain Configuration (Important)
**Note**: This app currently uses a local Hardhat network for blockchain functionality. For production:

### Option A: Use Testnet (Recommended)
1. Update blockchain configuration to use a testnet (Sepolia, Goerli, etc.)
2. Deploy smart contracts to testnet
3. Update contract addresses in the application
4. Provide testnet ETH for users

### Option B: Mock Mode (No blockchain)
1. Implement a mock blockchain service
2. Store all data in MongoDB
3. Remove MetaMask dependencies

## Troubleshooting
- **Build fails**: Check Node.js version compatibility
- **API routes not found**: Verify `vercel.json` configuration
- **Database connection fails**: Check MongoDB Atlas connection string and network access
- **Environment variables not working**: Ensure they're set in Vercel dashboard

## Important Notes
- The `/api` routes are handled by serverless functions
- Static files are served from the `dist` folder
- MongoDB connection is established on each API call (serverless nature)
- MetaMask integration requires HTTPS in production

## Local Testing Before Deployment
```bash
# Install dependencies
npm install

# Build the project
npm run build

# Test the build locally
npm run preview

# Test API endpoints
vercel dev
```
