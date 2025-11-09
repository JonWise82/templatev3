#!/usr/bin/env tsx
import spawn from 'cross-spawn';
import { type ChildProcess } from 'child_process';
import * as net from 'net';
import { exec } from 'child_process';
import { platform } from 'os';

/**
 * Kill a process and all its children on Windows using taskkill
 * Also kills any orphaned Java processes (Firebase emulators)
 */
function killProcessTree(proc: ChildProcess): Promise<void> {
  return new Promise((resolve) => {
    if (!proc.pid) {
      resolve();
      return;
    }

    if (platform() === 'win32') {
      // On Windows, use taskkill to kill the process tree
      exec(`taskkill /pid ${proc.pid} /T /F`, (error) => {
        if (error) {
          console.error(`Failed to kill process ${proc.pid}:`, error.message);
        }

        // Also kill any Java processes listening on emulator ports
        // This catches orphaned processes that escaped the tree kill
        setTimeout(() => {
          const ports = [8080, 9099, 9199]; // Firestore, Auth, Storage
          ports.forEach((port) => {
            exec(
              `powershell -Command "Get-NetTCPConnection -LocalPort ${port} -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }"`,
              () => {
                // Silent cleanup - don't log errors
              }
            );
          });
          resolve();
        }, 500);
      });
    } else {
      // On Unix-like systems, kill with negative PID kills process group
      try {
        process.kill(-proc.pid, 'SIGTERM');
      } catch (e) {
        // Fallback to regular kill
        proc.kill('SIGTERM');
      }
      resolve();
    }
  });
}

function waitForPort(port: number, host = '127.0.0.1', timeout = 30000) {
  return new Promise<void>((resolve, reject) => {
    const start = Date.now();

    (function tryConnect() {
      const socket = new net.Socket();
      socket.setTimeout(1000);
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() - start > timeout)
          return reject(new Error(`Timeout waiting for ${host}:${port}`));
        setTimeout(tryConnect, 200);
      });
      socket.once('timeout', () => {
        socket.destroy();
        if (Date.now() - start > timeout)
          return reject(new Error(`Timeout waiting for ${host}:${port}`));
        setTimeout(tryConnect, 200);
      });
      socket.connect(port, host, () => {
        socket.end();
        resolve();
      });
    })();
  });
}

async function main() {
  let emu: ChildProcess | null = null;
  let next: ChildProcess | null = null;
  let isShuttingDown = false;

  const cleanup = async () => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    console.log('\nShutting down processes...');

    const promises: Promise<void>[] = [];

    if (next) {
      promises.push(killProcessTree(next));
    }
    if (emu) {
      promises.push(killProcessTree(emu));
    }

    await Promise.all(promises);
    console.log('Cleanup complete.');
  };

  try {
    console.log('Starting Firebase emulators (via pnpm dlx firebase-tools)...');

    emu = spawn(
      'pnpm',
      [
        'dlx',
        'firebase-tools@latest',
        'emulators:start',
        '--only',
        'firestore,auth,storage',
      ],
      {
        stdio: 'inherit',
        detached: platform() !== 'win32', // Only detached on Unix for process groups
      }
    );

    emu.on('error', (err: Error) => {
      console.error('Failed to start Firebase emulators:', err);
    });

    // Wait for the common emulator ports to be ready
    console.log('Waiting for emulator ports to become available...');
    try {
      await Promise.all([
        waitForPort(8080),
        waitForPort(9099),
        waitForPort(9199),
      ]);
    } catch (err: any) {
      console.error(
        'Emulator ports did not become available in time:',
        err?.message || err
      );
      await cleanup();
      process.exit(1);
    }

    console.log('Emulators ready. Starting Next.js...');

    next = spawn('pnpm', ['run', 'dev:next'], {
      stdio: 'inherit',
      env: {
        ...(process.env as NodeJS.ProcessEnv),
        NEXT_PUBLIC_USE_FIREBASE_EMULATORS: 'true',
      },
      detached: platform() !== 'win32',
    });

    next.on('exit', async (code: number | null) => {
      console.log(
        'Next.js exited with code',
        code,
        ' — shutting down emulators.'
      );
      await cleanup();
      process.exit(code ?? 0);
    });

    // Handle Ctrl+C and other termination signals
    process.on('SIGINT', async () => {
      console.log(
        '\nReceived SIGINT (Ctrl+C) — shutting down child processes.'
      );
      await cleanup();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      console.log('\nReceived SIGTERM — shutting down child processes.');
      await cleanup();
      process.exit(0);
    });

    // Handle terminal hangup (closing terminal)
    process.on('SIGHUP', async () => {
      console.log(
        '\nReceived SIGHUP (terminal closed) — shutting down child processes.'
      );
      await cleanup();
      process.exit(0);
    });

    // Windows-specific: Handle Ctrl+Break and close events
    if (platform() === 'win32') {
      process.on('SIGBREAK', async () => {
        console.log('\nReceived SIGBREAK — shutting down child processes.');
        await cleanup();
        process.exit(0);
      });
    }

    // Handle unexpected exits - use execSync for synchronous cleanup
    process.on('exit', () => {
      if (!isShuttingDown) {
        console.log(
          '\nProcess exiting unexpectedly — attempting synchronous cleanup...'
        );
        const { execSync } = require('child_process');

        // Kill process trees synchronously
        if (next?.pid) {
          try {
            if (platform() === 'win32') {
              execSync(`taskkill /pid ${next.pid} /T /F`, { stdio: 'ignore' });
            } else {
              try {
                process.kill(-next.pid, 'SIGKILL');
              } catch (e) {
                execSync(`kill -9 ${next.pid}`, { stdio: 'ignore' });
              }
            }
          } catch (e) {
            // Process may already be dead
          }
        }
        if (emu?.pid) {
          try {
            if (platform() === 'win32') {
              execSync(`taskkill /pid ${emu.pid} /T /F`, { stdio: 'ignore' });
            } else {
              try {
                process.kill(-emu.pid, 'SIGKILL');
              } catch (e) {
                execSync(`kill -9 ${emu.pid}`, { stdio: 'ignore' });
              }
            }
          } catch (e) {
            // Process may already be dead
          }
        }

        // Final cleanup: kill any processes listening on emulator ports
        if (platform() === 'win32') {
          const ports = [8080, 9099, 9199];
          ports.forEach((port) => {
            try {
              execSync(
                `powershell -Command "Get-NetTCPConnection -LocalPort ${port} -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }"`,
                { stdio: 'ignore' }
              );
            } catch (e) {
              // Silent cleanup
            }
          });
        }
      }
    });
  } catch (err) {
    console.error('start-dev failed:', err);
    await cleanup();
    process.exit(1);
  }
}

main();
