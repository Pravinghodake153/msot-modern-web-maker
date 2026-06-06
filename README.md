# AI Website Transformation Studio 🚀✨

An advanced, full-stack Next.js application that leverages AI to instantly audit, redesign, and deploy modern, high-converting websites from a single URL. Built for the MSOT Hackathon.

## ✨ Key Features

- **Automated Web Scraping**: Instantly extracts content, images, and structure from any public URL using Cheerio.
- **AI-Powered Auditing & Generation**: Uses advanced LLMs (Gemini 2.0 Flash / Claude 3.5 / GPT-4o-mini) to audit UI/UX, SEO, Mobile Responsiveness, and Conversion Potential.
- **Multi-Page Architecture Generation**: Automatically chunks the scraped data and intelligently generates the necessary core pages (Home, About, Services, Features, FAQ, Contact).
- **Advanced Customization Studio**:
  - Upload up to **5 Custom Images** via Cloudinary with specific placement instructions.
  - Define Website Goals, Target Audiences, Brand Personalities, and CTA Styles.
- **Premium Theming Engine**: Select from 10 high-end, responsive aesthetics (Glass Dark, Luxury Gold, Cyberpunk, Minimal White, etc.).
- **One-Click Vercel Deployment**: Integrates directly with the Vercel v13 API to deploy the newly generated HTML website to a live, public URL in seconds.
- **Persistent History**: Saves all generation scores, generated HTML, and deployed Vercel URLs to a PostgreSQL database using Prisma.
- **Smart LLM Routing**: Features built-in failover and rotation across multiple API keys, allowing for seamless toggling between Gemini and OpenRouter models.

---

## 🛠 Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router, React 19)
- **Styling & UI**: Tailwind CSS v4, Framer Motion, Lucide Icons
- **Database**: PostgreSQL (via Docker), managed by [Prisma ORM](https://www.prisma.io/)
- **Media Hosting**: [Cloudinary](https://cloudinary.com/) API
- **AI Providers**: [Google Gemini API](https://ai.google.dev/) & [OpenRouter API](https://openrouter.ai/)
- **Deployment & Hosting**: [Vercel API](https://vercel.com/docs/rest-api)

---

## ⚙️ Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v20+ recommended)
- [Docker](https://www.docker.com/) (for running the local PostgreSQL database)
- Accounts and API keys for: Cloudinary, Vercel, and Gemini/OpenRouter.

---

## 🚀 Local Setup & Installation

**1. Clone the repository and install dependencies:**
```bash
npm install
```

**2. Start the local PostgreSQL Database:**
Use the provided `docker-compose.yml` (if available) or run a standard Postgres container mapping to port `5433`:
```bash
docker run --name ai-builder-db -e POSTGRES_PASSWORD=admin123 -e POSTGRES_USER=admin -e POSTGRES_DB=ai_web_builder -p 5433:5432 -d postgres
```

**3. Configure Environment Variables:**
Create a `.env.local` file in the root directory and add the following keys. (You can also configure the API keys via the **Studio Settings** page in the UI).

```env
# Database
DATABASE_URL=postgresql://admin:admin123@localhost:5433/ai_web_builder

# AI Providers (can be configured in Settings UI)
VERCEL_API_TOKEN=your_vercel_token
GEMINI_API_KEYS=your_gemini_key_1,your_gemini_key_2
OPENROUTER_API_KEY=your_openrouter_key

# Cloudinary (Required for Image Uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**4. Setup the Database Schema:**
```bash
npx prisma generate
npx prisma db push
```

**5. Start the Development Server:**
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📂 Project Structure

- `src/app/api/analyze/`: The core intelligence route. Handles scraping, prompt engineering, multi-stage LLM generation, and database persistence.
- `src/app/api/deploy/`: Connects to Vercel's REST API to deploy the raw HTML output.
- `src/app/api/upload/`: Handles base64 image uploads to Cloudinary.
- `src/lib/llm-client.ts`: Custom LLM routing logic with built-in retry mechanisms and key rotation.
- `src/lib/html-generator.ts`: Converts the structured JSON output from the AI into fully functional, styled HTML files.
- `src/components/AdvancedSettings.tsx`: The UI for multi-image uploads and strategic configurations.

---

## 💡 Usage Guide

1. **Configure Keys**: Navigate to the `/settings` page and input your Vercel Token and preferred AI model.
2. **Start a Transformation**: On the homepage, enter any valid URL (e.g., `https://example.com`).
3. **Customize**: Open the **Advanced Website Building** accordion. Upload custom images (up to 5) and instruct the AI on where to place them (e.g., "Use as Hero Background").
4. **Generate**: Click "Generate Premium Redesign". Wait as the AI scrapes, audits, and architects your new site.
5. **Deploy**: Once complete, view the Before/After slider. Click **"Deploy to Vercel"** to instantly push the site live.
6. **Review History**: Navigate to `/history` to see all past audits, their scores, and live Vercel links.

---

## 🛡 License

This project was created for the MSOT Hackathon. All rights reserved.
