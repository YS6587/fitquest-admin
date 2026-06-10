import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright 配置文件
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './e2e-tests', // 测试文件目录
  /* 失败重试次数 */
  retries: 2,
  /* 测试超时时间 */
  timeout: 30000,
  /* 测试报告 */
  reporter: [['html', { open: 'never' }], ['list']],
  
  /* 测试配置 */
  use: {
    /* 基础 URL */
    baseURL: 'http://localhost:5173',
    /* 录制视频 */
    video: 'on-first-retry',
    /* 截图 */
    screenshot: 'only-on-failure',
    /* 追踪 */
    trace: 'on-first-retry',
  },

  /* 测试项目配置 */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],

  /* Web 服务器配置 - 启动前端开发服务器 */
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    stdout: 'pipe',
    stderr: 'pipe',
  },
});
