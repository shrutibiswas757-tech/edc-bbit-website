import { cp, mkdir, writeFile } from "node:fs/promises";

const supabaseUrl = process.env.SUPABASE_URL?.trim();
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY?.trim();

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Set the SUPABASE_URL and SUPABASE_ANON_KEY GitHub Actions secrets before deploying."
  );
}

if (/YOUR_PROJECT_ID|YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY/i.test(`${supabaseUrl} ${supabaseAnonKey}`)) {
  throw new Error("Supabase deployment secrets still contain placeholder values.");
}

let parsedUrl;
try {
  parsedUrl = new URL(supabaseUrl);
} catch {
  throw new Error("SUPABASE_URL must be a valid HTTPS URL.");
}

if (parsedUrl.protocol !== "https:") {
  throw new Error("SUPABASE_URL must use HTTPS.");
}

const outputDirectory = "dist";
await mkdir(outputDirectory, { recursive: true });

for (const file of ["index.html", "admin.html", "alumni.html", ".nojekyll"]) {
  await cp(file, `${outputDirectory}/${file}`);
}

await cp("speakers", `${outputDirectory}/speakers`, { recursive: true });

await cp("assets", `${outputDirectory}/assets`, { recursive: true });
await writeFile(
  `${outputDirectory}/supabase-config.js`,
  `window.SUPABASE_URL = ${JSON.stringify(parsedUrl.origin)};\n` +
    `window.SUPABASE_ANON_KEY = ${JSON.stringify(supabaseAnonKey)};\n`,
  { encoding: "utf8", mode: 0o644 }
);

console.log("Prepared static site and Supabase client configuration in dist/.");
