# 🔥 Trump Meter - How Spicy Is It Today?

A **free, static website** that tracks and analyzes Trump-related news intensity using RSS feeds and optional AI enhancement. Perfect for GitHub Pages deployment with zero backend costs!

![Trump Meter Demo](https://img.shields.io/badge/Status-Live-brightgreen) ![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub%20Pages-blue) ![No Backend](https://img.shields.io/badge/Backend-None-orange) ![100% Free](https://img.shields.io/badge/Cost-%240-success)

## 🌟 Features

- ✅ **100% Free** - No API costs, works immediately without any setup
- ✅ **No Backend Required** - Pure static HTML/CSS/JavaScript
- ✅ **RSS News Integration** - Fetches latest Trump news from Google News
- ✅ **Smart Caching** - 15-minute localStorage cache reduces API calls
- ✅ **Keyword Algorithm** - Built-in intensity scoring without AI
- ✅ **Optional AI Enhancement** - Use free Google Gemini API for better accuracy
- ✅ **GitHub Pages Ready** - Deploy in seconds
- ✅ **Responsive Design** - Works on mobile, tablet, and desktop
- ✅ **Social Sharing** - Share on Twitter, Facebook, Reddit

## 🚀 Quick Start

### Option 1: Use Without Any Setup (Recommended)

1. Clone this repository
2. Open [`index.html`](index.html) in your browser
3. That's it! The app works immediately using:
   - RSS feeds from Google News (free, no API key needed)
   - Keyword-based intensity algorithm
   - 15-minute caching to minimize requests

### Option 2: Deploy to GitHub Pages

1. Fork or clone this repository
2. Go to repository Settings → Pages
3. Set Source to "Deploy from branch: main"
4. Your site will be live at `https://[username].github.io/trump-meter`

### Option 3: Enable AI Enhancement (Optional)

For better accuracy, you can optionally add Google Gemini AI:

1. Get a free API key:
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Sign in with your Google account
   - Click "Create API Key"
   - Copy the key

2. In the Trump Meter app:
   - Click "⚙️ Settings"
   - Paste your API key
   - Click "💾 Save Key"
   - Refresh the page

The app will now use AI analysis for more accurate intensity scoring!

## 📊 How It Works

### Architecture Overview

```
User Visits → Check Cache (15 min) → Fetch RSS News → Score with AI or Keywords → Display Results
```

### Data Sources

1. **News Source**: Google News RSS feed via RSS2JSON (free, no API key)
2. **Scoring Options**:
   - **Keyword Algorithm** (default): Analyzes headlines using predefined keywords
   - **AI Analysis** (optional): Uses Google Gemini for smarter scoring

### Caching Strategy

- Results are cached in browser localStorage for 15 minutes
- Reduces API calls by ~96%
- Works offline with stale data
- Cache indicator shows data age

## 🔥 Scoring Algorithm

### Keyword-Based Scoring (Default)

The app analyzes headlines using these keyword categories:

**Extreme (90-100)**: war, military, arrest, raid, impeach, crisis, nuclear, scandal
**High (75-89)**: lawsuit, investigation, protest, tariff, sanctions, trial
**Medium (60-74)**: debate, criticism, policy, campaign, election
**Low (40-59)**: plan, announce, discuss, routine

Additional factors:
- ALL CAPS words = higher intensity
- Exclamation marks = bonus points
- Multiple extreme keywords = compound score

### AI-Enhanced Scoring (Optional)

When you provide a Gemini API key, the app uses AI to:
- Understand context and nuance
- Evaluate actual controversy level
- Generate better summaries
- More accurate intensity scoring

## ⚙️ Settings & Customization

### Settings Panel

Access via the "⚙️ Settings" button:

- **Google Gemini API Key**: Optional AI enhancement
- **Cache Management**: Clear cache and force refresh

### Cache Management

- **Auto-refresh**: Every 15 minutes
- **Manual refresh**: Click "🔄 Refresh Live Data"
- **Clear cache**: Settings → Clear Cache & Refresh

## 📦 Project Structure

```
trump-meter/
├── index.html          # Complete app (HTML + CSS + JS)
├── README.md           # This file
└── plans/              # Architecture documentation
    ├── trump-meter-architecture.md
    └── free-ai-options.md
```

## 🌐 Browser Compatibility

- ✅ Chrome/Edge (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Mobile browsers

**Requirements**:
- JavaScript enabled
- LocalStorage support (for caching)

## 🔒 Privacy & Security

- ✅ **No data collection** - Everything runs in your browser
- ✅ **No tracking** - No analytics or cookies
- ✅ **API keys stored locally** - Never sent to any server except Google AI
- ✅ **Open source** - Inspect the code yourself

## 💰 Cost Breakdown

| Component | Cost | Notes |
|-----------|------|-------|
| **Hosting** | $0 | GitHub Pages (free static hosting) |
| **News Data** | $0 | RSS2JSON (free tier: 10,000 req/day) |
| **Keyword Scoring** | $0 | Client-side JavaScript |
| **AI (Optional)** | $0 | Google Gemini (free: 1,500 req/day) |
| **Total** | **$0/month** | 100% free! |

With 15-minute caching:
- ~96 requests/day typical usage
- Well within all free tier limits
- No credit card required

## 🎯 Use Cases

- 📰 **News Enthusiasts**: Track political news intensity
- 📊 **Data Visualization**: See trends in news coverage
- 🎓 **Educational**: Understand media framing
- 🔍 **Research**: Analyze headline patterns
- 😄 **Entertainment**: Fun way to browse news

## 🛠️ Development

### Local Development

1. Clone the repository
2. Open [`index.html`](index.html) in your browser
3. Make changes and refresh

No build process needed - it's just HTML/CSS/JavaScript!

### Customization Ideas

- **Change News Source**: Modify RSS URL in [`fetchFromRSS()`](index.html:847)
- **Adjust Scoring**: Edit keyword lists in [`calculateSpiceScore()`](index.html:690)
- **Modify Cache Duration**: Change `CACHE_DURATION` constant (line 623)
- **Style Changes**: Edit CSS in `<style>` section

## 📈 API Rate Limits

### RSS2JSON (No API Key Required)
- **Free Tier**: 10,000 requests/day
- **With Caching**: ~96 requests/day
- **Headroom**: 99%+ under limit

### Google Gemini (Optional, Free)
- **Rate Limit**: 60 requests/minute, 1,500/day
- **With Caching**: ~96 requests/day
- **Headroom**: 94% under limit

## 🐛 Troubleshooting

### News Not Loading?

1. Check browser console for errors
2. Verify internet connection
3. Try clearing cache (Settings → Clear Cache)
4. Try a different browser

### AI Not Working?

1. Verify API key is correct
2. Check [Google AI Studio](https://makersuite.google.com/app/apikey) for quota
3. Clear and re-enter API key
4. App will fallback to keyword algorithm automatically

### Cache Issues?

1. Clear browser cache manually
2. Use incognito/private mode
3. Click "Clear Cache & Refresh" in settings

## 🤝 Contributing

Contributions welcome! Ideas:

- [ ] Add more news sources
- [ ] Improve scoring algorithm
- [ ] Add historical data tracking
- [ ] Create data visualizations
- [ ] Multi-language support

## 📝 License

MIT License - Free to use, modify, and distribute!

## 🙏 Credits

- **News Data**: Google News RSS
- **RSS Proxy**: RSS2JSON.com
- **AI (Optional)**: Google Gemini
- **Hosting**: GitHub Pages

## 🔗 Links

- **Live Demo**: `https://[your-username].github.io/trump-meter`
- **Google AI Studio**: https://makersuite.google.com/app/apikey
- **RSS2JSON**: https://rss2json.com

## 📧 Support

Found a bug? Have a suggestion?

1. Check existing issues
2. Open a new issue with details
3. Or fork and submit a pull request!

---

**Made with 🌶️ and JavaScript | Powered by RSS + optional AI | 100% Free & Open Source**

*Disclaimer: This is a satirical project for entertainment and educational purposes. Intensity scores are algorithmic/AI-generated and don't reflect political bias or factual accuracy.*
