import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
const dir = 'src/content/cases';
await mkdir(dir, { recursive: true });
const files = (await readdir(dir)).filter(name => name.endsWith('.json') && name !== 'index.json').sort();
const cases = [];
for (const name of files) {
  const data = JSON.parse(await readFile(`${dir}/${name}`, 'utf8'));
  if (!data.title || !/^[a-z0-9][a-z0-9_-]*$/.test(data.slug) || name !== `${data.slug}.json` || !Array.isArray(data.blocks)) throw new Error(`Invalid case: ${name}`);
  cases.push(data);
}
await writeFile(`${dir}/index.json`, JSON.stringify(cases, null, 2) + '\n');
