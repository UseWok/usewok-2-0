import { describe, it, expect } from "bun:test";
import { imageCount } from "./growth-image-intent.js";

describe("explicit image requests", () => {
  it("starts three simultaneous images alongside requested text", () => {
    expect(imageCount("Crée 3 images de mon produit et du texte pour le lancement")).toBe(3);
  });
  it("starts one requested img without waiting for a reply", () => {
    expect(imageCount("Génère une img pour mon SaaS")).toBe(1);
  });
  it("does not charge for advice, existing photos, or a negated request", () => {
    for (const request of ["Comment créer une image ?", "How can I generate an image?", "Ne génère pas d'image, écris le texte", "Don't create images", "I need photos of my existing campaign", "Analyse cette image"]) {
      expect(imageCount(request)).toBe(0);
    }
  });
});
import { imageRequest, lastImagePrompt } from "./growth-image-intent.js";
describe("image follow-ups", () => {
  const afterImage = [{ role: "user", content: "Génère une image de mon dashboard" }, { role: "assistant", images: ["u"], prompt: "Génère une image de mon dashboard" }, { role: "assistant", content: "Voici une proposition." }];
  it("regenerates on short follow-ups right after an image", () => {
    for (const t of ["une autre", "mieux", "again", "another one", "plus pro"]) expect(imageRequest(t, afterImage).count).toBe(1);
  });
  it("keeps the previous image prompt for the follow-up", () => {
    expect(imageRequest("une autre", afterImage).prompt).toContain("Génère une image de mon dashboard");
  });
  it("does not start an image for follow-ups after a text-only exchange", () => {
    const text = [{ role: "user", content: "Quel est mon score ?" }, { role: "assistant", content: "42%" }];
    expect(lastImagePrompt(text)).toBeNull();
    expect(imageRequest("une autre", text).count).toBe(0);
  });
});
