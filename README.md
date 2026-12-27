## React + Vite

## https://pixato.netlify.app/

# Pixato Documentation

Welcome to the documentation for Pixato, your go-to platform for discovering and sharing high-quality images effortlessly!

## Introduction

Pixato is a web application that leverages the power of the Pixabay API to provide users with a vast collection of stunning images for various purposes. Whether you're searching for images to use in your projects, presentations, or social media posts, Pixato has you covered.

## Getting Started

To run Pixato locally, follow these steps:

1. Clone the repository:
   `git clone https://github.com/your-username/pixato.git`

2. Navigate to the project directory:
   **cd pixato**

3. Install dependencies:
   **npm install**

4. Create a `.env` file in the project root and add your Pixabay API key:
   **VITE_API_KEY=your-api-key-here**

   You can get a free API key from the [Pixabay API docs](https://pixabay.com/api/docs/).

5. Start the development server:
   **npm run dev**

6. Open your web browser and visit `http://localhost:5173` to access Pixato.

Production builds can be created with `npm run build` and previewed locally with `npm run preview`.

## Features Overview

- **Modern, responsive UI** — photo-first masonry grid, glassy navigation, animated hero, and polished loading skeletons
- **Light & dark theme** — remembers your preference and respects the system theme on first visit
- **Smart search** — press `/` to focus the search bar, see recent searches, and browse trending topics
- **Shareable URLs** — search queries and filters live in the URL, so results can be refreshed, bookmarked, and shared
- **Filters & sorting** — filter by category, orientation and colour, and sort by popularity or recency
- **Infinite scroll** — more results load automatically as you browse (with a manual "Load more" fallback)
- **Favorites** — heart photos to save them in a local collection with a dedicated `/favorites` page
- **Photo detail page** — full preview, author info, stats, tags and related photos
- **Downloads** — verified Standard (640px), Large (1280px) and Original options
- **Sharing** — share to Facebook, WhatsApp, X or email, or copy a direct link
- **Resilient images** — automatic CDN fallback when Pixabay's delivery links are rate-limited

## API Integration

Pixato integrates with the Pixabay API to fetch images. To use the Pixabay API, you'll need to sign up for an API key [here](https://pixabay.com/api/docs/).

Once you have your API key, create a `.env` file in the root directory of your project and add your API key like this:
**VITE_API_KEY=your-api-key-here**

## Troubleshooting

If you encounter any issues while running Pixato, try the following troubleshooting steps:

- Make sure you have a stable internet connection.
- Check that your API key is correctly set as `VITE_API_KEY` in the `.env` file and restart the dev server after changing it.
- Ensure that your system meets the minimum requirements for running Pixato.
- If images don't load, wait a moment — Pixabay sometimes rate-limits its media endpoints. Pixato automatically falls back to Pixabay's CDN.

## Credits

Photos are provided by [Pixabay](https://pixabay.com/) and used under the [Pixabay Content License](https://pixabay.com/service/license-summary/).
