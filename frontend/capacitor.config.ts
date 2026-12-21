import type { CapacitorConfig } from '@capacitor/cli';
import { join } from 'node:path';

const config: CapacitorConfig = {
  appId: 'com.example.taskflow',
  appName: 'TaskFlow',
  webDir: join('dist', 'taskflow', 'browser'),
};

export default config;
