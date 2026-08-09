const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const getInsight = async (expenses) => {
  try {
    const prompt = `
You are a personal finance assistant for Indian users.

Analyze these expenses:
${JSON.stringify(expenses)}

Rules:
- Currency is Indian Rupees.
- Always use the symbol ₹.
- Do not use $.
- Give one short personalized spending insight in maximum 2 sentences with a useful saving message.
`;

    const response =
      await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

    return response.text.trim();

  } catch (error) {
    console.log(error);

    // -------- LOCAL FALLBACK --------
    if (!expenses || expenses.length === 0) {
      return "No expenses added yet. Start tracking your expenses to improve your savings.";
    }

    let total = 0;
    const categoryTotals = {};

    expenses.forEach((e) => {
      total += Number(e.amount);

      categoryTotals[e.category] =
        (categoryTotals[e.category] || 0) +
        Number(e.amount);
    });

    // Find highest spending category
    const topCategory = Object.keys(categoryTotals).reduce(
      (a, b) =>
        categoryTotals[a] > categoryTotals[b] ? a : b
    );

    return `Your total spending is ₹${total}. ${topCategory} is your highest spending category, so consider reducing unnecessary ${topCategory.toLowerCase()} expenses to save more for the future.`;
  }
};

module.exports = getInsight;