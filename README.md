# 🎵 Top Fan AI Quiz Platform

An AI-powered music quiz platform built with Next.js 14 that lets users test their music knowledge with intelligent, personalized quizzes. Compete with fans worldwide, climb leaderboards, and win amazing prizes!

## ✨ Features

### 🎯 Core Features
- **AI-Powered Quiz Generation**: Dynamic quizzes created using Anthropic's Claude AI
- **Spotify Integration**: Real-time artist search and music data
- **Intelligent Difficulty Scaling**: Adaptive questions based on user performance
- **Real-time Leaderboards**: Global and artist-specific rankings
- **Performance Optimizations**: Intelligent caching and optimized API routes
- **Responsive Design**: Mobile-first design with touch gestures support
- **PWA Support**: Progressive Web App with offline capabilities

### 🎮 Game Modes
- **Artist-Specific Quizzes**: Deep dive into your favorite artists
- **Battle Mode**: Head-to-head competitions
- **Tournament System**: Seasonal competitions with prizes
- **Raffle System**: Win exclusive merchandise and concert tickets

### 🏆 Social Features
- **Global Leaderboards**: See how you rank worldwide
- **Achievement System**: Unlock badges and milestones
- **User Profiles**: Track your music knowledge journey
- **Competition History**: View past performance and growth

## 🚀 Technology Stack

- **Frontend**: Next.js 14 with App Router, TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **AI**: Anthropic Claude for intelligent quiz generation
- **Music Data**: Spotify Web API integration
- **Database**: Prisma ORM with PostgreSQL (Supabase)
- **Authentication**: NextAuth.js with Google OAuth
- **Deployment**: Vercel (recommended) / Netlify
- **Package Manager**: Bun (recommended) / npm

## 🛠️ Setup Instructions

### Prerequisites
- Node.js 18+ or Bun
- PostgreSQL database (Supabase recommended)
- API keys for external services (see Environment Variables)

### 1. Clone the Repository
```bash
git clone https://github.com/garethingham/topfan-ai-quiz-platform.git
cd topfan-ai-quiz-platform
```

### 2. Install Dependencies
```bash
# Using Bun (recommended)
bun install

# Or using npm
npm install
```

### 3. Environment Setup
```bash
# Copy the example environment file
cp .env.example .env

# Edit .env with your actual API keys and configuration
```

### 4. Database Setup
```bash
# Generate Prisma client
bunx prisma generate

# Run database migrations
bunx prisma db push
```

### 5. Development Server
```bash
# Start development server
bun dev

# Or with npm
npm run dev
```

Visit `http://localhost:3000` to see the application.

## 🔑 Environment Variables

### Required Variables
Create a `.env` file in the root directory with the following variables:

#### Database
```env
DATABASE_URL="postgresql://user:password@host:port/database"
DATABASE_DIRECT_URL="postgresql://user:password@host:port/database"
```

#### Authentication
```env
NEXTAUTH_SECRET="your-secure-random-string"
NEXTAUTH_URL="http://localhost:3000"
JWT_SECRET="your-jwt-secret"
```

#### Google OAuth
```env
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

#### Music APIs
```env
SPOTIFY_CLIENT_ID="your-spotify-client-id"
SPOTIFY_CLIENT_SECRET="your-spotify-client-secret"
LASTFM_API_KEY="your-lastfm-api-key"
GENIUS_ACCESS_TOKEN="your-genius-token"
MUSICBRAINZ_USER_AGENT="TopFanAI/1.0"
```

#### AI Services
```env
ANTHROPIC_API_KEY="your-anthropic-api-key"
```

#### Optional Services
```env
# Payments (for premium features)
STRIPE_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_STRIPE_PUBLIC_KEY="pk_test_..."

# Caching
REDIS_URL="redis://localhost:6379"

# Email
SENDGRID_API_KEY="your-sendgrid-key"

# File Storage
AWS_S3_BUCKET="your-bucket-name"
AWS_ACCESS_KEY_ID="your-aws-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret"
CLOUDINARY_URL="cloudinary://..."

# Security
ENCRYPTION_KEY="your-32-character-encryption-key"
```

### Getting API Keys

#### Spotify API
1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create a new app
3. Copy Client ID and Client Secret
4. Add `http://localhost:3000` to redirect URIs

#### Anthropic API
1. Sign up at [Anthropic Console](https://console.anthropic.com/)
2. Generate an API key
3. Note: Claude API usage is pay-per-use

#### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create OAuth 2.0 credentials
3. Add authorized redirect URIs

## 🚀 Deployment

### Vercel (Recommended)

1. **Connect Repository**
   ```bash
   # Install Vercel CLI
   npm i -g vercel

   # Login and deploy
   vercel
   ```

2. **Environment Variables**
   - Add all environment variables in Vercel dashboard
   - Update `NEXTAUTH_URL` to your Vercel domain

3. **Database**
   - Use Supabase for PostgreSQL
   - Update `DATABASE_URL` with production credentials

### Manual Deployment

1. **Build the Project**
   ```bash
   bun run build
   ```

2. **Start Production Server**
   ```bash
   bun start
   ```

## 📚 API Documentation

### Quiz Generation
```typescript
POST /api/quiz/generate
{
  "artistName": "string",
  "difficulty": "easy" | "medium" | "hard",
  "questionCount": number
}
```

### Artist Search
```typescript
GET /api/artists/search?query=artist_name
Response: {
  artists: Array<{
    id: string,
    name: string,
    images: Array<{url: string}>,
    genres: string[],
    popularity: number
  }>
}
```

### Leaderboard
```typescript
GET /api/leaderboard/rank?artistName=string
POST /api/leaderboard/submit
{
  "artistName": "string",
  "score": number,
  "totalQuestions": number,
  "difficulty": "string"
}
```

## 🏗️ Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── artists/       # Artist search endpoints
│   │   ├── quiz/          # Quiz generation
│   │   └── leaderboard/   # Scoring system
│   ├── artist/            # Artist-specific pages
│   ├── quiz/              # Quiz gameplay
│   ├── dashboard/         # User dashboard
│   └── competitions/      # Tournament system
├── components/            # Reusable UI components
│   └── ui/               # shadcn/ui components
└── hooks/                # Custom React hooks
```

## 🎯 Performance Optimizations

- **Intelligent Caching**: API responses cached with smart invalidation
- **Lazy Loading**: Components and images loaded on demand
- **Code Splitting**: Automatic route-based splitting
- **Database Optimization**: Efficient queries with Prisma
- **Image Optimization**: Next.js Image component with WebP support
- **Bundle Analysis**: Optimized package imports

## 🧪 Testing

```bash
# Run type checking
bun run lint

# Build test
bun run build

# Format code
bun run format
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check this README and code comments
- **Issues**: Report bugs via GitHub Issues
- **Discussions**: Use GitHub Discussions for questions

## 🔮 Roadmap

- [ ] Real-time multiplayer battles
- [ ] Voice recognition for singing challenges
- [ ] Social media integration
- [ ] Mobile app (React Native)
- [ ] Blockchain rewards system
- [ ] AI-powered music recommendations

---

**Built with ❤️ using Next.js, Anthropic AI, and the Spotify API**
