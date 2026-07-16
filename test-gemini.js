
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');

// Manuálne načítaj .env.local
const envContent = fs.readFileSync('.env.local', 'utf8');
const apiKeyMatch = envContent.match(/GEMINI_API_KEY=(.*)/);

if (!apiKeyMatch) {
    console.error('❌ GEMINI_API_KEY chýba v .env.local!');
    process.exit(1);
}
const apiKey = apiKeyMatch[1]; // Removed .trim() to ensure raw value

async function run() {
    console.log('Fetching available models for key ending with:', apiKey.slice(-4));

    try {
        // Direct API call
        const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.error) {
            console.error('❌ API Error:', JSON.stringify(data.error, null, 2));
        } else if (data.models) {
            console.log('\n✅ Available Models for generateContent:');
            data.models.forEach(m => {
                if (m.supportedGenerationMethods.includes('generateContent')) {
                    console.log(`- ${m.name}`);
                }
            });
        } else {
            console.log('No models found, response:', data);
        }

    } catch (error) {
        console.error('❌ Script Error:', error);
    }
}

run();
