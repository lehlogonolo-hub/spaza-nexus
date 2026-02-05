import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);

export const geminiService = {
  // Get stock predictions using Gemini AI
  async getStockPredictions(shopName, currentInventory, context = {}) {
    try {
      if (!API_KEY) {
        console.warn('Gemini API key not configured, returning mock predictions');
        return this.getMockPredictions(shopName, currentInventory);
      }
      
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      
      const inventoryDesc = currentInventory.map(p => 
        `${p.name}: ${p.stock} units (Category: ${p.category})`
      ).join(', ');
      
      const prompt = `You are an AI Demand Forecasting Engine for a Spaza shop called "${shopName}" in a South African township.
      
Current inventory: ${inventoryDesc || 'No inventory data available'}

Context: ${JSON.stringify(context, null, 2) || 'No additional context provided'}

Analyze the following factors:
1. Current inventory levels
2. Product categories and typical demand patterns
3. Seasonal trends in South African townships
4. Local events and holidays
5. Weather conditions
6. Historical sales patterns

Based on your analysis, provide 3-5 product predictions with the following information for each:
1. Product name (from inventory or suggest new if needed)
2. Reasoning for prediction (be specific about factors)
3. Suggested action (e.g., "Increase stock by 20%", "Order more now", "Maintain current level")
4. Urgency level (high, medium, low)

Return the response as a JSON array of objects.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Try to extract JSON from response
      const jsonMatch = text.match(/\[.*\]/s);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // Fallback to parsing the entire text
      return JSON.parse(text);
    } catch (error) {
      console.error('Error getting AI predictions:', error);
      return this.getMockPredictions(shopName, currentInventory);
    }
  },
  
  // Get mock predictions for when AI is unavailable
  getMockPredictions(shopName, currentInventory) {
    const predictions = [
      {
        productName: "Milk 2L",
        reasoning: "Cold weather increases hot beverage consumption. Milk sales typically rise by 30% during cooler months.",
        suggestedAction: "Increase stock by 50% for the coming week",
        urgency: "high"
      },
      {
        productName: "White Bread",
        reasoning: "Daily staple with consistent high demand. Current stock is below recommended minimum for weekend demand.",
        suggestedAction: "Order 2 additional cases for weekend supply",
        urgency: "high"
      },
      {
        productName: "Maize Meal",
        reasoning: "Local school feeding scheme requires additional supplies. Expected bulk order from nearby school.",
        suggestedAction: "Stock up an extra 10 bags of 5kg maize meal",
        urgency: "medium"
      },
      {
        productName: "Cooking Oil",
        reasoning: "Upcoming community event will increase cooking needs. Sales typically spike 40% before events.",
        suggestedAction: "Increase inventory by 30%",
        urgency: "medium"
      },
      {
        productName: "Toilet Paper",
        reasoning: "Consistent steady demand. Current stock is adequate but monitor closely.",
        suggestedAction: "Maintain current stock levels",
        urgency: "low"
      }
    ];
    
    // Filter predictions based on current inventory
    return predictions.filter(prediction => 
      currentInventory.some(item => 
        item.name.toLowerCase().includes(prediction.productName.toLowerCase().split(' ')[0])
      )
    ).slice(0, 3);
  },
  
  // Generate product descriptions
  async generateProductDescription(productDetails) {
    try {
      if (!API_KEY) {
        return `Fresh ${productDetails.name} from ${productDetails.shopName}. Quality guaranteed.`;
      }
      
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      
      const prompt = `Generate a compelling product description for a spaza shop item.
      
Product Details:
- Name: ${productDetails.name}
- Category: ${productDetails.category}
- Price: R${productDetails.price}
- Shop: ${productDetails.shopName}
- Location: South African township

Requirements:
1. Keep it concise (1-2 sentences)
2. Highlight key benefits
3. Use friendly, community-focused language
4. Include relevant cultural context
5. End with a call to action

Generate the description:`;
      
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error generating description:', error);
      return `Quality ${productDetails.name} available at ${productDetails.shopName}. Get yours today!`;
    }
  },
  
  // Optimize pricing suggestions
  async getPricingSuggestions(product, marketData) {
    try {
      if (!API_KEY) {
        return {
          suggestedPrice: product.price,
          reasoning: "Based on current market trends",
          confidence: "medium"
        };
      }
      
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      
      const prompt = `Analyze pricing for a spaza shop product in South Africa.
      
Product: ${product.name}
Current Price: R${product.price}
Category: ${product.category}
Cost Price: ${product.costPrice ? 'R' + product.costPrice : 'Unknown'}
Stock Level: ${product.stock} units

Market Data: ${JSON.stringify(marketData, null, 2)}

Consider:
1. Competitor pricing in the area
2. Product category margins
3. Stock levels and turnover rate
4. Local purchasing power
5. Seasonal demand factors

Provide pricing recommendation with reasoning and confidence level.
Return as JSON with: suggestedPrice, reasoning, confidence (high/medium/low)`;
      
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const jsonMatch = text.match(/\{.*\}/s);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return {
        suggestedPrice: product.price,
        reasoning: "AI analysis unavailable",
        confidence: "low"
      };
    } catch (error) {
      console.error('Error getting pricing suggestions:', error);
      return {
        suggestedPrice: product.price,
        reasoning: "Error in analysis",
        confidence: "low"
      };
    }
  },
  
  // Generate community notices
  async generateCommunityNotice(topic, tone = 'friendly') {
    try {
      if (!API_KEY) {
        return `Community notice: ${topic}. Please take note.`;
      }
      
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
      
      const prompt = `Generate a community notice for a South African township spaza shop network.
      
Topic: ${topic}
Tone: ${tone}

Requirements:
1. Keep it clear and concise
2. Use ${tone} and community-appropriate language
3. Include relevant details
4. Add a call to action if appropriate
5. Format for mobile display (short paragraphs)

Generate the notice:`;
      
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error generating notice:', error);
      return `Notice: ${topic}. Please check with your local spaza shop for more details.`;
    }
  }
};