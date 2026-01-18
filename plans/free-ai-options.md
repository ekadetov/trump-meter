# Free AI Summarization Options for Trump Meter

## 🎯 Goal
Use **free AI** for news summarization and spice scoring while keeping the app deployable on GitHub Pages (static site).

---

## 🆓 Free AI Options

### Option 1: Hugging Face Inference API ⭐ RECOMMENDED
**Provider**: Hugging Face
**Cost**: FREE (with rate limits)
**CORS**: ✅ Supports browser requests

**Details**:
- **Free Tier**: 30,000 requests/month
- **Models Available**: Summarization, sentiment analysis, text classification
- **API Key**: Free with account signup
- **Client-Side**: Works from browser JavaScript
- **Rate Limit**: ~1,000 requests/day
- **No Credit Card**: Required for signup, but API is free

**Example Models**:
```javascript
// Summarization
const model = "facebook/bart-large-cnn";
// Sentiment Analysis
const model = "distilbert-base-uncased-finetuned-sst-2-english";
// Zero-shot Classification (for intensity scoring)
const model = "facebook/bart-large-mnli";
```

**Implementation**:
```javascript
async function summarizeWithHuggingFace(text) {
    const API_KEY = localStorage.getItem('hf_api_key');
    
    const response = await fetch(
        "https://api-inference.huggingface.co/models/facebook/bart-large-cnn",
        {
            headers: {
                "Authorization": `Bearer ${API_KEY}`,
                "Content-Type": "application/json"
            },
            method: "POST",
            body: JSON.stringify({ inputs: text, parameters: { max_length: 130 } })
        }
    );
    
    const result = await response.json();
    return result[0].summary_text;
}

async function scoreIntensity(headline, description) {
    const API_KEY = localStorage.getItem('hf_api_key');
    const text = headline + " " + description;
    
    // Use zero-shot classification to score intensity
    const response = await fetch(
        "https://api-inference.huggingface.co/models/facebook/bart-large-mnli",
        {
            headers: {
                "Authorization": `Bearer ${API_KEY}`,
                "Content-Type": "application/json"
            },
            method: "POST",
            body: JSON.stringify({
                inputs: text,
                parameters: {
                    candidate_labels: [
                        "extremely dramatic and controversial",
                        "highly intense and shocking",
                        "moderately controversial",
                        "calm and routine"
                    ]
                }
            })
        }
    );
    
    const result = await response.json();
    // Convert scores to 1-100 scale
    const scores = result.scores;
    const intensity = Math.round(
        scores[0] * 100 + scores[1] * 75 + scores[2] * 50 + scores[3] * 25
    );
    return Math.min(100, Math.max(1, intensity));
}
```

**Pros**:
- ✅ Completely free
- ✅ Works from browser (CORS-enabled)
- ✅ Multiple AI models available
- ✅ Good quality summarization
- ✅ No credit card required

**Cons**:
- ❌ Rate limited (but generous at 30K/month)
- ❌ Users need to get their own API key
- ❌ Cold start delays (first request ~20 seconds)
- ❌ Models can be slow (~2-5 seconds per request)

---

### Option 2: Anthropic Claude via Prompt Caching (Free Tier)
**Provider**: Anthropic
**Cost**: FREE credits for new accounts
**CORS**: ❌ Does not support browser requests

**Details**:
- **Free Tier**: $5 credit for new accounts
- **Browser Support**: NO - requires backend proxy
- **Not Suitable**: Cannot use from static GitHub Pages site

**Verdict**: ❌ Not viable for static site deployment

---

### Option 3: OpenAI GPT-3.5 (Free Trial)
**Provider**: OpenAI
**Cost**: $5 free credit for new accounts
**CORS**: ❌ Does not support browser requests

**Details**:
- **Free Trial**: $5 credit (expires after 3 months)
- **Browser Support**: NO - requires backend proxy
- **Not Suitable**: Cannot use from static GitHub Pages site

**Verdict**: ❌ Not viable for static site deployment

---

