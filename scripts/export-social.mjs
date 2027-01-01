#!/usr/bin/env node
import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const RATIOS = {
  '1x1': { width: 1080, height: 1080, gifWidth: 800 },
  '16x9': { width: 1280, height: 720, gifWidth: 960 },
};

function parseArgs(argv) {
  const opts = {
    style: 'all',
    ratio: 'all',
    format: 'all',
    lang: 'en',
    layout: 'live-event',
    out: path.join(ROOT, 'social-exports'),
    saveKeyframes: '',
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === '--style' && next) {
      opts.style = next;
      i += 1;
    } else if (arg === '--ratio' && next) {
      opts.ratio = next;
      i += 1;
    } else if (arg === '--format' && next) {
      opts.format = next;
      i += 1;
    } else if (arg === '--lang' && next) {
      opts.lang = next;
      i += 1;
    } else if (arg === '--layout' && next) {
      opts.layout = next;
      i += 1;
    } else if (arg === '--out' && next) {
      opts.out = path.resolve(ROOT, next);
      i += 1;
    } else if (arg === '--save-keyframes' && next) {
      opts.saveKeyframes = path.resolve(ROOT, next);
      i += 1;
    }
  }
  return opts;
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = addr && typeof addr === 'object' ? addr.port : 0;
      srv.close(() => resolve(port));
    });
    srv.on('error', reject);
  });
}

async function waitForServer(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for Vite server at ${url}`);
}

function runPythonCapture(args) {
  return new Promise((resolve, reject) => {
    const child = spawn('python3', [path.join(__dirname, 'capture-social.py'), ...args], {
      cwd: ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`capture-social.py exited with ${code}\n${stderr}`));
        return;
      }
      try {
        resolve(JSON.parse(stdout.trim()));
      } catch {
        reject(new Error(`Unexpected capture output: ${stdout}\n${stderr}`));
      }
    });
  });
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const styles = opts.style === 'all' ? ['studio', 'desk'] : [opts.style];
  const ratios = opts.ratio === 'all' ? ['1x1', '16x9'] : [opts.ratio];
  const formats = opts.format === 'all' ? 'gif,mp4' : opts.format;

  for (const s of styles) {
    if (s !== 'studio' && s !== 'desk') throw new Error(`Invalid --style: ${s}`);
  }
  for (const r of ratios) {
    if (!RATIOS[r]) throw new Error(`Invalid --ratio: ${r}`);
  }

  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const viteBin = path.join(ROOT, 'node_modules', '.bin', 'vite');
  const vite = spawn(
    viteBin,
    ['--host', '127.0.0.1', '--port', String(port), '--strictPort'],
    {
      cwd: ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );

  let viteErr = '';
  vite.stderr.on('data', (c) => {
    viteErr += c.toString();
  });

  const stopVite = () => {
    if (!vite.killed) {
      vite.kill('SIGTERM');
    }
  };
  process.on('SIGINT', () => {
    stopVite();
    process.exit(130);
  });
  process.on('SIGTERM', () => {
    stopVite();
    process.exit(143);
  });

  const allResults = [];
  try {
    await waitForServer(`${baseUrl}/social.html`);
    for (const style of styles) {
      for (const ratio of ratios) {
        const spec = RATIOS[ratio];
        const langSuffix = opts.lang === 'en' ? '' : `-${opts.lang}`;
        const name = `zip-captions-streamdeck-${style}-${ratio}${langSuffix}`;
        const qs = new URLSearchParams({
          style,
          ratio,
          lang: opts.lang,
          layout: opts.layout,
          capture: '1',
        });
        const pageUrl = `${baseUrl}/social.html?${qs.toString()}`;
        console.log(`Rendering ${name} (${formats})...`);
        const pyArgs = [
          '--url',
          pageUrl,
          '--width',
          String(spec.width),
          '--height',
          String(spec.height),
          '--fps',
          '30',
          '--gif-fps',
          '15',
          '--gif-width',
          String(spec.gifWidth),
          '--out-dir',
          opts.out,
          '--name',
          name,
          '--style',
          style,
          '--formats',
          formats,
        ];
        if (opts.saveKeyframes) {
          pyArgs.push('--save-keyframes', opts.saveKeyframes);
        }
        const res = await runPythonCapture(pyArgs);
        allResults.push(...res);
      }
    }
  } catch (err) {
    if (viteErr) console.error(viteErr);
    throw err;
  } finally {
    stopVite();
  }

  console.log('\nSocial export summary:');
  console.log('File'.padEnd(46), 'Dim'.padEnd(11), 'FPS'.padEnd(5), 'Dur'.padEnd(7), 'Size');
  console.log('-'.repeat(80));
  for (const item of allResults) {
    const file = path.basename(item.path);
    const dim = `${item.width}x${item.height}`;
    const note = item.lossy ? ` (lossy=${item.lossy})` : '';
    console.log(
      file.padEnd(46),
      dim.padEnd(11),
      String(item.fps).padEnd(5),
      `${item.duration_s}s`.padEnd(7),
      `${item.mb.toFixed(2)} MB${note}`,
    );
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
