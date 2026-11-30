import { execFileSync } from 'node:child_process';

if (process.env.VERCEL_ENV === 'preview') {
  const directory = 'portfolio-explorations/northbound';
  execFileSync('npm', ['--prefix', directory, 'ci'], { stdio: 'inherit' });
  execFileSync(
    'npm',
    [
      '--prefix', directory, 'run', 'build', '--',
      '--base', '/' + directory + '/',
      '--outDir', '../../dist/' + directory,
    ],
    { stdio: 'inherit' },
  );
}
