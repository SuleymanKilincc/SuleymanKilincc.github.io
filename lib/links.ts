// Kept apart from components/ui.tsx, which is a client module: server code needs these too.
export const links = {
  email: 'mailto:kilincsuleyman.dev@gmail.com',
  emailAddress: 'kilincsuleyman.dev@gmail.com',
  github: 'https://github.com/SuleymanKilincc',
  linkedin: 'https://www.linkedin.com/in/suleyman-kilinc-software-dev',
  perfhubSite: 'https://perfhub.suleymankilinc.com',
  perfhubRepo: 'https://github.com/SuleymanKilincc/perfhub-ai',
  halcyonRepo: 'https://github.com/SuleymanKilincc/Halcyon',
  // Always the newest release, so these do not go stale when a new version is published.
  halcyonReleases: 'https://github.com/SuleymanKilincc/Halcyon/releases/latest',
  halcyonDownload: 'https://github.com/SuleymanKilincc/Halcyon/releases/latest/download/HalcyonSetup.exe',
  paperLanternSite: 'https://database.suleymankilinc.com',
  paperLanternRepo: 'https://github.com/SuleymanKilincc/paper-lantern-studio-db',
  hardwareSite: 'https://hardware.suleymankilinc.com',
  hardwareRepo: 'https://github.com/SuleymanKilincc/paper-lantern-hardware',
  // Turn on once hardware.suleymankilinc.com answers; until then the course is shown as coming soon.
  hardwareLive: false as boolean,
}
