# 🚀 MUN 2026 - Cyberpunk Conference Website

<div align="center">

![MUN 2026 Cyberpunk](https://img.shields.io/badge/MUN-2026-00ffff?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTIgMkw0IDdWMTFDNCAxNi41NSA3LjUgMjEuNzQgMTIgMjNDMTYuNSAyMS43NCAyMCAxNi41NSAyMCAxMVY3TDEyIDJaIiBzdHJva2U9IiMwMGZmZmYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+)
![Next.js](https://img.shields.io/badge/Next.js-15.5-000000?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react)
![MongoDB](https://img.shields.io/badge/MongoDB-6.6-47A248?style=for-the-badge&logo=mongodb)
![TypeScript](https://img.shields.io/badge/Cyberpunk-Aesthetic-ff00ff?style=for-the-badge)

**A futuristic, cyberpunk-themed Model United Nations conference website featuring neon aesthetics, Matrix effects, and cutting-edge animations.**

[🌐 Live Demo](https://delegate-nexus.preview.emergentagent.com) • [📚 Documentation](#documentation) • [🎨 Features](#features)

</div>

---

## ✨ Features

### 🎨 **Cyberpunk Aesthetic**
- **Neon Glow Effects** - Electric cyan (#00ffff) and magenta (#ff00ff) glows throughout
- **Matrix Rain** - Animated falling code effect in the background
- **Scanlines** - CRT screen overlay for authentic retro-futuristic feel
- **Glitch Effects** - Dynamic text glitch animations
- **Holographic Text** - Rainbow gradient shifting text effects
- **Cyber Grid** - Tron-style grid background pattern
- **Floating Hexagons** - Animated geometric shapes
- **Mouse Glow** - Cursor follows with radial gradient glow

### 🎯 **Core Features**
- **Multi-Page Application** - Home, About, Committees, Registration, Admin Dashboard
- **Responsive Design** - Mobile, tablet, and desktop optimized
- **Smooth Animations** - Framer Motion powered transitions
- **Registration System** - Multi-step form with validation
- **Admin Dashboard** - Real-time statistics and management
- **Committee Management** - 6 different UN committees (UNSC, UNGA, UNHRC, WHO, UNEP, DISEC)

### 🔧 **Technical Features**
- **Server-Side Rendering** - Next.js 15 with App Router
- **Database Integration** - MongoDB with UUID-based IDs
- **RESTful API** - Full CRUD operations
- **Type Safety** - React with modern hooks
- **Custom Fonts** - Orbitron, Rajdhani, Share Tech Mono
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - High-quality component library

---

## 🚀 Quick Start

### Prerequisites
```bash
Node.js 18+ 
MongoDB 6+
yarn or npm
```

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/mun-2026-cyberpunk.git
cd mun-2026-cyberpunk
```

2. **Install dependencies**
```bash
yarn install
# or
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=mun_conference
NEXT_PUBLIC_BASE_URL=http://localhost:3000
CORS_ORIGINS=*
```

4. **Start MongoDB**
```bash
# If using Docker
docker run -d -p 27017:27017 mongo:6

# Or start your local MongoDB service
mongod
```

5. **Run the development server**
```bash
yarn dev
# or
npm run dev
```

6. **Open your browser**
```
http://localhost:3000
```

---

## 📁 Project Structure

```
mun-2026-cyberpunk/
├── app/
│   ├── api/
│   │   └── [[...path]]/
│   │       └── route.js          # API routes (registrations CRUD)
│   ├── page.js                   # Main cyberpunk homepage
│   ├── layout.js                 # Root layout
│   └── globals.css               # Global styles + cyberpunk effects
├── components/
│   └── ui/                       # shadcn/ui components
├── lib/
│   └── utils/                    # Utility functions
├── public/                       # Static assets
├── .env                          # Environment variables
├── package.json                  # Dependencies
└── README.md                     # This file
```

---

## 🎨 Design System

### Color Palette
```css
/* Primary Colors */
--neon-cyan: #00ffff
--neon-magenta: #ff00ff
--neon-green: #39ff14
--neon-yellow: #ffff00

/* Background */
--bg-primary: #000000
--bg-secondary: #0a0a0a

/* Text */
--text-primary: #00ffff
--text-secondary: #ffffff
```

### Typography
- **Headings**: Orbitron (900 weight) - Futuristic, geometric
- **Body**: Rajdhani (400-700 weight) - Clean, readable
- **Mono**: Share Tech Mono - Terminal/code style

### Effects
- **Neon Glow**: `text-shadow: 0 0 10px #00ffff, 0 0 20px #00ffff`
- **Scanlines**: Repeating linear gradient overlay
- **Grid**: 50px×50px cyan grid with opacity

---

## 🔌 API Endpoints

### Registrations

#### `GET /api/registrations`
Fetch all registrations
```json
{
  "success": true,
  "registrations": [...]
}
```

#### `POST /api/registrations`
Create new registration
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "college": "Harvard",
  "committee1": "unsc",
  ...
}
```

#### `PUT /api/registrations`
Update registration status
```json
{
  "id": "uuid-here",
  "status": "approved"
}
```

#### `DELETE /api/registrations?id={uuid}`
Delete a registration

---

## 🧩 Components

### Main Components
- `CyberpunkLoadingScreen` - Animated hexagon loader
- `MatrixRain` - Falling code effect
- `Navigation` - Responsive navbar with terminal style
- `CyberpunkHero` - Main landing section with glitch effects
- `AboutSection` - Benefits cards with neon borders
- `CommitteesSection` - Committee selection cards
- `CyberpunkFooter` - Minimal footer

### UI Components (shadcn/ui)
- Button, Card, Input, Label
- Select, Textarea, Badge
- Accordion, Progress, Tabs
- Toast notifications

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 15.5.16** - React framework with App Router
- **React 18.3.1** - UI library
- **Framer Motion 11.18.0** - Animation library
- **Tailwind CSS 3.4.1** - Utility-first CSS
- **shadcn/ui** - Component library
- **Lucide React** - Icon library

### Backend
- **Next.js API Routes** - Serverless functions
- **MongoDB 6.6.0** - NoSQL database
- **UUID** - Unique identifiers

### Development
- **ESLint** - Code linting
- **PostCSS** - CSS processing
- **Autoprefixer** - CSS vendor prefixes

---

## 🎭 Cyberpunk Effects

### Custom CSS Classes
```css
.neon-cyan { text-shadow: 0 0 10px #00ffff, 0 0 20px #00ffff; }
.neon-magenta { text-shadow: 0 0 10px #ff00ff, 0 0 20px #ff00ff; }
.glitch { animation: glitch 1s linear infinite; }
.holographic { background: linear-gradient(45deg, #00ffff, #ff00ff, #ffff00); }
.cyber-grid { background-image: linear-gradient(...); }
.scanlines { position: relative; /* + pseudo-elements */ }
```

### Animations
- Glitch effect (RGB split)
- Holographic gradient shift
- Pulse glow
- Matrix rain
- Floating hexagons
- Scanline sweep

---

## 📸 Screenshots

### Hero Section
![Hero](screenshots/hero.png)
*Massive holographic text with glitch effects and floating hexagons*

### About Section
![About](screenshots/about.png)
*Neon-bordered benefit cards with color-coded glows*

### Committees
![Committees](screenshots/committees.png)
*Committee selection cards with emoji icons*

---

## 🧪 Testing

All backend API endpoints have been thoroughly tested:
- ✅ POST /api/registrations (Create)
- ✅ GET /api/registrations (Read)
- ✅ PUT /api/registrations (Update)
- ✅ DELETE /api/registrations (Delete)
- ✅ MongoDB connection
- ✅ UUID implementation
- ✅ Error handling

---

## 🚢 Deployment

### Vercel (Recommended)
```bash
vercel --prod
```

### Environment Variables
Make sure to set:
- `MONGO_URL` - MongoDB connection string
- `NEXT_PUBLIC_BASE_URL` - Your production URL

---

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Design Inspiration**: Blade Runner 2049, Cyberpunk 2077, The Matrix
- **Fonts**: Google Fonts (Orbitron, Rajdhani, Share Tech Mono)
- **Icons**: Lucide React
- **Components**: shadcn/ui
- **Animation**: Framer Motion

---

## 📧 Contact

For questions or support:
- **Email**: contact@mun2026.com
- **Website**: [https://delegate-nexus.preview.emergentagent.com](https://delegate-nexus.preview.emergentagent.com)

---

<div align="center">

**Built with ⚡ by the MUN 2026 Team**

*Embrace the future of digital diplomacy*

</div>