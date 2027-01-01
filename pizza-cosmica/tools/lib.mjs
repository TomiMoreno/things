import fs from 'fs'; import vm from 'vm';
export function load(withBalance = true) {
  const ctx = { console, Math, Date, isFinite, localStorage: null, btoa, atob, escape, unescape };
  vm.createContext(ctx); const files = ['util', 'data', 'extras', 'game', 'bot']; if (withBalance) files.splice(3, 0, 'balance');
  vm.runInContext(files.map(f => fs.readFileSync(f === 'balance' && process.env.OUT || new URL(`../src/js/${f}.js`, import.meta.url), 'utf8')).join('\n') + '\nthis.X={Game,Bot,BUILDINGS,UPGRADES,TREE,COSMIC,RECIPES,MILESTONES,MANAGER_MAX,TIER_COST,applyBalance,fmt,fmtTime};', ctx);
  return ctx.X;
}
export const player = (X, cps) => X.Bot(cps);
