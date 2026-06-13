const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Ask Gemini to pick the best products from our actual catalog
 * based on user preferences. Returns product IDs with AI reasoning.
 */
const getRecommendations = async (preferences, products) => {
    const { gender, ageGroup, occasion, mood, season, budget, fragranceType } = preferences;

    // Build a compact product catalog for the AI prompt
    const catalog = products.map((p) => ({
        id: p._id.toString(),
        name: p.name,
        brand: p.brand,
        price: p.discountPrice > 0 && p.discountPrice < p.price ? p.discountPrice : p.price,
        fragranceType: p.fragranceType,
        gender: p.gender,
        description: p.description.substring(0, 120),
        notes: (p.notes || []).join(', '),
        moodTags: (p.moodTags || []).join(', '),
        occasionTags: (p.occasionTags || []).join(', '),
        seasonTags: (p.seasonTags || []).join(', '),
    }));

    const prompt = `You are a world-class perfume expert for "Scentify", a luxury perfume store.

A customer has shared their preferences. Your job is to pick the TOP 5 best-matching perfumes from our ACTUAL product catalog below.

CUSTOMER PREFERENCES:
- Gender: ${gender}
- Age Group: ${ageGroup || 'Any'}
- Occasion: ${occasion}
- Mood: ${mood}
- Season: ${season}
- Budget Range: ${budget}
- Preferred Fragrance Family: ${fragranceType || 'Any'}

OUR PRODUCT CATALOG:
${JSON.stringify(catalog, null, 0)}

INSTRUCTIONS:
1. Pick exactly 5 products from the catalog above that best match the customer's preferences.
2. For each pick, explain WHY it suits this customer in 1-2 personalized sentences.
3. Return ONLY valid JSON — no markdown, no code fences, no extra text.
4. Return an array of exactly 5 objects with these fields:
   - "id": The product id from the catalog (string, MUST match exactly)
   - "reason": A personalized explanation of why this perfume suits the customer (string)

RESPOND WITH ONLY THE JSON ARRAY:`;

    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.warn('No GEMINI_API_KEY found, using fallback');
            return null;
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ 
            model: 'gemini-2.5-flash',
            generationConfig: {
                temperature: 0.2, // lower temperature for more deterministic/accurate JSON
            }
        });

        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();

        const parsed = extractJSON(text);
        if (parsed && Array.isArray(parsed) && parsed.length > 0) {
            console.log(`✅ Gemini selected ${parsed.length} products from catalog`);
            return parsed;
        }

        console.warn('Gemini returned unparseable response');
        return null;
    } catch (error) {
        console.error('Gemini API error:', error.message);
        return null;
    }
};

/**
 * Safely extract JSON array from AI text response.
 */
function extractJSON(text) {
    try {
        return JSON.parse(text);
    } catch {
        const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
        if (codeBlockMatch) {
            try { return JSON.parse(codeBlockMatch[1]); } catch { /* */ }
        }
        const arrayMatch = text.match(/\[[\s\S]*\]/);
        if (arrayMatch) {
            try { return JSON.parse(arrayMatch[0]); } catch { /* */ }
        }
        return null;
    }
}

/**
 * Chat with Kira AI (Scentify's virtual assistant).
 * @param {Array} history - Array of { role: 'user' | 'model', parts: [{ text: '...' }] }
 * @param {String} message - The latest user message
 */
const chatWithKira = async (history, message) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) return "I'm sorry, my AI backend is currently offline. Please contact support.";

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: 'gemini-2.5-flash',
            systemInstruction: `You are Kira AI, the friendly, highly professional luxury perfume expert and customer support assistant for "Scentify". 
Scentify is a premium online perfume boutique in India. You help customers pick out fragrances, understand scent notes (top, heart, base), answer questions about policies (Free shipping over ₹999, secured payments, 100% authentic), and provide general advice. 
Keep responses concise, warm, and helpful. Do not mention that you are an AI model created by Google. Respond in plain text with emojis.`
        });

        const chat = model.startChat({
            history: history || [],
        });

        const result = await chat.sendMessage(message);
        return result.response.text();
    } catch (error) {
        console.error('Kira AI error:', error.message);
        return "I'm having a little trouble connecting to my knowledge base right now. Could you ask again in a moment?";
    }
};

module.exports = { getRecommendations, chatWithKira };
