// Development: API server + Vite (hot reload) together.
// The API runs on DEV_API_PORT (default 3070) so it never collides with other local apps on 3000.
const { spawn } = require('child_process');
const apiPort = process.env.DEV_API_PORT || '3070';
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const run = (script, env) => spawn(npm, ['run', script], { stdio: 'inherit', env: { ...process.env, ...env } });
const procs = [
  run('dev:server', { PORT: apiPort }),
  run('dev:client', { API_URL: `http://localhost:${apiPort}` }),
];
const stop = () => { procs.forEach((p) => p.kill()); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
procs.forEach((p) => p.on('exit', (code) => { if (code) stop(); }));
