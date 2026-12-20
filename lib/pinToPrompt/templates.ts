// Starting points for the preview. They use Tailwind's default palette and are compiled into the
// preview's own stylesheet (tailwind.sandbox.config.js), apart from the site's themed colours.
// No outside images: the site's content policy only loads images from its own address.

export type TemplateId = 'dashboard' | 'product' | 'form'

export const TEMPLATE_IDS: TemplateId[] = ['dashboard', 'product', 'form']

const dashboard = `<div class="flex min-h-[420px] bg-slate-50 font-sans text-slate-800">
  <aside class="hidden w-48 shrink-0 border-r border-slate-200 bg-white p-4 sm:block">
    <p class="mb-6 text-sm font-semibold tracking-tight text-slate-900">Acme Analytics</p>
    <nav class="space-y-1 text-sm">
      <a href="#" class="block rounded-md bg-indigo-50 px-3 py-2 font-medium text-indigo-700">Overview</a>
      <a href="#" class="block rounded-md px-3 py-2 text-slate-600 hover:bg-slate-100">Customers</a>
      <a href="#" class="block rounded-md px-3 py-2 text-slate-600 hover:bg-slate-100">Reports</a>
      <a href="#" class="block rounded-md px-3 py-2 text-slate-600 hover:bg-slate-100">Settings</a>
    </nav>
  </aside>
  <main class="flex-1 p-6">
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-xl font-semibold text-slate-900">Overview</h1>
      <button class="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700">Export</button>
    </div>
    <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
      <div class="rounded-xl border border-slate-200 bg-white p-4">
        <p class="text-xs font-medium uppercase tracking-wide text-slate-500">Revenue</p>
        <p class="mt-2 text-2xl font-semibold text-slate-900">$48,210</p>
        <p class="mt-1 text-sm text-emerald-600">+12.4% this month</p>
      </div>
      <div class="rounded-xl border border-slate-200 bg-white p-4">
        <p class="text-xs font-medium uppercase tracking-wide text-slate-500">Active users</p>
        <p class="mt-2 text-2xl font-semibold text-slate-900">3,872</p>
        <p class="mt-1 text-sm text-emerald-600">+4.1% this month</p>
      </div>
      <div class="rounded-xl border border-slate-200 bg-white p-4">
        <p class="text-xs font-medium uppercase tracking-wide text-slate-500">Churn</p>
        <p class="mt-2 text-2xl font-semibold text-slate-900">2.3%</p>
        <p class="mt-1 text-sm text-rose-600">+0.4% this month</p>
      </div>
    </div>
    <div class="mt-6 rounded-xl border border-slate-200 bg-white">
      <div class="border-b border-slate-200 px-4 py-3 text-sm font-medium text-slate-900">Recent orders</div>
      <table class="w-full text-left text-sm">
        <thead class="text-slate-500">
          <tr><th class="px-4 py-2 font-medium">Customer</th><th class="px-4 py-2 font-medium">Plan</th><th class="px-4 py-2 text-right font-medium">Amount</th></tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr><td class="px-4 py-2">Lena Fischer</td><td class="px-4 py-2"><span class="rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">Pro</span></td><td class="px-4 py-2 text-right">$49.00</td></tr>
          <tr><td class="px-4 py-2">Mert Aydın</td><td class="px-4 py-2"><span class="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">Starter</span></td><td class="px-4 py-2 text-right">$19.00</td></tr>
          <tr><td class="px-4 py-2">Ana Kowalska</td><td class="px-4 py-2"><span class="rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">Pro</span></td><td class="px-4 py-2 text-right">$49.00</td></tr>
        </tbody>
      </table>
    </div>
  </main>
</div>`

const product = `<div class="flex min-h-[420px] items-center justify-center bg-gray-100 p-6 font-sans">
  <div class="w-72 overflow-hidden rounded-2xl bg-white shadow-lg">
    <div class="relative flex h-44 items-center justify-center bg-gradient-to-br from-amber-100 to-orange-200">
      <span class="absolute left-3 top-3 rounded-full bg-white px-2 py-0.5 text-xs font-medium text-orange-700">-20%</span>
      <svg viewBox="0 0 24 24" class="h-20 w-20 text-orange-500" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>
    </div>
    <div class="p-5">
      <p class="text-xs font-medium uppercase tracking-wide text-gray-500">Accessories</p>
      <h3 class="mt-1 text-lg font-semibold text-gray-900">Canvas Weekender Bag</h3>
      <div class="mt-2 flex items-center gap-1 text-sm text-amber-500">★★★★☆ <span class="ml-1 text-gray-500">(128)</span></div>
      <div class="mt-3 flex items-baseline gap-2">
        <span class="text-2xl font-bold text-gray-900">$96</span>
        <span class="text-sm text-gray-400 line-through">$120</span>
      </div>
      <button class="mt-4 w-full rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800">Add to cart</button>
      <p class="mt-3 text-center text-xs text-gray-500">Free shipping over $75</p>
    </div>
  </div>
</div>`

const form = `<div class="flex min-h-[420px] items-center justify-center bg-neutral-100 p-6 font-sans">
  <form class="w-full max-w-sm space-y-4 rounded-2xl border border-neutral-200 bg-white p-6">
    <div>
      <h2 class="text-lg font-semibold text-neutral-900">Create your account</h2>
      <p class="mt-1 text-sm text-neutral-500">Start your 14-day free trial.</p>
    </div>
    <label class="block">
      <span class="text-sm font-medium text-neutral-700">Full name</span>
      <input name="name" type="text" placeholder="Jane Doe" class="mt-1 block w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
    </label>
    <label class="block">
      <span class="text-sm font-medium text-neutral-700">Email</span>
      <input name="email" type="email" placeholder="jane@example.com" class="mt-1 block w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm" />
    </label>
    <label class="block">
      <span class="text-sm font-medium text-neutral-700">Team size</span>
      <select name="team" class="mt-1 block w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm">
        <option>Just me</option><option>2–10</option><option>11–50</option>
      </select>
    </label>
    <label class="flex items-center gap-2 text-sm text-neutral-600">
      <input name="terms" type="checkbox" class="h-4 w-4 rounded border-neutral-300" />
      I agree to the terms
    </label>
    <button type="submit" class="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700">Create account</button>
    <p class="text-center text-sm text-neutral-500">Already have an account? <a href="#" class="font-medium text-blue-600">Sign in</a></p>
  </form>
</div>`

export const TEMPLATES: Record<TemplateId, string> = { dashboard, product, form }
