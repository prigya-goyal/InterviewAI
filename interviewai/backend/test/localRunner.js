/**
 * TEST ONLY. Stands in for Judge0 by running our own reference solutions with
 * the compilers on this machine. Never use this for code written by users.
 */
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const COMMANDS = {
  71: { file: 'main.py', run: ['python3', 'main.py'], needs: 'python3' },
  63: { file: 'main.js', run: [process.execPath, 'main.js'], needs: process.execPath },
  54: { file: 'main.cpp', compile: ['g++', '-std=c++17', 'main.cpp', '-o', 'main'], run: ['./main'], needs: 'g++' },
  62: { file: 'Main.java', compile: ['javac', 'Main.java'], run: ['java', 'Main'], needs: 'javac' },
};
const b64 = (s) => Buffer.from(s || '').toString('base64');
const available = (id) => !spawnSync(COMMANDS[id].needs, ['--version']).error;

async function localSend(languageId, source) {
  const cmd = COMMANDS[languageId];
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'interviewai-test-'));
  try {
    fs.writeFileSync(path.join(cwd, cmd.file), source);
    if (cmd.compile) {
      const c = spawnSync(cmd.compile[0], cmd.compile.slice(1), { cwd, encoding: 'utf8' });
      if (c.status !== 0) return { status: { id: 6, description: 'Compilation Error' }, compile_output: b64(c.stderr) };
    }
    const r = spawnSync(cmd.run[0], cmd.run.slice(1), { cwd, encoding: 'utf8', timeout: 4000 });
    if (r.error?.code === 'ETIMEDOUT') return { status: { id: 5, description: 'Time Limit Exceeded' }, stdout: b64(r.stdout) };
    return {
      status: r.status === 0 ? { id: 3, description: 'Accepted' } : { id: 11, description: 'Runtime Error (NZEC)' },
      stdout: b64(r.stdout),
      stderr: b64(r.stderr),
      time: '0.05',
    };
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
}

module.exports = { localSend, available };
