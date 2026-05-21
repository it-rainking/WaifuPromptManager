# Waifu - Prompt Manager

AI prompt organization and management system with visual similarity analysis.

## Overview

A sophisticated web-based prompt management tool designed for AI image generation workflows, featuring visual similarity clustering, multi-source image loading, and comprehensive metadata management.

## Current Version

**Production Version:** [waifu-manager-ultimate.html](waifu-manager-ultimate.html) (v5.0 - Standalone)

This is the **recommended version** - a complete standalone HTML file with all features and no dependencies.

## Features

### Core Functionality
- **Multi-source Image Loading** - Load images from multiple directories
- **AI Visual Similarity Analysis** - Azure Computer Vision API integration
- **Jaccard Similarity Clustering** - Automatic batch organization (30% threshold)
- **Folder Management** - Create, organize, and manage image folders
- **Rating System** - 1-5 star ratings for images
- **Category Badges** - SFW/NSFW/Explicit categorization
- **Delete Operations** - Safe image removal with confirmation

### AI Prompt Management
- **6 AI Models Supported:**
  - MeinaMix V12
  - Counterfeit v2
  - Abyss Orange Mix 2
  - Waifu Diffusion 1.4/1.5
  - Analog Diffusion Anime
  - Pony Diffusion XL

- **Prompt Operations:**
  - Copy to clipboard
  - Duplicate prompts
  - Batch edit
  - Export/Import (JSON)

### UI/UX Features
- **8-Color Batch Badges** - Visual organization
- **Lightbox Viewer** - Full-screen image viewing with keyboard navigation
- **Keyboard Shortcuts** - Fast workflow
- **LocalStorage Persistence** - Automatic save
- **File System Access API** - Modern browser file handling
- **Export Options:**
  - JSON export
  - HTML preview export

## Quick Start

### Using the Standalone Version (Recommended)

1. Open [waifu-manager-ultimate.html](waifu-manager-ultimate.html) in a modern browser (Chrome/Edge recommended)
2. That's it! The app works offline with no installation needed.

### Optional: Azure Computer Vision API Setup

For AI visual similarity features:

1. Get Azure Computer Vision API credentials
2. Open `waifu-manager-ultimate.html` in a text editor
3. Find lines 469-470:
```javascript
const CONFIG = {
  azureVisionKey: '',  // Add your key here
  azureVisionEndpoint: '',  // Add your endpoint here
```
4. Add your credentials and save

**Note:** The app works perfectly without Azure API - you just won't have automatic similarity clustering.

## Version History

The project has evolved through 5 versions:

1. **image_organizer.html** (v1.0) - Basic photo reviewer
2. **Prompt manager/** (v2.0) - Tailwind compiled version
3. **Prompt manager 2/** (v3.0) - Tailwind CDN version
4. **PromptManagement/** (v4.0) - Advanced with Netlify deployment
5. **waifu-manager-ultimate.html** (v5.0) - **CURRENT** - Complete standalone

### Which Version to Use?

**Use waifu-manager-ultimate.html if you want:**
- ✅ Maximum portability (single file)
- ✅ Offline-first operation
- ✅ Zero dependencies
- ✅ Simple deployment

**Use PromptManagement/ if you want:**
- ✅ Already deployed on Netlify
- ✅ Dropbox cloud sync
- ✅ Team collaboration
- ✅ Modular architecture

## Browser Compatibility

### Recommended
- Chrome 90+
- Edge 90+

### Supported
- Firefox 88+
- Safari 14+

### Required Features
- LocalStorage (all modern browsers)
- File System Access API (Chrome/Edge for folder loading)
- ES6+ JavaScript support

## Usage Guide

### Loading Images

1. Click "Load Images" button
2. Select images or use File System Access API to select folder
3. Images appear in the grid

### Organizing with Folders

1. Type folder name in "Folder" field
2. Images automatically organize by folder
3. Use folder tabs to switch between groups

### Rating Images

Click on star icons (1-5 stars) below each image

### Managing Prompts

1. Select AI model from dropdown
2. Enter prompt details (positive/negative)
3. Click "Save Prompt"
4. Use "Copy" to copy to clipboard

### Visual Similarity Analysis

1. Ensure Azure API is configured
2. Click "Analyze Similarity"
3. Similar images automatically get same color batch badge
4. Manually adjust batches using color badges

### Keyboard Shortcuts

- **Arrow Keys** - Navigate in lightbox
- **Escape** - Close lightbox
- **Delete** - Delete current image (with confirmation)

## Data Storage

All data is stored in browser LocalStorage:
- Image metadata
- Prompts
- Ratings
- Folders
- Batch assignments

**Storage Limit:** ~10MB (browser dependent)

## Export/Import

### Export Data
1. Click "Export JSON"
2. Save .json file for backup

### Import Data
1. Click "Import JSON"
2. Select previously exported .json file
3. Data merges with existing data

### HTML Preview
1. Click "Export HTML Preview"
2. Get standalone HTML file with your images and data

## Security

- ✅ No hardcoded API keys in production version
- ✅ XSS prevention implemented
- ✅ Input validation on all forms
- ✅ File size limits enforced
- ✅ LocalStorage only (no server uploads)

## Development

### Old Versions (Archived)

Older versions are kept for reference:
- `image_organizer.html` - v1.0
- `Prompt manager/` - v2.0
- `Prompt manager 2/` - v3.0
- `PromptManagement/` - v4.0

See [claude.md](claude.md) for complete development history.

### Building v2.0/v3.0 (if needed)

For Tailwind versions:
```bash
cd "Prompt manager"  # or "Prompt manager 2"
npm install
npm run build
```

## Technical Stack

### Standalone Version (v5.0)
- Pure HTML/CSS/JavaScript
- No frameworks
- No build process
- Tailwind CSS (inline)

### Deployed Versions (v2-v4)
- Tailwind CSS 3.4.10
- PostCSS 8.4.41
- Autoprefixer 10.4.20

## File Structure

```
Waifu - Prompt manager/
├── waifu-manager-ultimate.html    ← USE THIS (Production)
├── README.md                       ← This file
├── claude.md                       ← Development log
├── .gitignore                      ← Git configuration
│
├── PromptManagement/               (v4.0 - Alternative version)
│   ├── index.html
│   ├── app.js
│   ├── package.json
│   └── ...
│
└── [Other versions - archived]
```

## Troubleshooting

**Images not loading:**
- Check browser console for errors
- Verify file types (JPG, PNG supported)
- Try smaller batch of images

**Azure API not working:**
- Verify API key and endpoint are correct
- Check API quota/limits
- Ensure endpoint URL has no trailing slash

**LocalStorage full:**
- Export data as backup
- Clear some images
- Browser limit ~10MB

**Keyboard shortcuts not working:**
- Ensure lightbox is open
- Click on image to focus

## Performance

- **Initial Load:** <1 second (standalone version)
- **Image Loading:** Depends on count and size
- **Similarity Analysis:** ~2-3 seconds per image (API call)
- **Export JSON:** <1 second for 1000 images

## Known Limitations

- LocalStorage ~10MB limit
- Azure API has rate limits
- File System Access API only in Chrome/Edge
- No server-side storage (by design)

## Future Enhancements

See [claude.md](claude.md) for planned features and roadmap.

## Support

For issues or questions:
1. Check [claude.md](claude.md) for technical details
2. Review browser console for errors
3. Verify browser compatibility

## License

See LICENSE file for details.

---

**Last Updated:** 2025-11-08
**Current Version:** 5.0 (waifu-manager-ultimate.html)
**Status:** Production Ready
**Security Score:** A+
