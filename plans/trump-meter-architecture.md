# 🔥 Trump Meter - Free Static Website Architecture Plan

## Executive Summary

Transform the Trump Meter into a **100% free, static website** deployable on GitHub Pages using:
- **Free News API** (NewsAPI.org free tier or RSS feeds)
- **Client-side "AI" scoring** (keyword-based algorithm)
- **Browser caching** to minimize API calls
- **No backend required**
- **No AI API costs**

---

## 🎯 Architecture Overview

```mermaid
graph LR
    A[User Browser] --> B[GitHub Pages]
    B --> C[index.html]
    C --> D[Free News API]
    D --> E[NewsAPI.org / RSS]
    C --> F[Local Storage Cache]
    C --> G[Spice Scoring Engine]
    G --> H[Keyword Algorithm]
```

---

## 📋 Current Issues in [`index.html`](../index.html)

### ❌ Critical Problems

1. **Lines 440-457**: Anthropic API calls WITHOUT authentication
   - Missing `x-api-key` header
   - Missing `anthropic-version` header
   - Will fail with 401 Unauthorized

2. **Lines 440-497**: Client-side AI calls expose security risks
   - API key would be visible in browser
   - Anyone can steal and abuse it
   - CORS restrictions will block requests

3. **Lines 697**: Auto-refresh every 15 minutes
   - With 2 AI calls per refresh = expensive
   - No caching = redundant calls
   - Could cost $50+/month if deployed

4. **No fallback handling**: Code has fallback data but AI calls will fail silently

---

## 🆓 Free News Data Sources

### Option A: NewsAPI.org (Recommended)
- **Free tier**: 100 requests/day
- **Endpoint**: `https://newsapi.org/v2/everything?q=trump&sortBy=publishedAt&pageSize=10`
- **API Key**: Free registration at newsapi.org/register
- **Pros**: 
  - Structured JSON response
  - Reliable uptime
  - Headlines + descriptions
  - CORS-enabled for browser requests
- **Cons**: 
  - 100 requests/day limit (sufficient with caching)
  - Requires API key (can be user-provided)
  - Developer use only (non-commercial)
- **Cost**: **$0**

### Option B: RSS Feed Aggregation
- **Sources**: Google News RSS, Reddit RSS
- **Proxy**: Use `rss2json.com` free service
- **Endpoint**: `https://api.rss2json.com/v1/api.json?rss_url=https://news.google.com/rss/search?q=trump`
- **Pros**: 
  - No API key needed
  - Unlimited requests
  - Multiple sources available
- **Cons**: 
  - Less structured data
  - Inconsistent formatting
  - May have ads/sponsored content
- **Cost**: **$0**

### Option C: Hybrid Approach (Best)
1. **Primary**: NewsAPI with user's own key (optional)
2. **Fallback**: RSS feeds via rss2json
3. **Last resort**: Hardcoded sample data (already in code)

**Implementation Strategy**:
```javascript
async function fetchNews() {
    // Try cache first
    const cached = getCachedData();
    if (cached) return cached;
    
    // Try NewsAPI (if user provided key)
    const apiKey = localStorage.getItem('newsapi_key');
    if (apiKey) {
        try {
            return await fetchFromNewsAPI(apiKey);
        } catch (e) {
            console.log('NewsAPI failed, trying RSS...');
        }
    }
    
    // Try RSS feeds
    try {
        return await fetchFromRSS();
    } catch (e) {
        console.log('RSS failed, using fallback data');
    }
    
    // Use fallback data
    return getFallbackData();
}
```

---

## 🤖 Client-Side "Spice Scoring" Algorithm

Replace AI with a **keyword-based intensity calculator**:

```javascript
function calculateSpiceScore(headline, description) {
    let score = 50; // Base score
    
    const keywords = {
        extreme: {
            words: ['war', 'military', 'arrest', 'raid', 'impeach', 'crisis', 
                   'emergency', 'threat', 'attack', 'explosive', 'scandal',
                   'invasion', 'nuclear', 'bomb', 'assassination'],
            points: 12
        },
        high: {
            words: ['lawsuit', 'investigation', 'controversial', 'protest', 
                   'tariff', 'conflict', 'deadline', 'warning', 'ban',
                   'sanctions', 'allegations', 'charges'],
            points: 8
        },
        medium: {
            words: ['debate', 'criticism', 'challenge', 'opposition', 
                   'meeting', 'statement', 'response', 'policy', 'reform'],
            points: 4
        },
        low: {
            words: ['plan', 'announce', 'consider', 'discuss', 'update',
                   'schedule', 'routine', 'normal'],
            points: -3
        }
    };
    
    const text = (headline + ' ' + (description || '')).toLowerCase();
    
    // Score based on keyword matches
    Object.entries(keywords).forEach(([category, {words, points}]) => {
        words.forEach(word => {
            if (text.includes(word)) {
                score += points;
            }
        });
    });
    
    // Caps detection (shouting = more intense)
    const capsMatches = headline.match(/[A-Z]{4,}/g);
    if (capsMatches) score += capsMatches.length * 5;
    
    // Punctuation intensity
    if (text.includes('!')) score += 3;
    if (text.includes('?!') || text.includes('!?')) score += 5;
    if (text.match(/!{2,}/)) score += 8;
    
    // Multiple dramatic words compound
    const extremeCount = keywords.extreme.words.filter(w => text.includes(w)).length;
    if (extremeCount >= 2) score += 10;
    
    // Clamp between 1-100
    return Math.min(100, Math.max(1, Math.round(score)));
}

function getCategory(intensity) {
    if (intensity >= 90) return 'extreme';
    if (intensity >= 75) return 'high';
    if (intensity >= 60) return 'medium';
    return 'low';
}
```

