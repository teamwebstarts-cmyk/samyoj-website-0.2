import type { Language, SceneId } from "../types";

/**
 * Copy source notes
 * -----------------
 * All feature and offer claims below are direct condensations of the live
 * Samyoj homepage, /features and /pricing pages read on 07 Dec 2026.
 *
 * Claims deliberately excluded even though other site sections contain them:
 * - conversion percentages and 90%+ open rates;
 * - "zero missed leads";
 * - customer-result percentages;
 * - security certifications;
 * - comparative superlatives.
 *
 * The film sells the verified workflow, not a fabricated performance result.
 */

export type SceneCopy = {
  eyebrow?: string;
  title: string;
  accent?: string;
  body?: string;
  caption: string;
  voiceover: string;
};

export type FilmCopy = Record<SceneId, SceneCopy>;

export const englishCopy: FilmCopy = {
  hook: {
    eyebrow: "CUSTOMER COMMUNICATION, RECONNECTED",
    title: "Customers message everywhere.",
    accent: "Your team should not have to chase every tab.",
    body: "WhatsApp, Instagram and Facebook conversations can quickly become scattered context and missed follow-ups.",
    caption: "Customers message everywhere. Your team should not have to chase every tab.",
    voiceover:
      "Customers message everywhere. Your team should not have to chase every tab.",
  },
  reveal: {
    eyebrow: "INTRODUCING",
    title: "Samyoj",
    accent: "Turn every customer conversation into a sales opportunity.",
    caption: "Introducing Samyoj — WhatsApp CRM and AI automation.",
    voiceover:
      "Introducing Samyoj. WhatsApp CRM and AI automation for connected customer conversations.",
  },
  inbox: {
    eyebrow: "ONE SHARED WORKSPACE",
    title: "Every conversation.",
    accent: "One clear view.",
    body: "Bring WhatsApp, Instagram and Facebook conversations into one organised team workspace.",
    caption: "WhatsApp, Instagram and Facebook conversations. One shared workspace.",
    voiceover:
      "Bring WhatsApp, Instagram and Facebook conversations into one shared workspace.",
  },
  ai: {
    eyebrow: "BUSINESS-TRAINED AI",
    title: "Answer questions.",
    accent: "Qualify intent.",
    body: "Train an assistant on your products, pricing, services and FAQs, then test it before turning it on.",
    caption: "Train the AI on your business. Keep a human in control.",
    voiceover:
      "Train the AI on your products, pricing and services. It can answer questions and help qualify customer intent, while your team stays in control.",
  },
  workflow: {
    eyebrow: "CONNECTED WORKFLOWS",
    title: "From enquiry",
    accent: "to the right next step.",
    body: "Capture context, assign ownership and keep follow-ups visible without rebuilding the conversation from zero.",
    caption: "Context captured. Owner assigned. Follow-up visible.",
    voiceover:
      "Capture the context, assign the right owner and keep every follow-up visible to the team.",
  },
  outcome: {
    eyebrow: "THE SAMYOJ WAY",
    title: "Less inbox chaos.",
    accent: "More sales clarity.",
    body: "One connected view for conversations, contacts and next actions.",
    caption: "Less inbox chaos. More sales clarity.",
    voiceover:
      "Move from scattered conversations to one clear customer workflow.",
  },
  offer: {
    eyebrow: "SIMPLE, VERIFIED PRICING",
    title: "Start with 14 days free.",
    accent: "Then choose the plan that fits.",
    body: "WhatsApp from ₹799/month. Multi-channel from ₹1,499/month. Meta message charges at actuals, with no Samyoj markup.",
    caption: "14-day trial. WhatsApp ₹799/month. Multi-channel ₹1,499/month.",
    voiceover:
      "Start with a fourteen-day trial. Then choose WhatsApp at seven hundred and ninety-nine rupees per month, or multi-channel at one thousand four hundred and ninety-nine rupees per month.",
  },
  cta: {
    eyebrow: "CUSTOMER CONVERSATIONS, BETTER CONNECTED",
    title: "Meet Samyoj.",
    accent: "Start at samyoj.com",
    body: "Explore the platform and start your 14-day trial.",
    caption: "Samyoj. Start at samyoj.com.",
    voiceover:
      "Samyoj. Customer conversations, better connected. Start at samyoj dot com.",
  },
};

