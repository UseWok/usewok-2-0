// Directory sign-in rule (owner rule "Règle de génération des identifiants", Nov 12).
// Directories with their own account keep their exact secret names. The others sign in as {client}@usewok.com
// (the client's brand name, normalized; never the directory's name) with that directory's PASSWORD secret.
// Generated identifiers are never treated as accounts that already exist. Clapstorm and WebCatalog stay manual.
// Values are read only on the server and never returned, logged or placed in a browser task.

export const MANUAL_DIRECTORIES = ['CLAPSTORM', 'WEBCATALOG'];
export const GENERATED_LOGIN = ['WHATLAUNCHEDTODAY', 'ACTIVESEARCHRESULTS', 'AITOOLSDIRECTORY', 'AITOOLBOARD', 'APPRAISER', 'BUSINESSTOOLVAULT', 'DAILYZAPS', 'DIGITALCREATORAI', 'NXGNTOOLS', 'SAASSCOUTHUB', 'SAASHIVE', 'SAASHUB', 'SLASHDOT', 'STACKSHARE', 'STARTUPSTASH', 'THEAISEARCHDIRECTORY', 'THEAITOOLXPLORER', 'TOOLSCASE', 'TRACXN'];
// Directories with their own existing account: exact secret names (never replaced).
export const SPECIFIC_LOGIN = {
  TINYLAUNCH: ['DIRECTORY_TINYLAUNCH_EMAIL', 'DIRECTORY_TINYLAUNCH_PASSWORD'],
  HUNT0: ['DIRECTORY_HUNT0_EMAIL', 'DIRECTORY_HUNT0_PASSWORD'],
  LAUNCHVIBE: ['DIRECTORY_LAUNCHVIBE_EMAIL', 'DIRECTORY_LAUNCHVIBE_PASSWORD'],
  WELLFOUND: ['DIRECTORY_WELLFOUND_EMAIL', 'DIRECTORY_WELLFOUND_PASSWORD'],
  PEERPUSH: ['DIRECTORY_PEERPUSH_EMAIL', null],
  RANTLI: ['DIRECTORY_RANTLI_USERNAME', 'DIRECTORY_RANTLI_PASSWORD'],
  MATAROA: ['DIRECTORY_MATAROA_USERNAME', 'DIRECTORY_MATAROA_PASSWORD'],
  SOURCEFORGE: ['DIRECTORY_SOURCEFORGE_USERNAME', 'DIRECTORY_SOURCEFORGE_PASSWORD'],
  INDIEHACKERS: ['DIRECTORY_INDIEHACKERS_EMAIL', 'DIRECTORY_INDIEHACKERS_PASSWORD'],
  VERSILY: ['DIRECTORY_VERSILY_EMAIL', 'DIRECTORY_VERSILY_PASSWORD'],
  LINKCENTRE: ['DIRECTORY_LINKCENTRE_USERNAME', 'DIRECTORY_LINKCENTRE_PASSWORD'],
  PROMOTEPROJECT: ['DIRECTORY_PROMOTEPROJECT_GOOGLE_EMAIL', 'DIRECTORY_PROMOTEPROJECT_GOOGLE_PASSWORD'],
  F6S: ['DIRECTORY_F6S_GOOGLE_EMAIL', 'DIRECTORY_F6S_GOOGLE_PASSWORD'],
  CRUNCHBASE: ['DIRECTORY_CRUNCHBASE_GOOGLE_EMAIL', 'DIRECTORY_CRUNCHBASE_GOOGLE_PASSWORD'],
  ALTERNATIVETO: ['DIRECTORY_ALTERNATIVETO_EMAIL', 'DIRECTORY_ALTERNATIVETO_PASSWORD'],
  IONOS: ['DIRECTORY_IONOS_EMAIL', 'DIRECTORY_IONOS_PASSWORD'],
};

/** Client brand name → valid local part: accents removed, lowercase, letters/digits joined by single hyphens. */
export function clientEmailLocal(name) {
  return String(name || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 64).replace(/-+$/, '');
}

/** Which login a directory uses for one client. `get` reads a server secret by name.
 *  Throws when a required secret is missing, so a job never starts with a literal or empty credential. */
export function directoryLogin(platform, clientName, get) {
  const key = String(platform || '').toUpperCase();
  if (MANUAL_DIRECTORIES.includes(key)) return { mode: 'manual' };
  if (GENERATED_LOGIN.includes(key)) {
    const local = clientEmailLocal(clientName);
    if (!local) throw new Error('The client has no name to build its directory email.');
    const passwordSecret = `DIRECTORY_${key}_PASSWORD`;
    const password = get(passwordSecret);
    if (!password) throw new Error(`Missing secret ${passwordSecret}.`);
    return { mode: 'generated', email: `${local}@usewok.com`, password, passwordSecret, accountExists: false };
  }
  const names = SPECIFIC_LOGIN[key];
  if (!names) return { mode: 'none' };
  const [emailSecret, passwordSecret] = names;
  const email = get(emailSecret), password = passwordSecret ? get(passwordSecret) : '';
  if (!email || (passwordSecret && !password)) throw new Error(`Missing secret ${!email ? emailSecret : passwordSecret}.`);
  return { mode: 'specific', email, password, emailSecret, passwordSecret, accountExists: true };
}