---

## 💾 Caching Strategy

**Minimize API calls with localStorage caching**:

```javascript
const CACHE_KEY = 'trumpMeterData';
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

function getCachedData() {
    try {
        const cached = localStorage.getItem(CACHE_KEY);
        if (!cached) return null;
        
        const { data, timestamp } = JSON.parse(cached);
        const age = Date.now() - timestamp;
        
        // Return cached data if less than 15 minutes old
        if (age < CACHE_DURATION) {
            console.log(`Using cached data (${Math.round(age/1000/60)} min old)`);
            return data;
        }
        
        console.log('Cache expired, fetching fresh data');
        return null;
    } catch (e) {
        console.error('Cache read error:', e);
        return null;
    }
}

function setCachedData(data) {
    try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({
            data,
            timestamp: Date.now()
        }));
        console.log('Data cached successfully');
    } catch (e) {
        console.error('Cache write error:', e);
    }
}

function clearCache() {
    localStorage.removeItem(CACHE_KEY);
    console.log('Cache cleared');
}
```

**Benefits**:
- Reduces API calls by ~96% (1 call per 15 min instead of every page load)
- Faster page loads (instant from cache)
- Works offline with stale data
- Respects NewsAPI rate limits

---

## 🌐 CORS-Friendly Implementation

### Problem
Direct API calls from browser hit CORS restrictions on some APIs.

### Solutions

1. **NewsAPI**: ✅ Supports CORS for client-side requests
   ```javascript
   // Works directly from browser
   fetch('https://newsapi.org/v2/everything?q=trump&apiKey=YOUR_KEY')
   ```

2. **RSS2JSON**: ✅ Free CORS proxy for RSS feeds
   ```javascript
   fetch('https://api.rss2json.com/v1/api.json?rss_url=...')
   ```

3. **User's API Key**: Allow users to bring their own NewsAPI key
   ```html
   <div class="settings-panel">
       <input type="password" id="apiKeyInput" placeholder="NewsAPI Key (optional)">
       <button onclick="saveApiKey()">Save</button>
       <a href="https://newsapi.org/register">Get Free Key</a>
   </div>
   ```

---

## 📦 GitHub Pages Deployment

### File Structure
```
trump-meter/
├── index.html          # Main app (to be updated)
├── README.md           # Setup instructions (to be created)
├── .github/
│   └── workflows/
│       └── deploy.yml  # Auto-deploy on push (optional)
├── .gitignore          # Ignore local config files
└── CNAME               # Custom domain (optional)
```

### GitHub Pages Setup Steps

1. **Enable GitHub Pages**:
   - Go to repo Settings → Pages
   - Source: Deploy from branch `main`
   - Folder: `/ (root)`
   - Save

2. **Access URL**: `https://[username].github.io/trump-meter`

3. **Optional: Custom Domain**:
   - Add `CNAME` file with domain name
   - Configure DNS with CNAME record

