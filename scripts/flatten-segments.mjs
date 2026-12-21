// After `next build` with output: 'export', the browser asks for the page-piece files with dotted
// names (blog/__next.blog.__PAGE__.txt) but they can be written into nested folders instead
// (blog/__next.blog/__PAGE__.txt). A request that finds nothing makes Next reload the whole page,
// which would cut the black hole trip short, so this adds the dotted name next to each nested file.
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve('out')
let added = 0

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name.startsWith('__next.')) flatten(dir, entry.name, full)
      else walk(full)
    }
  }
}

// dir/__next.blog/$d$slug/__PAGE__.txt -> dir/__next.blog.$d$slug.__PAGE__.txt
function flatten(parent, name, folder) {
  const stack = [{ dir: folder, prefix: name }]
  while (stack.length) {
    const { dir, prefix } = stack.pop()
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) stack.push({ dir: path.join(dir, entry.name), prefix: `${prefix}.${entry.name}` })
      else {
        const target = path.join(parent, `${prefix}.${entry.name}`)
        if (!fs.existsSync(target)) {
          fs.copyFileSync(path.join(dir, entry.name), target)
          added++
        }
      }
    }
  }
}

if (!fs.existsSync(root)) throw new Error('out/ not found: run the build first')
walk(root)
console.log(`flatten-segments: added ${added} dotted copies`)
