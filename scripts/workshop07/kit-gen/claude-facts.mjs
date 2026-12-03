/**
 * The product facts of Claude and DBHub that the kit prose ({{claude.<key>}}) and the deck ({freeProjects}, {chatFiles} ...)
 * use. They are not data of the case, so they do not live in answers/expected.json. Every value carries the words of its
 * source as the kit's dated sources file quotes them (sources-<read>.md, both editions): the build fails when a proof is
 * missing there or no longer shows the value, so a changed vendor page cannot slip through as a stale number.
 */

/** The day of the latest reading; it names the sources file (sources-2026-12-02.md). Each dated fact keeps its own day. */
export const CLAUDE_FACTS_READ = "2026-12-02";
const EARLIER = "2026-11-30";
export const SOURCES_FILE = `sources-${CLAUDE_FACTS_READ}.md`;

const EN_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/**
 * key: { value, proof (words of the sources file), shows (the part of the proof that is the value), id (round-6 facts file) }.
 * `shows` may be a number word ("five" for 5) or the value as text.
 */
export const CLAUDE_FACTS = {
  free_projects: { value: 5, proof: "Free users can create a maximum of five projects.", shows: "five", id: "C10" },
  free_connectors: { value: 1, proof: "Free users are limited to one custom connector.", shows: "one", id: "C19" },
  chat_files: { value: 20, proof: "Number of files: Up to 20 files per chat", shows: "20", id: "C16" },
  dbhub_version: { value: "2.1.0", proof: "dist-tag `latest` = `2.1.0`", shows: "2.1.0", id: "C25" },
  node_min: { value: "22.5", proof: "`\"node\": \">=22.5.0\"`", shows: "22.5", id: "C25" },
  desktop_min: { value: "1.1.5368", proof: "Local scheduled tasks require Claude Desktop 1.1.5368 or later.", shows: "1.1.5368", id: "C31" },
};

/**
 * The dated facts: what the deck and the kit may say, with the page and the day it was last read.
 * The kit page and the deck read them from kit-facts.json; the sources file holds the quotes.
 */
export const DATED_FACTS = [
  { id: "C15", claim: "Claude runs code on your files itself, on every plan including Free.", url: "https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude" },
  { id: "C03", claim: "Code execution is on by default on Free, Pro, Max and Ultra; check that it is on.", url: "https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude" },
  { id: "C01", claim: "Skills work on every plan, Free included, and need code execution.", url: "https://support.claude.com/en/articles/12512180-use-skills-in-claude" },
  { id: "C09", claim: "An MCP connection gives Claude access to data and tools; a skill tells Claude how to work with them.", url: "https://support.claude.com/en/articles/12512176-what-are-skills" },
  { id: "C10", read: "2026-12-02", claim: "Projects work on every plan; Free up to five.", url: "https://support.claude.com/en/articles/9517075-what-are-projects" },
  { id: "C12", claim: "Project knowledge must fit the context window on Free; the CSV files go into the chat.", url: "https://support.claude.com/en/articles/8241126-upload-files-to-claude" },
  { id: "C14", claim: "Chats in a project share only what is in the project knowledge; upload known-causes.md again after a change.", url: "https://support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects" },
  { id: "C16", claim: "Up to 20 files per chat; no size limit named.", url: "https://support.claude.com/en/articles/8241126-upload-files-to-claude" },
  { id: "C19/C20", read: "2026-12-02", claim: "Custom connectors on every plan, Free one; they connect from Anthropic's cloud and reach only servers on the internet.", url: "https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp" },
  { id: "C21/C22", claim: "A local MCP server in Claude Desktop runs on your computer; desktop extensions work on every plan.", url: "https://support.claude.com/en/articles/10949351-getting-started-with-local-mcp-servers-on-claude-desktop" },
  { id: "C24", claim: "Give a database MCP server a login that may only read.", url: "https://code.claude.com/docs/en/mcp" },
  { id: "C25/C26", read: "2026-12-02", claim: "DBHub 2.1.0 needs Node.js 22.5 or later; with --dsn alone it can write, read-only takes a TOML file with readonly = true.", url: "https://raw.githubusercontent.com/bytebase/dbhub/v2.1.0/README.md" },
  { id: "C29/C30", claim: "Claude Code and the Desktop schedule need a paid plan; on Free Claude schedules nothing.", url: "https://code.claude.com/docs/en/setup" },
  { id: "C31", read: "2026-12-02", claim: "A Claude Desktop schedule runs only while the app is open and the computer is awake.", url: "https://code.claude.com/docs/en/desktop-scheduled-tasks" },
  { id: "C32", claim: "The cloud schedule of Claude Code is a research preview and sees no local files.", url: "https://code.claude.com/docs/en/routines" },
  { id: "C33", read: "2026-12-02", claim: "Cowork has schedules on every paid plan; they run in the cloud.", url: "https://support.claude.com/en/articles/13854387-schedule-recurring-tasks-in-claude-cowork" },
  { id: "C35-C40", claim: "In a Claude project you can tell Claude to remember a cause; it saves it in the project's memory, which you see and change in the settings.", url: "https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context" },
  { id: "F01", read: "2026-12-02", claim: "A local MCP server for Claude Desktop is entered in claude_desktop_config.json (Settings, Developer, Edit Config); then restart Claude; Node.js is needed.", url: "https://modelcontextprotocol.io/docs/develop/connect-local-servers.md" },
  { id: "F02", read: "2026-12-02", claim: "A server in claude_desktop_config.json is not available in claude.ai or in Cowork sessions that run in the cloud.", url: "https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp" },
  { id: "F03", read: "2026-12-02", claim: "Claude Desktop loads the servers of claude_desktop_config.json into local Code tab sessions, which also load the skills of your claude.ai account unless an organization switches that off.", url: "https://code.claude.com/docs/en/desktop" },
  { id: "F10", read: "2026-12-02", claim: "A local scheduled task in the Code tab can run on weekdays; after a sleep through the time the run is skipped and at most one catch-up run follows.", url: "https://code.claude.com/docs/en/desktop-scheduled-tasks" },
  { id: "F13", read: "2026-12-02", claim: "New scheduled tasks run in the cloud; local connectors and local MCP servers work through the desktop app only.", url: "https://support.claude.com/en/articles/15520349" },
  { id: "F14", read: "2026-12-02", claim: "Scheduled tasks are not on Free; Pro, Max and Ultra have them.", url: "https://claude.com/pricing" },
  { id: "F15", read: "2026-12-02", claim: "A new version of projects is in beta; its scheduled tasks run in the cloud.", url: "https://support.claude.com/en/articles/14116274" },
  { id: "F20", read: "2026-12-02", claim: "The read-only mode of DBHub is a guardrail, not a permission boundary; use a database user that may only read.", url: "https://dbhub.ai/config/read-only-mode" },
  { id: "F21", read: "2026-12-02", claim: "A relative SQLite path in a DBHub configuration counts from the folder of that file.", url: "https://dbhub.ai/config/toml" },
  { id: "H01", claim: "RRDtool aberrant behavior detection with Holt-Winters, USENIX LISA 2000 (network monitoring).", url: "https://www.usenix.org/conference/lisa-2000/aberrant-behavior-detection-time-series-network-service-monitoring" },
  { id: "H04", claim: "Uber Argos, post of 24 Nov 2015: built from September 2014, paged on its own after a year.", url: "https://www.uber.com/blog/argos-real-time-alerts/" },
  { id: "H05", claim: "Facebook Prophet, 23 Feb 2017: a forecasting tool.", url: "https://research.facebook.com/blog/2017/2/prophet-forecasting-at-scale/" },
  { id: "H07", claim: "LinkedIn ThirdEye, 9 Jan 2019: one team took several weeks to notice and diagnose a drop; tens of thousands of hours went into the platform.", url: "https://engineering.linkedin.com/blog/2019/01/introducing-thirdeye--linkedins-business-wide-monitoring-platfor" },
  { id: "H08", claim: "Amazon Lookout for Metrics preview: root cause searches could take weeks (the vendor's words).", url: "https://aws.amazon.com/blogs/aws/preview-amazon-lookout-for-metrics-anomaly-detection-service-monitoring-health-business/" },
].map((fact) => ({ read: EARLIER, ...fact }));

