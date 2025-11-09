#!/usr/bin/env tsx
import { exec } from 'child_process';
import { platform } from 'os';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * Cleanup script to kill orphaned Firebase emulator processes
 * Run this if `pnpm dev:emu` doesn't clean up properly
 */
async function killEmulatorProcesses() {
  if (platform() !== 'win32') {
    console.log(
      'This script is Windows-specific. On Unix, use: pkill -f firebase'
    );
    process.exit(1);
  }

  const ports = [
    { port: 8080, name: 'Firestore' },
    { port: 9099, name: 'Auth' },
    { port: 9199, name: 'Storage' },
    { port: 4000, name: 'Emulator UI' },
    { port: 4400, name: 'Emulator Hub' },
  ];

  console.log('🧹 Cleaning up Firebase emulator processes...\n');

  for (const { port, name } of ports) {
    try {
      const { stdout } = await execAsync(
        `powershell -Command "Get-NetTCPConnection -LocalPort ${port} -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess"`,
        { encoding: 'utf8' }
      );

      const pid = stdout.trim();
      if (pid) {
        console.log(
          `  Killing ${name} emulator (PID ${pid}) on port ${port}...`
        );
        await execAsync(
          `powershell -Command "Stop-Process -Id ${pid} -Force -ErrorAction SilentlyContinue"`
        );
        console.log(`  ✓ ${name} stopped`);
      }
    } catch (err) {
      // Port not in use - silent
    }
  }

  console.log('\n✅ Cleanup complete!');
}

killEmulatorProcesses().catch((err) => {
  console.error('Cleanup failed:', err);
  process.exit(1);
});
