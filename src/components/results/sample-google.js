// What the Google cards hold on a workspace still on sample data, scaled to the sample clicks. Always tagged as sample.
const flag = (a2) => `https://flagcdn.com/w40/${a2}.png`;
const logo = (domain) => `/api/logo?domain=${domain}`;
const split = (T, L, icon) => L.map(([key, s, x], i) => ({ key, label: key, icon: icon(x || key), clicks: Math.round(T * s), impressions: Math.round(T * s * (26 + (i % 4) * 5)) }));

export function sampleExtras(gd) {
  const T = gd?.clicks || 1000;
  return {
    surfaces: [["web", 0.86], ["image", 0.07], ["video", 0.03], ["news", 0.025], ["discover", 0.015]].map(([k, s]) => ({ k, clicks: Math.round(T * s), impressions: Math.round(T * s * 30) })),
    regions: split(T, [["California", 0.11, "us"], ["Île-de-France", 0.08, "fr"], ["England", 0.07, "gb"], ["New York", 0.06, "us"], ["Texas", 0.045, "us"], ["Bavaria", 0.03, "de"],
      ["Ontario", 0.028, "ca"], ["Catalonia", 0.022, "es"], ["Lombardy", 0.02, "it"], ["North Holland", 0.018, "nl"]], flag),
    cities: split(T, [["San Francisco", 0.06, "us"], ["Paris", 0.058, "fr"], ["London", 0.052, "gb"], ["New York", 0.047, "us"], ["Berlin", 0.025, "de"], ["Toronto", 0.022, "ca"],
      ["Austin", 0.02, "us"], ["Barcelona", 0.016, "es"], ["Amsterdam", 0.015, "nl"], ["Lyon", 0.012, "fr"]], flag),
    browsers: split(T, [["Chrome", 0.64, "chrome.com"], ["Safari", 0.19, "apple.com"], ["Edge", 0.08, "microsoftedge.microsoft.com"], ["Firefox", 0.05, "firefox.com"],
      ["Arc", 0.02, "arc.net"], ["Brave", 0.012, "brave.com"], ["Opera", 0.008, "opera.com"]], logo),
    os: split(T, [["macOS", 0.41, "apple.com"], ["Windows", 0.33, "microsoft.com"], ["iOS", 0.13, "apple.com"], ["Android", 0.09, "android.com"], ["Linux", 0.03, "kernel.org"],
      ["ChromeOS", 0.01, "google.com"]], logo),
    exits: split(T, [["github.com", 0.06], ["linkedin.com", 0.04], ["x.com", 0.035], ["youtube.com", 0.02], ["g2.com", 0.018], ["producthunt.com", 0.012]], logo),
  };
}