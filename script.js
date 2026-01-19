let newsData = [];
const CACHE_KEY = 'trumpMeterData';
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

// AI Provider and Model Configurations
const AI_PROVIDERS = {
    openrouter: {
        name: 'OpenRouter',
        apiUrl: 'https://openrouter.ai/api/v1/chat/completions',
        validateUrl: 'https://openrouter.ai/api/v1/models',
        keyUrl: 'https://openrouter.ai/keys',
        models: [
            { id: 'google/gemini-2.0-flash-exp:free', name: 'Gemini 2.0 Flash (Free)', free: true },
            { id: 'meta-llama/llama-3.2-3b-instruct:free', name: 'Llama 3.2 3B (Free)', free: true },
            { id: 'mistralai/mistral-7b-instruct:free', name: 'Mistral 7B (Free)', free: true },
            { id: 'google/gemini-pro-1.5', name: 'Gemini Pro 1.5 (Paid)', free: false },
            { id: 'openai/gpt-4', name: 'GPT-4 via OpenRouter (Paid)', free: false }
        ]
    },
    openai: {
        name: 'OpenAI',
        apiUrl: 'https://api.openai.com/v1/chat/completions',
        validateUrl: 'https://api.openai.com/v1/models',
        keyUrl: 'https://platform.openai.com/api-keys',
        models: [
            { id: 'gpt-4-turbo-preview', name: 'GPT-4 Turbo', free: false },
            { id: 'gpt-4', name: 'GPT-4', free: false },
            { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', free: false }
        ]
    },
    gemini: {
        name: 'Google Gemini',
        apiUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
        validateUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
        keyUrl: 'https://makersuite.google.com/app/apikey',
        models: [
            { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash (Free)', free: true },
            { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash (Free)', free: true },
            { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro (Free)', free: true }
        ],
        usesKeyInUrl: true
    },
    anthropic: {
        name: 'Anthropic Claude',
        apiUrl: 'https://api.anthropic.com/v1/messages',
        validateUrl: 'https://api.anthropic.com/v1/messages',
        keyUrl: 'https://console.anthropic.com/account/keys',
        models: [
            { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', free: false },
            { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus', free: false },
            { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku', free: false }
        ]
    }
};

// Initialize UI on page load
function initializeProviderUI() {
    const provider = localStorage.getItem('ai_provider') || 'openrouter';
    const model = localStorage.getItem('ai_model') || AI_PROVIDERS[provider].models[0].id;
    
    document.getElementById('providerSelect').value = provider;
    updateProviderUI();
    document.getElementById('modelSelect').value = model;
}

// Update UI when provider changes
function updateProviderUI() {
    const provider = document.getElementById('providerSelect').value;
    const config = AI_PROVIDERS[provider];
    const modelSelect = document.getElementById('modelSelect');
    const providerInfo = document.getElementById('providerInfo');
    
    // Clear and populate model dropdown
    modelSelect.innerHTML = '';
    config.models.forEach(model => {
        const option = document.createElement('option');
        option.value = model.id;
        option.textContent = model.name + (model.free ? ' ✅' : ' 💳');
        modelSelect.appendChild(option);
    });
    
    // Set saved model if available
    const savedModel = localStorage.getItem('ai_model');
    if (savedModel && config.models.some(m => m.id === savedModel)) {
        modelSelect.value = savedModel;
    }
    
    // Update info link
    providerInfo.innerHTML = `<a href="${config.keyUrl}" target="_blank">Get ${config.name} API Key →</a>`;
}

// Save API configuration
async function saveApiKey() {
    const provider = document.getElementById('providerSelect').value;
    const model = document.getElementById('modelSelect').value;
    const apiKeyInput = document.getElementById('apiKeyInput').value.trim();
    const statusEl = document.getElementById('apiStatus');
    
    const savedProvider = localStorage.getItem('ai_provider');
    const savedApiKey = localStorage.getItem('ai_api_key');
    
    // If no new API key entered, check if we have one saved and provider hasn't changed
    if (!apiKeyInput) {
        if (!savedApiKey) {
            statusEl.className = 'api-status error';
            statusEl.textContent = '⚠️ Please enter an API key';
            return;
        }
        
        // Provider changed but no new key provided
        if (savedProvider !== provider) {
            statusEl.className = 'api-status error';
            statusEl.textContent = '⚠️ Provider changed - please enter new API key';
            return;
        }
        
        // Just updating model/provider, keep existing key
        localStorage.setItem('ai_provider', provider);
        localStorage.setItem('ai_model', model);
        statusEl.className = 'api-status not-validated';
        statusEl.textContent = '💾 Configuration updated! Validating...';
        
        updateApiStatus();
        await validateApiKey();
        return;
    }
    
    // New API key provided
    localStorage.setItem('ai_provider', provider);
    localStorage.setItem('ai_model', model);
    localStorage.setItem('ai_api_key', apiKeyInput);
    localStorage.removeItem('ai_api_validated');
    
    document.getElementById('apiKeyInput').value = '';
    statusEl.className = 'api-status not-validated';
    statusEl.textContent = '💾 Saved! Auto-validating...';
    
    updateApiStatus();
    
    // Auto-validate the API key
    await validateApiKey();
}

// Clear API configuration
function clearApiKey() {
    localStorage.removeItem('ai_provider');
    localStorage.removeItem('ai_model');
    localStorage.removeItem('ai_api_key');
    localStorage.removeItem('ai_api_validated');
    
    document.getElementById('apiKeyInput').value = '';
    updateApiStatus();
    
    const statusEl = document.getElementById('apiStatus');
    statusEl.className = 'api-status no-key';
    statusEl.textContent = '🗑️ Cleared - Using keyword algorithm';
}

// Update date/time
function updateDateTime() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    document.getElementById('currentDate').textContent = now.toLocaleDateString('en-US', options);
}

// Settings management
function toggleSettings() {
    const panel = document.getElementById('settingsPanel');
    panel.classList.toggle('active');
    updateCacheStatus();
    updateApiStatus();
}

function updateApiStatus() {
    const apiKey = localStorage.getItem('ai_api_key');
    const statusEl = document.getElementById('apiStatus');
    const validationStatus = localStorage.getItem('ai_api_validated');
    
    if (!apiKey) {
        statusEl.className = 'api-status no-key';
        statusEl.textContent = '⚫ No API Key';
    } else if (validationStatus === 'valid') {
        statusEl.className = 'api-status valid';
        const provider = localStorage.getItem('ai_provider') || 'openrouter';
        statusEl.textContent = `✅ Valid (${AI_PROVIDERS[provider].name})`;
    } else if (validationStatus === 'error') {
        statusEl.className = 'api-status error';
        statusEl.textContent = '❌ Invalid/Error';
    } else {
        statusEl.className = 'api-status not-validated';
        statusEl.textContent = '🟡 Not Validated';
    }
}

async function validateApiKey() {
    const apiKey = localStorage.getItem('ai_api_key');
    const provider = localStorage.getItem('ai_provider') || 'openrouter';
    const statusEl = document.getElementById('apiStatus');
    
    if (!apiKey) {
        statusEl.className = 'api-status no-key';
        statusEl.textContent = '⚠️ Please save an API key first';
        return;
    }

    statusEl.className = 'api-status not-validated';
    statusEl.textContent = '⏳ Validating...';

    try {
        const config = AI_PROVIDERS[provider];
        let response;

        if (provider === 'openrouter') {
            response = await fetch(config.validateUrl, {
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'HTTP-Referer': window.location.origin,
                    'X-Title': 'Trump Meter'
                }
            });
        } else if (provider === 'openai' || provider === 'anthropic') {
            response = await fetch(config.validateUrl, {
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                }
            });
        } else if (provider === 'gemini') {
            response = await fetch(`${config.validateUrl}?key=${apiKey}`);
        }

        if (response.ok) {
            localStorage.setItem('ai_api_validated', 'valid');
            statusEl.className = 'api-status valid';
            statusEl.textContent = `✅ Valid (${config.name})!`;
        } else {
            localStorage.setItem('ai_api_validated', 'error');
            statusEl.className = 'api-status error';
            statusEl.textContent = '❌ Invalid/Error';
        }
    } catch (error) {
        localStorage.setItem('ai_api_validated', 'error');
        statusEl.className = 'api-status error';
        statusEl.textContent = '❌ Invalid/Error';
    }
}

function updateCacheStatus() {
    try {
        const cached = localStorage.getItem(CACHE_KEY);
        const statusEl = document.getElementById('cacheStatus');
        
        if (cached) {
            const { timestamp } = JSON.parse(cached);
            const age = Date.now() - timestamp;
            const minutes = Math.round(age / 60000);
            statusEl.textContent = `📦 Cached ${minutes} min ago`;
        } else {
            statusEl.textContent = '❌ No cache';
        }
    } catch (e) {
        document.getElementById('cacheStatus').textContent = '❌ No cache';
    }
}

// Cache management
function getCachedData() {
    try {
        const cached = localStorage.getItem(CACHE_KEY);
        if (!cached) return null;
        
        const { data, timestamp } = JSON.parse(cached);
        const age = Date.now() - timestamp;
        
        if (age < CACHE_DURATION) {
            console.log(`Using cached data (${Math.round(age/1000/60)} min old)`);
            showCacheIndicator(age);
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

function clearCacheAndRefresh() {
    localStorage.removeItem(CACHE_KEY);
    console.log('Cache cleared');
    updateCacheStatus();
    refreshData();
}

function showCacheIndicator(age) {
    const indicator = document.getElementById('cacheIndicator');
    const minutes = Math.round(age / 60000);
    indicator.innerHTML = `📦 Using cached data (${minutes} min old) - <a href="#" onclick="clearCacheAndRefresh(); return false;">Refresh Now</a>`;
    indicator.style.display = 'block';
}

function hideCacheIndicator() {
    document.getElementById('cacheIndicator').style.display = 'none';
}

// Keyword-based spice scoring algorithm
function calculateSpiceScore(headline, description) {
    let score = 50; // Base score
    
    const keywords = {
        extreme: {
            words: ['war', 'military', 'arrest', 'raid', 'impeach', 'crisis', 
                   'emergency', 'threat', 'attack', 'explosive', 'scandal',
                   'invasion', 'nuclear', 'bomb', 'assassination', 'indictment',
                   'charges', 'convicted', 'prison', 'jail', 'lawsuit'],
            points: 12
        },
        high: {
            words: ['lawsuit', 'investigation', 'controversial', 'protest', 
                   'tariff', 'conflict', 'deadline', 'warning', 'ban',
                   'sanctions', 'allegations', 'trial', 'court', 'judge',
                   'verdict', 'appeal', 'settlement', 'subpoena'],
            points: 8
        },
        medium: {
            words: ['debate', 'criticism', 'challenge', 'opposition', 
                   'meeting', 'statement', 'response', 'policy', 'reform',
                   'campaign', 'election', 'vote', 'poll', 'speech'],
            points: 4
        },
        low: {
            words: ['plan', 'announce', 'consider', 'discuss', 'update',
                   'schedule', 'routine', 'normal', 'regular', 'typical'],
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

// Universal AI analysis function
async function analyzeWithAI(headlines) {
    const apiKey = localStorage.getItem('ai_api_key');
    const provider = localStorage.getItem('ai_provider') || 'openrouter';
    const model = localStorage.getItem('ai_model');
    
    if (!apiKey || !model) return null;

    const config = AI_PROVIDERS[provider];
    
    try {
        const prompt = `Analyze these Trump-related headlines and score each from 1-100 based on intensity/drama/controversy (not political bias):

${headlines.map((h, i) => `${i+1}. ${h.title} - ${h.description || ''}`).join('\n')}

Return ONLY a valid JSON array with this exact format (no markdown, no explanation):
[{"headline": "short version", "snippet": "2 sentence summary", "intensity": number, "category": "extreme/high/medium/low"}]

Scoring guide:
- 90-100: Extreme (war, military action, arrests, major crisis)
- 75-89: High (lawsuits, investigations, major protests)
- 60-74: Medium (debates, criticism, policy changes)
- 1-59: Low (routine announcements, plans)`;

        let response;

        if (provider === 'openrouter' || provider === 'openai') {
            response = await fetch(config.apiUrl, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                    ...(provider === 'openrouter' && {
                        'HTTP-Referer': window.location.origin,
                        'X-Title': 'Trump Meter'
                    })
                },
                body: JSON.stringify({
                    model: model,
                    messages: [{ role: 'user', content: prompt }],
                    temperature: 0.7,
                    max_tokens: 2000
                })
            });
        } else if (provider === 'gemini') {
            response = await fetch(
                `${config.apiUrl}/${model}:generateContent?key=${apiKey}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }],
                        generationConfig: { temperature: 0.7, maxOutputTokens: 2000 }
                    })
                }
            );
        } else if (provider === 'anthropic') {
            response = await fetch(config.apiUrl, {
                method: 'POST',
                headers: {
                    'x-api-key': apiKey,
                    'anthropic-version': '2023-06-01',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: model,
                    max_tokens: 2000,
                    messages: [{ role: 'user', content: prompt }]
                })
            });
        }

        if (!response.ok) {
            throw new Error(`${config.name} API error: ${response.status}`);
        }

        const result = await response.json();
        let text;

        // Extract text based on provider response format
        if (provider === 'openrouter' || provider === 'openai') {
            text = result.choices[0].message.content;
        } else if (provider === 'gemini') {
            text = result.candidates[0].content.parts[0].text;
        } else if (provider === 'anthropic') {
            text = result.content[0].text;
        }
        
        // Extract JSON from response
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            console.log(`✅ AI analysis complete (${config.name})`);
            return parsed;
        }
        
        throw new Error(`Could not extract JSON from ${config.name} response`);
    } catch (error) {
        console.warn(`${config.name} AI failed:`, error);
        return null;
    }
}

// Fetch news from RSS feeds
async function fetchFromRSS() {
    const response = await fetch(
        'https://api.rss2json.com/v1/api.json?rss_url=' + 
        encodeURIComponent('https://news.google.com/rss/search?q=trump&hl=en-US&gl=US&ceid=US:en')
    );
    
    if (!response.ok) {
        throw new Error(`RSS fetch failed: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.status !== 'ok') {
        throw new Error('RSS feed returned error status');
    }
    
    return data.items.slice(0, 8).map(item => ({
        title: item.title,
        description: item.description?.replace(/<[^>]*>/g, '').substring(0, 200),
        link: item.link,
        source: 'Google News'
    }));
}

// Main news fetching function
async function fetchLiveNews() {
    const loadingSection = document.getElementById('loadingSection');
    const contentSection = document.getElementById('contentSection');
    const refreshBtn = document.getElementById('refreshBtn');
    
    loadingSection.style.display = 'block';
    contentSection.style.display = 'none';
    if (refreshBtn) {
        refreshBtn.disabled = true;
        refreshBtn.textContent = '⏳ Loading...';
    }

    // 1. Check cache first
    const cached = getCachedData();
    if (cached) {
        newsData = cached;
        renderDashboard();
        loadingSection.style.display = 'none';
        contentSection.style.display = 'block';
        if (refreshBtn) {
            refreshBtn.disabled = false;
            refreshBtn.textContent = '🔄 Refresh Live Data';
        }
        updateDataSourceBadge('cache');
        return;
    }

    hideCacheIndicator();

    try {
        // 2. Fetch headlines from RSS
        updateDataSourceBadge('fetching');
        const headlines = await fetchFromRSS();
        console.log(`Fetched ${headlines.length} headlines from RSS`);

        // 3. Try AI analysis if API key is available
        const aiApiKey = localStorage.getItem('ai_api_key');
        const aiProvider = localStorage.getItem('ai_provider');
        
        if (aiApiKey && aiProvider) {
            const providerName = AI_PROVIDERS[aiProvider]?.name || aiProvider;
            console.log(`Attempting AI analysis with ${providerName}...`);
            const aiResults = await analyzeWithAI(headlines);
            
            if (aiResults && aiResults.length > 0) {
                // Merge AI results with URLs from original headlines
                newsData = aiResults.map((aiItem, index) => ({
                    ...aiItem,
                    url: headlines[index]?.link || '#'
                }));
                updateDataSourceBadge('ai');
            } else {
                // Fallback to keyword algorithm
                console.log('AI analysis failed, using keyword algorithm');
                newsData = processWithKeywords(headlines);
                updateDataSourceBadge('keywords');
            }
        } else {
            // Use keyword algorithm
            console.log('No API key, using keyword algorithm');
            newsData = processWithKeywords(headlines);
            updateDataSourceBadge('keywords');
        }

        // 4. Cache the results
        setCachedData(newsData);
        
        renderDashboard();
        
    } catch (error) {
        console.error('Error fetching news:', error);
        
        // Use fallback data
        newsData = getFallbackData();
        updateDataSourceBadge('fallback');
        renderDashboard();
    } finally {
        loadingSection.style.display = 'none';
        contentSection.style.display = 'block';
        if (refreshBtn) {
            refreshBtn.disabled = false;
            refreshBtn.textContent = '🔄 Refresh Live Data';
        }
    }
}

function processWithKeywords(headlines) {
    return headlines.map(item => {
        const intensity = calculateSpiceScore(item.title, item.description);
        // Avoid duplication: if description starts with title, use only description
        let snippet = item.description || item.title;
        if (snippet && item.title && snippet.startsWith(item.title)) {
            snippet = snippet.substring(item.title.length).trim();
        }
        // If snippet is now empty or too short, use a truncated description/title
        if (!snippet || snippet.length < 20) {
            snippet = item.description || item.title;
        }
        return {
            headline: item.title,
            snippet: snippet,
            intensity: intensity,
            category: getCategory(intensity),
            url: item.link || '#'
        };
    });
}

function updateDataSourceBadge(source) {
    const badge = document.getElementById('dataSourceBadge');
    const provider = localStorage.getItem('ai_provider');
    const providerName = provider ? AI_PROVIDERS[provider]?.name : 'AI';
    
    const sources = {
        'cache': '📦 Source: Cached Data',
        'fetching': '⏳ Fetching latest news...',
        'ai': `🤖 Source: RSS + AI Analysis (${providerName})`,
        'keywords': '🔤 Source: RSS + Keyword Algorithm',
        'fallback': '📋 Source: Sample Data (offline mode)'
    };
    badge.textContent = sources[source] || '❓ Source: Unknown';
}

function getFallbackData() {
    return [
        {
            headline: "Major Policy Announcement Expected",
            snippet: "Sources indicate significant policy changes may be announced soon. Details are still emerging from multiple reports.",
            intensity: 75,
            category: "high",
            url: "#"
        },
        {
            headline: "Legal Team Prepares Response",
            snippet: "Legal representatives are coordinating strategy following recent developments in ongoing cases.",
            intensity: 70,
            category: "high",
            url: "#"
        },
        {
            headline: "Campaign Rally Draws Large Crowd",
            snippet: "Thousands attend latest campaign event featuring speeches on key policy positions and future plans.",
            intensity: 65,
            category: "medium",
            url: "#"
        },
        {
            headline: "Economic Policy Discussion Continues",
            snippet: "Debates ongoing regarding proposed economic reforms and their potential impact on various sectors.",
            intensity: 55,
            category: "medium",
            url: "#"
        },
        {
            headline: "Social Media Activity Increases",
            snippet: "Recent posts on social platforms generate widespread discussion and media coverage.",
            intensity: 50,
            category: "low",
            url: "#"
        },
        {
            headline: "Routine Schedule Updates Released",
            snippet: "Official calendar updated with upcoming events and planned appearances for the coming weeks.",
            intensity: 40,
            category: "low",
            url: "#"
        }
    ];
}

function renderDashboard() {
    // Calculate stats
    const avgIntensity = Math.round(newsData.reduce((sum, item) => sum + item.intensity, 0) / newsData.length);
    const volcanicCount = newsData.filter(item => item.intensity >= 90).length;
    
    document.getElementById('totalStories').textContent = newsData.length;
    document.getElementById('avgIntensity').textContent = avgIntensity;
    document.getElementById('hotTopics').textContent = volcanicCount;
    
    // Set meter
    setMeterLevel(avgIntensity);
    
    // Render news cards
    renderNews();
    
    // Update timestamp
    const now = new Date();
    document.getElementById('lastUpdated').textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function setMeterLevel(score) {
    const needle = document.getElementById('needle');
    needle.style.left = `${score}%`;

    let emoji, text, color;
    if (score >= 90) {
        emoji = '🌋';
        text = 'VOLCANIC';
        color = '#8B0000';
    } else if (score >= 75) {
        emoji = '🔥';
        text = 'BLAZING HOT';
        color = '#F44336';
    } else if (score >= 60) {
        emoji = '🌶️';
        text = 'EXTRA SPICY';
        color = '#FF9800';
    } else if (score >= 40) {
        emoji = '😅';
        text = 'WARMING UP';
        color = '#FFEB3B';
    } else {
        emoji = '😴';
        text = 'MILD SAUCE';
        color = '#4CAF50';
    }

    document.getElementById('levelEmoji').textContent = emoji;
    document.getElementById('levelText').textContent = text;
    document.getElementById('levelText').style.color = color;
    document.getElementById('spiceScore').textContent = score;
}

function renderNews() {
    const grid = document.getElementById('newsGrid');
    grid.innerHTML = '';

    newsData.forEach(item => {
        const card = document.createElement('a');
        card.className = `news-card ${item.category}`;
        card.href = item.url || '#';
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
        
        let spiceClass, spiceText;
        if (item.intensity >= 90) {
            spiceClass = 'spice-extreme';
            spiceText = '🌋 VOLCANIC';
        } else if (item.intensity >= 75) {
            spiceClass = 'spice-high';
            spiceText = '🔥 BLAZING';
        } else if (item.intensity >= 60) {
            spiceClass = 'spice-medium';
            spiceText = '🌶️ SPICY';
        } else {
            spiceClass = 'spice-low';
            spiceText = '😌 MILD';
        }

        card.innerHTML = `
            <div class="spice-level ${spiceClass}">${spiceText} - ${item.intensity}/100</div>
            <div class="news-headline">${item.headline}</div>
            <div class="news-snippet">${item.snippet}</div>
        `;
        
        grid.appendChild(card);
    });
}

function refreshData() {
    localStorage.removeItem(CACHE_KEY);
    fetchLiveNews();
}

// Share functions
function shareTwitter() {
    const avgScore = document.getElementById('avgIntensity').textContent;
    const text = `🔥 Trump Meter Alert! Today's political heat level: ${avgScore}/100! Check out the spice: `;
    const url = window.location.href;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
}

function shareFacebook() {
    const url = window.location.href;
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
}

function shareReddit() {
    const avgScore = document.getElementById('avgIntensity').textContent;
    const title = `Trump Meter: Today's intensity level is ${avgScore}/100`;
    const url = window.location.href;
    window.open(`https://reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`, '_blank');
}

function copyLink() {
    navigator.clipboard.writeText(window.location.href).then(() => {
        // Visual feedback via button text change
        const btn = event.target;
        const originalText = btn.textContent;
        btn.textContent = '✅ Copied!';
        setTimeout(() => {
            btn.textContent = originalText;
        }, 2000);
    });
}

// Initialize
updateDateTime();
setInterval(updateDateTime, 60000);

// Initialize provider UI on page load
initializeProviderUI();

// Auto-validate API key on page load if it exists
const savedApiKey = localStorage.getItem('ai_api_key');
if (savedApiKey) {
    validateApiKey();
}

// Auto-refresh every 15 minutes
setInterval(fetchLiveNews, 15 * 60 * 1000);

// Initial load
fetchLiveNews();