export const hinglishCopy: FilmCopy = {
  hook: {
    eyebrow: "CUSTOMER COMMUNICATION, RECONNECTED",
    title: "Customers har jagah message karte hain.",
    accent: "Team ko har tab chase nahi karna chahiye.",
    body: "WhatsApp, Instagram aur Facebook par context bikhar sakta hai, aur follow-up nazar se nikal sakta hai.",
    caption: "Customers har jagah message karte hain. Team ko har tab chase nahi karna chahiye.",
    voiceover:
      "Customers har jagah message karte hain. Lekin aapki team ko har tab chase nahi karna chahiye.",
  },
  reveal: {
    eyebrow: "INTRODUCING",
    title: "Samyoj",
    accent: "Har customer conversation ko sales opportunity mein badaliye.",
    caption: "Introducing Samyoj — WhatsApp CRM aur AI automation.",
    voiceover:
      "Introducing Samyoj. Connected customer conversations ke liye WhatsApp C R M aur A I automation.",
  },
  inbox: {
    eyebrow: "ONE SHARED WORKSPACE",
    title: "Har conversation.",
    accent: "Ek clear view.",
    body: "WhatsApp, Instagram aur Facebook conversations ko ek organised team workspace mein laaiye.",
    caption: "WhatsApp, Instagram aur Facebook conversations. Ek shared workspace.",
    voiceover:
      "WhatsApp, Instagram aur Facebook conversations ko ek shared workspace mein laaiye.",
  },
  ai: {
    eyebrow: "BUSINESS-TRAINED AI",
    title: "Questions ka answer.",
    accent: "Intent ki qualification.",
    body: "AI ko products, pricing, services aur FAQs par train kijiye, test kijiye, phir control ke saath on kijiye.",
    caption: "AI ko apne business par train kijiye. Human control apne paas rakhiye.",
    voiceover:
      "A I ko apne products, pricing aur services par train kijiye. Woh questions answer aur customer intent qualify karne mein help karta hai, jabki control aapki team ke paas rehta hai.",
  },
  workflow: {
    eyebrow: "CONNECTED WORKFLOWS",
    title: "Enquiry se",
    accent: "sahi next step tak.",
    body: "Context capture kijiye, owner assign kijiye aur follow-up ko sabke liye visible rakhiye.",
    caption: "Context captured. Owner assigned. Follow-up visible.",
    voiceover:
      "Context capture kijiye, right owner assign kijiye, aur har follow-up ko team ke liye visible rakhiye.",
  },
  outcome: {
    eyebrow: "THE SAMYOJ WAY",
    title: "Kam inbox chaos.",
    accent: "Zyada sales clarity.",
    body: "Conversations, contacts aur next actions ke liye ek connected view.",
    caption: "Kam inbox chaos. Zyada sales clarity.",
    voiceover:
      "Scattered conversations se move karke ek clear customer workflow par aaiye.",
  },
  offer: {
    eyebrow: "SIMPLE, VERIFIED PRICING",
    title: "14 din free start kijiye.",
    accent: "Phir apna plan choose kijiye.",
    body: "WhatsApp ₹799/month. Multi-channel ₹1,499/month. Meta message charges actuals par, bina Samyoj markup ke.",
    caption: "14-day trial. WhatsApp ₹799/month. Multi-channel ₹1,499/month.",
    voiceover:
      "Chaudah din ke free trial se start kijiye. Phir WhatsApp plan saat sau ninyanve rupees per month, ya multi-channel plan chaudah sau ninyanve rupees per month choose kijiye.",
  },
  cta: {
    eyebrow: "CUSTOMER CONVERSATIONS, BETTER CONNECTED",
    title: "Meet Samyoj.",
    accent: "Start at samyoj.com",
    body: "Platform explore kijiye aur 14-day trial start kijiye.",
    caption: "Samyoj. Start at samyoj.com.",
    voiceover:
      "Samyoj. Customer conversations, better connected. Start kijiye samyoj dot com par.",
  },
};

export const getFilmCopy = (language: Language): FilmCopy =>
  language === "hinglish" ? hinglishCopy : englishCopy;
