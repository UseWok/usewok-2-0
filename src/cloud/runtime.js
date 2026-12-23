// Server secrets, read from the Lovable Cloud environment at call time.
// A secret saved under another letter case (CheaperInference_API_KEY) still answers to its usual name.
export const secrets = {
  get(name) {
    let value = process.env[name];
    if (value === undefined) {
      const wanted = String(name).toLowerCase();
      const key = Object.keys(process.env).find((k) => k.toLowerCase() === wanted);
      if (key) value = process.env[key];
    }
    return value === undefined || value === "" ? undefined : value;
  },
};
