import { Ban, Bot, Copy, FileText, FileX, Gauge, Globe, Heading, Image, Languages, Link2, Lock, Map, Smartphone, Tags, Text } from "lucide-react";

// Every audit check in plain words: [icon, while it is open, once it is fixed]. No technical term.
export const WORDS = {
  home_down: [Globe, "Your home page is down", "Home page back online"],
  no_https: [Lock, "Your site is not secure", "Site secured"],
  bot_blocked: [Bot, "Some AI assistants are blocked", "AI assistants let in"],
  bot_refused: [Bot, "Your server turns AI assistants away", "AI assistants let in"],
  http_error: [FileX, "Broken pages", "Broken pages repaired"],
  blocked_ai: [Bot, "Pages hidden from AI", "Pages visible to AI"],
  js_only: [FileX, "Pages that look empty to AI", "Pages readable by AI"],
  no_title: [Heading, "Pages without a title", "Titles added"],
  noindex: [Ban, "Pages hidden from Google", "Pages visible on Google"],
  no_sitemap: [Map, "No map of your site", "Site map added"],
  slow: [Gauge, "Slow pages", "Pages made faster"],
  no_h1: [Heading, "Pages without a main heading", "Main headings added"],
  no_schema: [Tags, "Pages AI may misread", "Pages labelled for AI"],
  thin: [Text, "Pages that say too little", "Pages completed"],
  no_desc: [FileText, "Pages without a summary", "Summaries added"],
  dup_title: [Copy, "Pages sharing one title", "Titles made unique"],
  canonical_other: [Link2, "Pages pointing to another one", "Page addresses corrected"],
  no_viewport: [Smartphone, "Pages not made for phones", "Pages ready for phones"],
  no_llms: [Bot, "No guide for AI assistants", "AI guide added"],
  no_robots: [Bot, "No rules for visiting robots", "Robot rules added"],
  img_alt: [Image, "Images AI cannot understand", "Images described"],
  dup_desc: [Copy, "Pages sharing one summary", "Summaries made unique"],
  long_title: [Heading, "Titles that are too long", "Titles shortened"],
  multi_h1: [Heading, "Pages with several main headings", "Headings cleaned up"],
  no_canonical: [Link2, "Pages without a main address", "Main addresses set"],
  no_lang: [Languages, "Language not declared", "Language declared"],
  redirect: [Link2, "Links taking a detour", "Links made direct"],
};
export const wordOf = (i) => WORDS[i.key] || [FileText, i.name, i.name];