### Option 4: Google Gemini (Free Tier) ⭐ BEST OPTION
**Provider**: Google AI
**Cost**: FREE (generous limits)
**CORS**: ✅ Supports browser requests with API key

**Details**:
- **Free Tier**: 60 requests/minute, 1,500 requests/day
- **Models Available**: gemini-1.5-flash (fast, free)
- **API Key**: Free with Google Cloud account
- **Client-Side**: Works from browser JavaScript
- **No Credit Card**: Required, but free tier is generous
- **Quality**: Excellent for summarization and analysis

**Implementation**:
```javascript
async function analyzeWithGemini(headlines) {
    const API_KEY = localStorage.getItem('gemini_api_key');
    
    const prompt = `Analyze these Trump-related headlines and score each from 1-100 based on intensity/drama (not political bias):

${headlines.map((h, i) => `${i+1}. ${h.title}`).join('\n')}

Return JSON array with format:
[{"headline": "short version", "snippet": "2 sentence summary", "intensity": number, "category": "extreme/high/medium/low"}]`;

    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 2000
                }
            })
        }
    );
    
    const result = await response.json();
    const text = result.candidates[0].content.parts[0].text;
    
    // Extract JSON from response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    return JSON.parse(jsonMatch[0]);
}
```

**Pros**:
- ✅ Completely free (no credit card required for basic use)
- ✅ Works from browser (CORS-enabled with API key in URL)
- ✅ Very fast (gemini-flash is optimized for speed)
- ✅ Excellent quality
- ✅ Generous rate limits (60/min, 1500/day)
- ✅ Can analyze multiple headlines in one request

**Cons**:
- ❌ Users need to get their own API key
- ❌ Google account required

---

### Option 5: Cohere (Free Tier)
**Provider**: Cohere
**Cost**: FREE trial
**CORS**: ✅ Supports browser requests

**Details**:
- **Free Trial**: 100 API calls/month
- **Too Limited**: Not enough for practical use

**Verdict**: ❌ Rate limits too low

---

### Option 6: Together AI (Free Tier)
**Provider**: Together AI
**Cost**: $25 free credit for new accounts
**CORS**: ✅ Supports browser requests

**Details**:
- **Free Credit**: $25 (should last months with caching)
- **Models**: Multiple open-source LLMs
- **Good Option**: But requires credit card

**Verdict**: ⚠️ Good, but requires credit card

---

## 🏆 RECOMMENDED APPROACH: Google Gemini

### Why Gemini is Best
1. **Truly Free**: No credit card required
2. **Browser Compatible**: Works from static GitHub Pages
3. **Fast**: gemini-1.5-flash is optimized for speed
4. **Quality**: Excellent summarization and scoring
5. **Generous Limits**: 1,500 requests/day is plenty with caching

### Implementation Strategy

**Three-Tier Approach**:
```javascript
async function fetchLiveNews() {
    // 1. Check cache (15-min TTL)
    const cached = getCachedData();
    if (cached) return renderDashboard(cached);
    
    // 2. Fetch news from NewsAPI or RSS
    const headlines = await fetchNewsHeadlines();
    
    // 3. Score with AI (if user has API key)
    const geminiKey = localStorage.getItem('gemini_api_key');
    
    if (geminiKey) {
        // Use Gemini AI for scoring
        newsData = await analyzeWithGemini(headlines);
    } else {
        // Fallback to keyword algorithm
        newsData = headlines.map(h => ({
            ...h,
            intensity: calculateSpiceScore(h.title, h.description),
            category: getCategory(intensity)
        }));
    }
    
    // 4. Cache and render
    setCachedData(newsData);
    renderDashboard(newsData);
}
```

### User Experience
```
┌─────────────────────────────────────────┐
│  🔥 TRUMP METER                         │
│  ⚙️ Settings                           │
└─────────────────────────────────────────┘

Settings Panel:
┌─────────────────────────────────────────┐
│  🤖 AI Scoring (Optional)               │
│                                         │
│  [ ] Use AI for better accuracy         │
│  [Input: Google Gemini API Key_____]   │
│  [Get Free Key] [Save]                  │
│                                         │
│  Without AI: Uses keyword algorithm     │
│  With AI: Uses Google Gemini (free)     │
└─────────────────────────────────────────┘
```

