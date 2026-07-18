# 🛠️ Setup Guide - MUN 2026 Cyberpunk Website

## System Requirements

- **Node.js**: 18.x or higher
- **MongoDB**: 6.x or higher
- **RAM**: 4GB minimum (8GB recommended)
- **Storage**: 500MB free space

---

## Step-by-Step Installation

### 1. Install Node.js

**macOS:**
```bash
brew install node@18
```

**Ubuntu/Debian:**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**Windows:**
Download from [nodejs.org](https://nodejs.org/)

### 2. Install MongoDB

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community@6.0
brew services start mongodb-community@6.0
```

**Ubuntu:**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

**Docker (All platforms):**
```bash
docker run -d -p 27017:27017 --name mongodb mongo:6
```

### 3. Clone and Setup Project

```bash
# Clone repository
git clone https://github.com/yourusername/mun-2026-cyberpunk.git
cd mun-2026-cyberpunk

# Install dependencies
yarn install

# Copy environment file
cp .env.example .env

# Edit .env with your settings
nano .env  # or use your preferred editor
```

### 4. Configure Environment

Edit `.env` file:

```env
# Local Development
MONGO_URL=mongodb://localhost:27017
DB_NAME=mun_conference
NEXT_PUBLIC_BASE_URL=http://localhost:3000
CORS_ORIGINS=*

# Production (Vercel + MongoDB Atlas)
# MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/mun_conference
# NEXT_PUBLIC_BASE_URL=https://yourdomain.com
```

### 5. Start Development Server

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Production Deployment

### Deploy to Vercel

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Login to Vercel**
```bash
vercel login
```

3. **Deploy**
```bash
vercel --prod
```

4. **Set Environment Variables**
In Vercel Dashboard:
- Go to Project Settings → Environment Variables
- Add `MONGO_URL`, `NEXT_PUBLIC_BASE_URL`

### MongoDB Atlas Setup

1. Create account at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a new cluster (Free M0 tier available)
3. Get connection string:
   ```
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>
   ```
4. Whitelist IP: `0.0.0.0/0` (or specific IPs)
5. Add to `.env` as `MONGO_URL`

---

## Troubleshooting

### MongoDB Connection Issues

**Error: `ECONNREFUSED 127.0.0.1:27017`**
```bash
# Check if MongoDB is running
sudo systemctl status mongod  # Linux
brew services list            # macOS

# Start MongoDB
sudo systemctl start mongod   # Linux
brew services start mongodb-community  # macOS
```

### Port Already in Use

**Error: `Port 3000 is already in use`**
```bash
# Find and kill process
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3001 yarn dev
```

### Module Not Found

**Error: `Cannot find module 'xyz'`**
```bash
# Clear and reinstall
rm -rf node_modules yarn.lock
yarn install
```

### Build Errors

```bash
# Clear Next.js cache
rm -rf .next

# Rebuild
yarn build
```

---

## Development Tips

### Hot Reload
The app uses Next.js fast refresh. Changes to files automatically reload.

### Database GUI
Use **MongoDB Compass** for visual database management:
- Download: [mongodb.com/products/compass](https://www.mongodb.com/products/compass)
- Connect to: `mongodb://localhost:27017`

### VS Code Extensions
- ES7+ React/Redux/React-Native snippets
- Tailwind CSS IntelliSense
- ESLint
- Prettier
- MongoDB for VS Code

---

## Testing

### Manual API Testing

```bash
# Test registration creation
curl -X POST http://localhost:3000/api/registrations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "+1234567890",
    "college": "Test College",
    "committee1": "unsc"
  }'

# Get all registrations
curl http://localhost:3000/api/registrations
```

---

## Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Framer Motion Documentation](https://www.framer.com/motion/)

---

## Getting Help

If you encounter issues:
1. Check this guide
2. Check [GitHub Issues](https://github.com/yourusername/mun-2026-cyberpunk/issues)
3. Create a new issue with:
   - Error message
   - Steps to reproduce
   - Environment details (OS, Node version, etc.)