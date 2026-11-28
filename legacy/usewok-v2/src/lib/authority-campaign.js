/** Shared monthly offer. Payments and purchased quantities remain server-owned. */
export const AUTHORITY_CAMPAIGN = {
  price: 49,
  description: "One premium campaign. A full month of visibility.",
  supportingCopy: "Created, published, repurposed and measured for your SaaS.",
  cta: "Keep UseWok Working",
  cancellation: "Cancel anytime in one click.",
  items: [
    { type: "youtube_video", quantity: 1, icon: "video", title: "1 Premium Authority Video", detail: "A YouTube video answering a real buyer question." },
    { type: "editorial_article", quantity: 1, icon: "article", title: "1 In-Depth AI Buyer Guide", detail: "Premium coverage of your SaaS, use cases and positioning." },
    { type: "buyer_placement", quantity: 1, icon: "placement", title: "1 Buyer-Focused Article Placement", detail: "Your SaaS featured where buyers research solutions." },
    { type: "campaign_visual", quantity: 1, icon: "image", title: "High-Quality Campaign Visual", detail: "A premium image, ready to publish across your channels." },
    { type: "youtube_short", quantity: 3, icon: "shorts", title: "3 YouTube Shorts", detail: "Engaging clips repurposed from your authority video." },
    { type: "linkedin_post", quantity: 2, additionalType: "x_post", additionalQuantity: 1, icon: "social", title: "2 LinkedIn Posts + 1 X Post", detail: "Premium social distribution written for your SaaS." },
    { type: "monthly_report", quantity: 1, icon: "report", title: "Monthly GEO + AEO Score", detail: "Your private score, published work and monthly progress." },
  ],
};