---

## 📊 Comparison Table

| Provider | Free? | Browser? | Quality | Speed | Rate Limit | Recommended |
|----------|-------|----------|---------|-------|------------|-------------|
| **Google Gemini** | ✅ | ✅ | Excellent | Fast | 1,500/day | ⭐ **YES** |
| **Hugging Face** | ✅ | ✅ | Good | Slow | 1,000/day | ⚠️ Backup |
| Anthropic Claude | ❌ | ❌ | Excellent | Fast | N/A | ❌ No |
| OpenAI GPT | ❌ | ❌ | Excellent | Fast | N/A | ❌ No |
| Cohere | ⚠️ | ✅ | Good | Fast | 100/month | ❌ Too low |
| Together AI | ⚠️ | ✅ | Good | Fast | Credits | ⚠️ Requires CC |

---

## 🛠️ Implementation Plan

### Step 1: Update Architecture Document
Add Google Gemini as primary AI option with keyword fallback.

### Step 2: Implement Gemini Integration
```javascript
// gemini-api.js
class GeminiAPI {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta';
        this.model = 'gemini-1.5-flash';
    }
    
    async analyzeHeadlines(headlines) {
        // Implementation from above
    }
    
    async testConnection() {
        // Verify API key works
    }
}
```

### Step 3: Add Settings UI
- Toggle for AI scoring
- Input for Gemini API key
- "Get Free Key" link to Google AI Studio
- Status indicator (AI enabled/disabled)

### Step 4: Implement Caching
- Cache AI results for 15 minutes
- Reduce API calls by 96%
- Stay well within 1,500/day limit

### Step 5: Error Handling
```javascript
try {
    if (hasGeminiKey && aiEnabled) {
        return await analyzeWithGemini(headlines);
    }
} catch (error) {
    console.warn('AI scoring failed, using keyword algorithm:', error);
    showNotification('AI temporarily unavailable, using backup scoring');
}
// Always fallback to keyword algorithm
return scoreWithKeywords(headlines);
```

---

## 📋 Updated Todo List

- [x] Research free AI options
- [x] Identify Google Gemini as best option
- [ ] Update architecture plan with Gemini integration
- [ ] Implement Gemini API wrapper
- [ ] Add settings UI for API key
- [ ] Add AI toggle in UI
- [ ] Implement graceful fallback to keyword algorithm
- [ ] Add "Get Free API Key" guide to README
- [ ] Test complete workflow with and without AI
- [ ] Document rate limits and best practices

---

## 🎯 Final Architecture

```
User Visits Site
    ↓
Check Cache (15 min TTL)
    ↓
Fetch Headlines (NewsAPI/RSS)
    ↓
    ┌─────────────┐
    │ Has Gemini  │
    │  API Key?   │
    └─────────────┘
         ↓        ↓
       YES       NO
         ↓        ↓
    Google    Keyword
    Gemini    Algorithm
    (Free AI) (Backup)
         ↓        ↓
         └────┬───┘
              ↓
         Cache Results
              ↓
         Display Dashboard
```

**Result**: Best of both worlds!
- **With AI**: Superior quality using free Google Gemini
- **Without AI**: Still works with keyword algorithm
- **Zero Cost**: Both options are completely free
- **Static Hosting**: Deploys to GitHub Pages

---

## 🔗 Getting Started with Google Gemini

### For Users:
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with Google account
3. Click "Create API Key"
4. Copy the key
5. Paste into Trump Meter settings
6. Enable AI scoring

### Rate Limits:
- **60 requests per minute**
- **1,500 requests per day**
- With 15-min caching: ~96 requests/day typical usage
- **Well within free limits!**

---

## ✅ Verdict

**YES! We can use free AI for summarization and scoring!**

**Best solution**: Google Gemini
- Completely free
- Works from browser
- Excellent quality
- Generous limits
- No credit card required

This gives users the option to enable AI scoring while maintaining the keyword fallback for those who don't want to sign up for an API key.
