import fs from 'fs';
import path from 'path';

function walk(dir) {
  const files = fs.readdirSync(dir);
  for (let f of files) {
    const fp = path.join(dir, f);
    if (fs.statSync(fp).isDirectory()) {
      walk(fp);
    } else {
      if (fs.statSync(fp).size === 0) {
        console.log("Fixing empty file:", fp);
        const name = path.basename(f, path.extname(f)).replace(/[^a-zA-Z]/g, '');
        if (f.endsWith('route.js') || f.endsWith('route.jsx')) {
          fs.writeFileSync(fp, 'export async function GET() { return Response.json({status:"ok"}) };');
        } else if (f.endsWith('.jsx') || f.match(/^[A-Z]/)) {
           // Component file
           const compName = name || 'Component';
           fs.writeFileSync(fp, `export default function ${compName}() { return <div>${compName}</div>; }`);
        } else if (f.endsWith('.js')) {
           fs.writeFileSync(fp, `export const dummy = "dummy";`);
        }
      }
    }
  }
}

walk('./src');
console.log('Done scanning and fixing empty files.');
