// What a search engine shows for a post. A result has room for about 60 characters of title and
// 155 of description; the headings and summaries on the pages themselves are longer on purpose.
// A post without an entry here falls back to its own title and summary.
export const searchText: Record<string, { title: string; description: string }> = {
  'what-is-engineering-when-ai-writes-the-code': {
    title: 'What is engineering when AI writes the code?',
    description:
      'AI was blamed for about 21,000 US job cuts in November. A software engineering student asks what engineering is, and whether it still has a place.',
  },
  'did-ai-break-encryption': {
    title: 'Did AI break encryption? What is published and measured',
    description:
      'Two separate stories, only one of which can be checked from outside, plus a small script that tests a site for post-quantum key exchange.',
  },
  'riemann-hypothesis-claude-what-has-been-checked': {
    title: 'Riemann hypothesis proof with Claude: what is checked',
    description:
      'A machine-checked proof of the Riemann hypothesis, developed with Claude: what is established, what is only claimed, and my conflict of interest.',
  },
  'gta-6-leak-files-are-not-a-game': {
    title: 'The GTA 6 leak: what AI changes once files are out',
    description:
      'A group says it released the GTA 6 Xbox build. Whether the files are real is unverified; how fast its community works with AI tools is visible.',
  },
  'blind-test-rebuilding-a-program-i-never-saw': {
    title: 'Blind test: AI rebuilds a program it had never seen',
    description:
      'Another AI wrote a program and its tests; my assistant got only the obfuscated jar. All 30 hidden tests matched, and three bugs turned up.',
  },
  'ai-made-reverse-engineering-cheap': {
    title: 'AI made reverse engineering cheap, checking it did not',
    description:
      'Reverse engineering has sped up. A small experiment on two of my own Java programs shows what that speed is made of and what it still costs.',
  },
  'teaching-my-ai-assistant-from-its-own-mistakes': {
    title: 'Teaching my AI assistant from its own mistakes',
    description:
      "A coding assistant starts every session from zero. How I carry lessons from one session to the next, and the part I haven't done yet.",
  },
  'how-i-build-with-an-ai-coding-assistant': {
    title: 'How I build software with an AI coding assistant',
    description:
      'Most code in my two biggest projects was written with Claude Code. How I split the work, and four times checking mattered more than writing.',
  },
}
