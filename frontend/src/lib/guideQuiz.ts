export const GUIDE_QUIZ = [
  { q: "A guest wants to enter a mosque that restricts non-Muslim entry. What do you do?", a: ["Enter quickly", "Explain the rule and offer a respectful alternative", "Argue with staff"] },
  { q: "What is the safest response when a traveler has a medical emergency?", a: ["Keep touring", "Post online", "Contact emergency services and stay with them"] },
  { q: "How should you discuss a disputed historical claim?", a: ["Present your opinion as fact", "Explain context and distinguish fact from interpretation", "Avoid all history"] },
  { q: "A traveler shares private information. What should a guide do?", a: ["Share it with other guides", "Use it for marketing", "Keep it confidential unless safety requires help"] },
] as const;

export const GUIDE_QUIZ_CORRECT_ANSWERS = [1, 2, 1, 2] as const;
export const GUIDE_QUIZ_PASS_THRESHOLD = 3;
