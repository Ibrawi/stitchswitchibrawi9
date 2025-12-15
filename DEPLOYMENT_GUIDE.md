# 🚀 StitchSwitch Master Deployment Guide

This guide covers the complete lifecycle of your Programmatic SEO application.

---

## Phase 0: Environment Configuration

### 1. Get your API Key
1.  Go to [Google AI Studio](https://aistudio.google.com/).
2.  Get your API Key.

### 2. Local Setup (.env.local)
1.  Create `.env.local` in the root.
2.  Add your key:
    ```
    API_KEY=AIzaSy...
    ```

---

## Phase 1: Content Generation (Local Machine)

**IMPORTANT:** Generating 1,700+ pages of AI content takes time. You must run this process locally before deploying.

1.  Run the generation script:
    ```bash
    npm run generate:content
    ```
    *   This script looks for `.env.local`.
    *   It checks `data/generatedContent.ts` to see what is already done.
    *   It only generates *new* missing routes.
    *   **Tip:** You can stop this script (Ctrl+C) at any time. It saves progress incrementally. Run it again to pick up where you left off.

2.  Once finished, **commit the generated file**:
    ```bash
    git add data/generatedContent.ts
    git commit -m "Update AI content database"
    ```

---

## Phase 2: Deployment

The build process on Netlify is now purely static (it uses the file you generated in Phase 1).

1.  Push your code:
    ```bash
    git push origin main
    ```

2.  Netlify will:
    *   Run `npm run generate:sitemap` (fast).
    *   Run `vite build`.
    *   Deploy the site.

---

## Phase 3: Google Search Console

1.  Submit `sitemap.xml` in GSC.
2.  Wait for indexing. The new sitemap will contain ~1,700 URLs.

---

## 🔧 Maintenance

*   **New Formats:** If you add a format to `generate-content.js` and `data/formats.ts`, run `npm run generate:content` locally again to generate the new combinations, then commit.
