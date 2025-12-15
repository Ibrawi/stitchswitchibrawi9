# StitchSwitch - Programmatic SEO Embroidery Converter

StitchSwitch is a high-performance, programmatic SEO application designed to capture long-tail search traffic for embroidery file conversions (e.g., "Convert JPG to PES", "DST to JEF").

Built with React, Tailwind CSS, and configured for Netlify.

## 🚀 Getting Started

### 1. Installation

```bash
npm install
```

### 2. Environment Setup (.env)

This application is configured to use the Google Gemini API for content features. You must set up your API key before running the app.

1.  Create a `.env` file in the root directory.
2.  Add your API Key:
    ```
    API_KEY=AIzaSy...
    ```

### 3. Development

Run the local development server:

```bash
npm run dev
```

### 4. Generating Sitemap

This project uses programmatic SEO to generate over 1,500 pages. To update the sitemap for Google:

```bash
npm run generate:sitemap
```
This creates `public/sitemap.xml`.

### 5. Build & Deploy

This project is configured as a Single Page Application (SPA).

```bash
npm run build
```

**Netlify Deployment:**
1.  Connect your repo to Netlify.
2.  Add your `API_KEY` in Netlify **Site Settings > Environment Variables**.
3.  Build command: `npm run build`
4.  Publish directory: `dist`

## 🏗 Architecture

*   **Data Driven**: Core logic resides in `data/formats.ts` and `data/machines.ts`.
*   **Virtual Routing**: Since this is a client-side app, `App.tsx` handles "routing" by swapping components based on state, allowing for instant page loads.
*   **SEO Injection**: The `SEOHead.tsx` component dynamically injects `<title>`, `<meta description>`, and `<link rel="canonical">` tags for every virtual page.
*   **Schema.org**: `StructuredData.tsx` injects JSON-LD for rich snippets (FAQ, SoftwareApplication).

## 🛠 Tech Stack

*   **Frontend**: React 18, Vite
*   **Styling**: Tailwind CSS
*   **Icons**: Lucide React
*   **AI**: Google GenAI SDK (Configured via `vite.config.ts`)
*   **Deploy**: Netlify