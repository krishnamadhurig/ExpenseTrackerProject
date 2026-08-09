const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// LOCAL FALLBACK CATEGORY FUNCTION
const getLocalCategory = (title) => {
  const text = title.toLowerCase();

  // FOOD
  const foodKeywords = [
    "pizza",
    "burger",
    "food",
    "meal",
    "lunch",
    "dinner",
    "breakfast",
    "coffee",
    "tea",
    "snacks",
    "restaurant",
  ];

  // SHOPPING
  const shoppingKeywords = [
    "book",
    "books",
    "pen",
    "pens",
    "clothes",
    "shirt",
    "tshirt",
    "jeans",
    "dress",
    "shoes",
    "mobile",
    "phone",
    "laptop",
    "computer",
    "electronic",
    "electronics",
    "headphones",
    "watch",
  ];

  // ENTERTAINMENT
  const entertainmentKeywords = [
    "movie",
    "cinema",
    "netflix",
    "ott",
    "game",
    "concert",
  ];

  // VACATION
  const vacationKeywords = [
    "vizag",
    "goa",
    "hyderabad",
    "mumbai",
    "trip",
    "tour",
    "vacation",
    "holiday",
  ];

  // TRAVEL
  const travelKeywords = [
    "bus",
    "train",
    "metro",
    "taxi",
    "cab",
    "uber",
    "ola",
    "flight",
    "petrol",
    "diesel",
    "fuel",
  ];

  // BILLS
  const billKeywords = [
    "electricity",
    "current bill",
    "water bill",
    "internet bill",
    "wifi",
    "mobile bill",
    "rent",
    "gas bill",
  ];

  if (foodKeywords.some((k) => text.includes(k))) {
    return "Food";
  }

  if (shoppingKeywords.some((k) => text.includes(k))) {
    return "Shopping";
  }

  if (
    entertainmentKeywords.some((k) =>
      text.includes(k)
    )
  ) {
    return "Entertainment";
  }

  if (vacationKeywords.some((k) => text.includes(k))) {
    return "Vacation";
  }

  if (travelKeywords.some((k) => text.includes(k))) {
    return "Travel";
  }

  if (billKeywords.some((k) => text.includes(k))) {
    return "Bills";
  }

  return "Others";
};

const getCategory = async (title) => {
  try {
    const prompt = `
Classify this expense into one category only:

Food
Travel
Shopping
Bills
Vacation
Entertainment
Others

Expense: ${title}

Only return category name.
`;

    const response =
      await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

    const category = response.text.trim();

    // Validate AI response
    const validCategories = [
      "Food",
      "Travel",
      "Shopping",
      "Bills",
      "Vacation",
      "Entertainment",
      "Others",
    ];

    if (validCategories.includes(category)) {
      return category;
    }

    // If AI returns unexpected text
    return getLocalCategory(title);

  } catch (error) {
    console.log(error);

    // LOCAL FALLBACK
    return getLocalCategory(title);
  }
};

module.exports = getCategory;