### GitHub Actions Workflow (Optional)
```yaml
# .github/workflows/deploy.yml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]
  workflow_dispatch:

jobs:
  deploy:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pages: write
      id-token: write
    
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      
      - name: Setup Pages
        uses: actions/configure-pages@v4
      
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: '.'
      
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

---

## 🔄 Updated `index.html` Architecture

### Key Changes Required

1. **Remove Anthropic API calls** (lines 440-497)
2. **Add NewsAPI integration** with API key input
3. **Add RSS2JSON fallback**
4. **Implement keyword-based scoring**
5. **Add localStorage caching**
6. **Add settings panel** for API key
7. **Improve error handling**
8. **Add cache status indicator**

### New Data Flow

```javascript
async function fetchLiveNews() {
    showLoading();
    
    // 1. Check cache first
    const cached = getCachedData();
    if (cached) {
        newsData = cached;
        renderDashboard();
        hideLoading();
        return;
    }
    
    try {
        // 2. Try NewsAPI (with user key if provided)
        const apiKey = localStorage.getItem('newsapi_key');
        
        if (apiKey) {
            const response = await fetch(
                `https://newsapi.org/v2/everything?` +
                `q=trump&sortBy=publishedAt&pageSize=8&apiKey=${apiKey}`
            );
            
            if (response.ok) {
                const data = await response.json();
                newsData = processNewsAPIData(data);
                setCachedData(newsData);
                renderDashboard();
                hideLoading();
                return;
            }
        }
        
        // 3. Fallback to RSS feeds
        const rssResponse = await fetch(
            'https://api.rss2json.com/v1/api.json?' +
            'rss_url=https://news.google.com/rss/search?q=trump&hl=en-US&gl=US&ceid=US:en'
        );
        
        if (rssResponse.ok) {
            const data = await rssResponse.json();
            newsData = processRSSData(data);
            setCachedData(newsData);
            renderDashboard();
            hideLoading();
            return;
        }
        
    } catch (error) {
        console.error('Error fetching news:', error);
    }
    
    // 4. Use fallback data
    newsData = getFallbackData();
    renderDashboard();
    hideLoading();
}

function processNewsAPIData(data) {
    return data.articles.slice(0, 8).map(article => {
        const intensity = calculateSpiceScore(article.title, article.description);
        return {
            headline: article.title,
            snippet: article.description || article.content?.substring(0, 150) + '...',
            intensity: intensity,
            category: getCategory(intensity),
            source: article.source.name,
            url: article.url
        };
    });
}

function processRSSData(data) {
    return data.items.slice(0, 8).map(item => {
        const intensity = calculateSpiceScore(item.title, item.description);
        return {
            headline: item.title,
            snippet: item.description?.replace(/<[^>]*>/g, '').substring(0, 150) + '...',
            intensity: intensity,
            category: getCategory(intensity),
            source: 'Google News',
            url: item.link
        };
    });
}
```

---

## 🎨 User Interface Enhancements

### Settings Panel

Add after the header:

```html
<div class="settings-container" style="display:none;" id="settingsPanel">
    <h3>⚙️ Settings</h3>
    <div class="setting-item">
        <label>NewsAPI Key (Optional - for better data):</label>
        <input type="password" id="apiKeyInput" placeholder="Enter your free API key">
        <button onclick="saveApiKey()">Save Key</button>
        <button onclick="clearApiKey()">Clear</button>
        <p><a href="https://newsapi.org/register" target="_blank">Get Free API Key</a></p>
    </div>
    <div class="setting-item">
        <label>Cache:</label>
        <button onclick="clearCache()">Clear Cache</button>
        <span id="cacheStatus">Not cached</span>
    </div>
</div>

<button class="settings-toggle" onclick="toggleSettings()">⚙️ Settings</button>
```

### Cache Status Indicator

```html
<div class="cache-indicator" id="cacheIndicator">
    📦 Using cached data (5 min old) - <a href="#" onclick="clearCache(); fetchLiveNews(); return false;">Refresh Now</a>
</div>
```

### Data Source Badge

Show users where data is coming from:

```html
<div class="data-source-badge" id="dataSource">
    <span id="sourceText">📡 Source: Cached Data</span>
</div>
```

---

## 📊 Cost & Performance Analysis

### Cost Breakdown

| Component | Cost | Notes |
|-----------|------|-------|
| **Hosting** | $0 | GitHub Pages (unlimited static hosting) |
| **News API** | $0 | NewsAPI.org free tier (100 req/day) |
| **RSS Feeds** | $0 | RSS2JSON free tier (10,000 req/day) |
| **AI Scoring** | $0 | Client-side JavaScript algorithm |
| **Domain** | $0-12/yr | Optional custom domain |
| **SSL/HTTPS** | $0 | Included with GitHub Pages |
| **CDN** | $0 | GitHub's global CDN |
| **Total** | **$0** | ✅ Completely free! |

### Performance Estimates

**With Caching (15-minute cache)**:
- Daily API calls: ~96 (instead of 1,440 without cache)
- Fits within NewsAPI free tier (100/day)
- Page load time: <1 second (instant from cache)
- Monthly data transfer: ~50MB (well within GitHub Pages limits)

**Without User API Key (RSS only)**:
- Unlimited requests via RSS2JSON
- Slightly less structured data
- Still completely free

---

## 🚀 Deployment Workflow

```mermaid
graph TD
    A[Developer: Update Code] --> B[Git Push to main]
    B --> C[GitHub Actions Optional]
    C --> D[GitHub Pages Deployment]
    D --> E[Live at github.io URL]
    E --> F[User Visits Site]
    F --> G{Cache Fresh?}
    G -->|Yes| H[Load from Cache]
    G -->|No| I{API Key Set?}
    I -->|Yes| J[Fetch from NewsAPI]
    I -->|No| K[Fetch from RSS]
    J --> L[Score with Algorithm]
    K --> L
    L --> M[Cache Results]
    M --> N[Display Dashboard]