/** What the first edition said and the re-read on 2026-11-30 corrected (facts-claude, "Changes since"). */
export const CORRECTED = [
  { id: "C26", was: "claude mcp add ... @bytebase/dbhub --dsn \"sqlite:///./sivec.db\" called read only", now: "--dsn alone can write; read only needs --config with a TOML file that sets readonly = true (tools/dbhub.toml)" },
  { id: "C25", was: "DBHub needs Node.js", now: "DBHub 2.1.0 needs Node.js 22.5 or later through npx; the kit pins @bytebase/dbhub@2.1.0" },
  { id: "C16", was: "up to 500 MB per file", now: "two vendor pages disagree on the size; the kit names only the 20 files per chat" },
  { id: "C22", was: "Desktop extensions under Settings, Extensions", now: "Settings, Desktop app, Manage next to Extensions; Settings, Extensions is the older layout" },
  { id: "C03", was: "turn on code execution", now: "code execution is on by default on Free to Ultra; check that it is on" },
  { id: "C29", was: "Claude Code on Pro, Max, Team and Enterprise", now: "Claude Code on Pro, Max, Ultra, Team and Enterprise" },
  { id: "C33", was: "(not covered)", now: "Cowork has scheduled tasks on every paid plan; they run in the cloud" },
  { id: "C12", was: "add the kit files to the project knowledge", now: "the CSV files go into a chat; only known-causes.md goes into the project knowledge" },
];

/** {{claude.<key>}} values for kit-gen/placeholders.mjs fill(): the facts plus the read day ({{claude.read|date}}). */
export function claudeValues() {
  return { "claude.read": CLAUDE_FACTS_READ, ...Object.fromEntries(Object.entries(CLAUDE_FACTS).map(([key, fact]) => [`claude.${key}`, fact.value])) };
}

/** Throws unless every proof stands in the sources text and shows its value. */
export function checkClaudeProofs(sourcesText, where = SOURCES_FILE) {
  for (const [key, fact] of Object.entries(CLAUDE_FACTS)) {
    if (!sourcesText.includes(fact.proof)) throw new Error(`${where}: lost the proof of claude.${key}: ${fact.proof}`);
    if (!fact.proof.includes(fact.shows)) throw new Error(`claude.${key}: the proof does not show "${fact.shows}"`);
    const shown = typeof fact.value === "number" && /^[a-z]+$/.test(fact.shows) ? EN_WORDS.indexOf(fact.shows) : fact.shows;
    if (String(shown) !== String(fact.value)) throw new Error(`claude.${key}: the proof shows ${fact.shows}, the value is ${fact.value}`);
  }
}

/** The claudeFacts block of kit-facts.json. */
export function claudeFactsBlock() {
  return {
    read: CLAUDE_FACTS_READ,
    sources: SOURCES_FILE,
    ...Object.fromEntries(Object.entries(CLAUDE_FACTS).map(([key, fact]) => [key, fact.value])),
    proofs: Object.fromEntries(Object.entries(CLAUDE_FACTS).map(([key, fact]) => [key, { id: fact.id, proof: fact.proof }])),
    facts: DATED_FACTS,
    corrected: CORRECTED,
  };
}
