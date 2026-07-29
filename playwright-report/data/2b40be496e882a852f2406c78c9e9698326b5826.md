# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: login.spec.ts >> Login >> logs in and redirects to dashboard
- Location: tests\login.spec.ts:4:9

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected: "http://localhost:3000/dashboard"
Received: "http://localhost:3000/auth/login"
Timeout:  5000ms

Call log:
  - Expect "toHaveURL" with timeout 5000ms
    9 × unexpected value "http://localhost:3000/auth/login"

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
    - generic [ref=e3]:
        - generic [ref=e6]:
            - heading "Welcome Back, Log in to your Account" [level=1] [ref=e7]:
                - generic [ref=e8]: Welcome Back,
                - generic [ref=e9]: Log in to your Account
            - generic [ref=e10]:
                - generic [ref=e11]:
                    - text: Email
                    - textbox "admin@firm.com" [ref=e12]
                - generic [ref=e13]:
                    - text: Password
                    - textbox "Enter your password" [ref=e14]: password
                - generic [ref=e15]:
                    - generic [ref=e16]:
                        - checkbox "Remember me" [ref=e17]
                        - text: Remember me
                    - link "Forgot Password?" [ref=e18] [cursor=pointer]:
                        - /url: /auth/forgot-password
                - button "Login" [ref=e19]
            - paragraph [ref=e20]:
                - text: Setup your company
                - link "profile here" [ref=e21] [cursor=pointer]:
                    - /url: /auth/setup/about-yourself
        - complementary [ref=e22]:
            - generic [ref=e23]:
                - generic [ref=e31]: Tellgence
                - generic [ref=e32]:
                    - heading "More clients answered. Less time wasted." [level=2] [ref=e33]:
                        - generic [ref=e34]: More clients answered.
                        - generic [ref=e35]: Less time wasted.
                    - paragraph [ref=e36]: The AI-powered front desk for accounting firms - intelligent enough to handle routine calls, smart enough to know when to escalate.
            - generic [ref=e38]:
                - paragraph [ref=e40]: Dashboard
                - generic [ref=e42]:
                    - generic [ref=e43]:
                        - generic [ref=e44]: Overview
                        - generic [ref=e45]: Analytics
                    - generic [ref=e46]:
                        - generic [ref=e47]:
                            - paragraph [ref=e48]: Metric
                            - paragraph [ref=e49]: 1,248
                        - generic [ref=e50]:
                            - paragraph [ref=e51]: Metric
                            - paragraph [ref=e52]: 87%
                        - generic [ref=e53]:
                            - paragraph [ref=e54]: Metric
                            - paragraph [ref=e55]: '142'
                        - generic [ref=e56]:
                            - paragraph [ref=e57]: Metric
                            - paragraph [ref=e58]: 18%
                    - generic [ref=e59]:
                        - paragraph [ref=e62]: Day
                        - paragraph [ref=e65]: Day
                        - paragraph [ref=e68]: Day
                        - paragraph [ref=e71]: Day
                        - paragraph [ref=e74]: Day
                        - paragraph [ref=e77]: Day
                        - paragraph [ref=e80]: Day
    - region "Notifications alt+T":
        - list:
            - listitem [ref=e81]:
                - button "Close toast" [ref=e82] [cursor=pointer]:
                    - img [ref=e83]
                - img [ref=e87]
                - generic [ref=e90]: Failed to fetch
    - button "Open Next.js Dev Tools" [ref=e96] [cursor=pointer]:
        - img [ref=e97]
    - alert [ref=e100]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  |
  3  | test.describe('Login', () => {
  4  |     test('logs in and redirects to dashboard', async ({ page }) => {
  5  |         await page.goto('http://localhost:3000/auth/login');
  6  |         await page.locator('input[name="email"]').fill('admin@firm.com');
  7  |         await page.locator('input[name="password"]').fill('password');
  8  |         await page.locator('button[type="submit"]').click();
  9  |         await page.waitForLoadState('networkidle');
  10 |         await page.waitForTimeout(1000);
> 11 |         await expect(page).toHaveURL('http://localhost:3000/dashboard');
     |                            ^ Error: expect(page).toHaveURL(expected) failed
  12 |     });
  13 | });
  14 |
```