```

---

## ✨ Enhanced Features

### Phase 1: Core Functionality (Current Plan)
- ✅ Free news fetching (NewsAPI + RSS)
- ✅ Client-side spice scoring
- ✅ Browser caching
- ✅ GitHub Pages deployment
- ✅ Settings panel for API key

### Phase 2: User Experience
- 📊 Historical data tracking (chart.js)
- 🌙 Dark mode toggle
- 🔗 Share with embedded score in URL
- 📱 PWA for offline support
- 🔔 Browser notifications for extreme spice levels

### Phase 3: Advanced Analytics
- 📈 Trending topics word cloud
- 📉 Spice level trends over time
- 🗂️ Category breakdown (legal, foreign policy, etc.)
- 🔍 Search/filter headlines
- 📊 Comparative analysis (week over week)

---

## 🛠️ Implementation Checklist

- [ ] Research and validate NewsAPI free tier limits
- [ ] Research and validate RSS2JSON reliability
- [ ] Design keyword scoring algorithm with test cases
- [ ] Update [`index.html`](../index.html) to remove Anthropic API calls
- [ ] Implement NewsAPI integration with error handling
- [ ] Implement RSS2JSON fallback integration
- [ ] Implement keyword-based scoring function
- [ ] Implement localStorage caching system
- [ ] Add settings panel for API key management
- [ ] Add cache status indicators
- [ ] Add data source badges
- [ ] Test complete workflow with all data sources
- [ ] Create comprehensive [`README.md`](../README.md) with setup instructions
- [ ] Configure GitHub Pages in repository settings
- [ ] Add `.gitignore` for local config files
- [ ] Optional: Create GitHub Actions deployment workflow
- [ ] Test live deployment on GitHub Pages
- [ ] Document limitations and disclaimers
- [ ] Add user guide for getting NewsAPI key

---

## 📝 Documentation Requirements

### README.md Contents
1. **Project Overview**: What is Trump Meter?
2. **Live Demo Link**: GitHub Pages URL
3. **Features**: What it does
4. **How It Works**: Technical explanation
5. **Setup Instructions**: 
   - Clone repo
   - Optional: Add NewsAPI key
   - Deploy to GitHub Pages
6. **Data Sources**: NewsAPI, RSS feeds
7. **Limitations**: 
   - Not real AI (keyword-based)
   - Rate limits on free tier
   - Data freshness (15 min cache)
8. **Contributing**: How to improve the algorithm
9. **License**: MIT or similar

---

## ⚠️ Limitations & Disclaimers

### Technical Limitations
- **Scoring Accuracy**: Keyword-based algorithm is not as sophisticated as true AI
- **Rate Limits**: NewsAPI free tier = 100 requests/day (sufficient with caching)
- **Data Freshness**: 15-minute cache means data might be slightly stale
- **CORS Issues**: Some RSS feeds might not work due to CORS policies

### Legal/Ethical Considerations
- **NewsAPI Terms**: Free tier is for development/personal use only
- **Commercial Use**: Would require NewsAPI paid plan ($449/month)
- **Satire Disclaimer**: Must clearly state this is entertainment/satire
- **No Political Bias**: Algorithm scores intensity, not political stance

### Disclaimer Text
```
⚠️ DISCLAIMER ⚠️
This is a satirical entertainment project. The "spice meter" scores are based 
on a keyword-based algorithm measuring headline intensity and drama, NOT political 
bias or factual accuracy. Data is sourced from public news APIs. This is not 
affiliated with any news organization or political entity.
```

---

## 🎯 Success Criteria

The project will be considered successful when:

1. ✅ **Zero Cost**: Runs completely free on GitHub Pages
2. ✅ **No AI API Costs**: Uses client-side algorithm instead of paid AI
3. ✅ **Functional**: Fetches real news and scores it accurately enough
4. ✅ **Fast**: Loads in <2 seconds with caching
5. ✅ **Reliable**: Fallback mechanisms prevent total failures
6. ✅ **User-Friendly**: Clear instructions for optional API key setup
7. ✅ **Deployable**: One-click deploy to GitHub Pages
8. ✅ **Maintainable**: Clean code with comments and documentation

---

## 📞 Next Steps

Ready to proceed with implementation? The plan is complete and achievable within the constraints:

1. **Update [`index.html`](../index.html)**: Replace AI calls with free news APIs and keyword scoring
2. **Create [`README.md`](../README.md)**: Comprehensive setup and usage guide
3. **Test locally**: Verify all features work before deploying
4. **Deploy to GitHub Pages**: Make it live and accessible
5. **Iterate**: Gather feedback and improve scoring algorithm

Would you like me to proceed with implementation in Code mode?
