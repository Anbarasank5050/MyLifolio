import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  FolderTree,
  BookOpen,
  BrainCircuit,
  BarChart3,
  Printer,
  Search,
  Settings,
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  GripVertical,
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  FileText,
  MoreVertical,
  Edit3,
  Trash2,
  Archive,
  Star,
  ArrowUp,
  ArrowDown,
  CornerDownRight,
  CornerUpLeft,
  ListPlus,
  Copy,
  Check,
  Download,
  Upload,
  Image as ImageIcon,
  Code2,
  HelpCircle,
  Eye,
  EyeOff,
  Play,
  Pause,
  RotateCcw,
  Calendar,
  Sparkles,
  Sun,
  Moon,
  X,
  AlertTriangle,
  ExternalLink,
  Layers,
  Award,
  RefreshCw,
  Send,
  Filter,
  ZoomIn,
  CheckSquare,
  Sliders,
  Database,
  LogOut
} from 'lucide-react';
import AuthScreen from './AuthScreen.jsx';
import { isSupabaseConfigured, supabase } from './lib/supabase.js';

// ============================================================================
// UTILITY HELPERS & CONSTANTS
// ============================================================================

const STORAGE_KEY = 'kinetix_lms_v1_state';
const LEGACY_MIGRATION_KEY = `${STORAGE_KEY}_account_migrated`;

const isValidAppState = (state) =>
  Boolean(state && Array.isArray(state.nodes) && state.settings && typeof state.settings === 'object');

const readStoredAppState = (key) => {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return null;
    const parsed = JSON.parse(saved);
    return isValidAppState(parsed) ? parsed : null;
  } catch (error) {
    console.error('Failed to read saved learning data:', error);
    return null;
  }
};

const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'id_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now().toString(36);
};

const getTodayKey = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

const formatDisplayDate = (dateStr) => {
  if (!dateStr) return 'Not scheduled';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
};

const LANGUAGE_EXT = {
  TypeScript: 'ts',
  JavaScript: 'js',
  Python: 'py',
  Java: 'java',
  SQL: 'sql',
  Bash: 'sh',
  JSON: 'json',
  HTML: 'html'
};

const KNOWLEDGE_STATUS_META = {
  not_learned: { label: 'Not Learned', color: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700' },
  learning: { label: 'Learning', color: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200 dark:border-amber-800' },
  understood: { label: 'Understood', color: 'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300 border-sky-200 dark:border-sky-800' },
  interview_ready: { label: 'Interview Ready', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' },
  needs_revision: { label: 'Needs Revision', color: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border-rose-200 dark:border-rose-800' }
};

const TASK_STATUS_META = {
  pending: { label: 'Pending', color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300', dot: 'bg-slate-400' },
  in_progress: { label: 'In Progress', color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300', dot: 'bg-amber-500' },
  completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300', dot: 'bg-emerald-500' }
};

const PRIORITY_META = {
  high: { label: 'High', color: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800' },
  medium: { label: 'Medium', color: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800' },
  low: { label: 'Low', color: 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700' }
};

// ============================================================================
// INITIAL DEMONSTRATION SEED DATA (FULLY EDITABLE & DELETABLE)
// ============================================================================

const createSeedData = () => {
  const today = getTodayKey(0);
  const yesterday = getTodayKey(-1);
  const twoDaysAgo = getTodayKey(-2);
  const threeDaysAgo = getTodayKey(-3);

  // Root Modules
  const idManual = 'mod_manual';
  const idPlaywright = 'mod_playwright';
  const idTosca = 'mod_tosca';
  const idPython = 'mod_python';

  // Manual Subtopics
  const idManualFund = 'top_manual_fund';
  const idManualSdlc = 'top_manual_sdlc';
  const idManualStlc = 'top_manual_stlc';

  // Playwright Subcategories
  const idPwTheory = 'cat_pw_theory';
  const idPwPractice = 'cat_pw_practice';
  const idPwInterview = 'cat_pw_interview';

  // Playwright Topics
  const idPwIntro = 'top_pw_intro';
  const idPwArch = 'top_pw_arch';
  const idPwFixtures = 'top_pw_fixtures';
  const idPwLocators = 'top_pw_locators';
  const idPwAssertions = 'top_pw_assertions';
  const idPwPom = 'top_pw_pom';

  // Tosca Topics
  const idToscaFunc = 'top_tosca_func';
  const idToscaApi = 'top_tosca_api';

  // Python Topics
  const idPyDicts = 'top_py_dicts';

  const nodes = [
    // 1. Study Manual Theory
    {
      id: idManual,
      parentId: null,
      type: 'category',
      title: 'Study Manual Theory',
      sortOrder: 0,
      status: 'in_progress',
      knowledgeStatus: 'learning',
      isArchived: false,
      isFavorite: false,
      overview: 'Core software testing principles, SDLC/STLC phases, defect lifecycle, and Agile QA practices.',
      tags: ['QA', 'Manual Testing']
    },
    {
      id: idManualFund,
      parentId: idManual,
      type: 'topic',
      title: 'Testing Fundamentals & 7 Principles',
      sortOrder: 0,
      status: 'completed',
      knowledgeStatus: 'interview_ready',
      isArchived: false,
      isFavorite: true,
      difficulty: 'Beginner',
      estimatedMinutes: 30,
      actualMinutes: 35,
      tags: ['ISTQB', 'Fundamentals'],
      docLinks: ['https://www.istqb.org/'],
      overview: 'Understand verification vs validation, QA vs QC, and the 7 foundational testing principles.',
      definition: 'Software testing is a process of evaluating a software application to detect differences between given input and expected output, ensuring quality and defect-free delivery.\n\nThe 7 Principles:\n1. Testing shows the presence of defects, not their absence.\n2. Exhaustive testing is impossible.\n3. Early testing saves time and money.\n4. Defects cluster together (Pareto principle: 80/20).\n5. Beware of the pesticide paradox.\n6. Testing is context dependent.\n7. Absence-of-errors is a fallacy.',
      whereUsed: 'Used across every sprint ceremony, test strategy planning, and risk-based test prioritization when time or environments are constrained.',
      practicalExamples: 'Applying the Pesticide Paradox: Updating regression test datasets every 3 sprints so automated & manual scripts continue catching newly introduced edge-case bugs.',
      codeSnippets: [],
      screenshots: [],
      personalNotes: 'Remember to always contrast Verification (static, building the product right) with Validation (dynamic, building the right product) in interviews.',
      interviewQAs: [
        {
          id: 'qa_man_1',
          question: 'What is the Pesticide Paradox and how do you overcome it?',
          answer: 'If the same set of tests are repeated over and over, eventually they will no longer find new defects. To overcome it, test cases must be regularly reviewed, revised, and augmented with new boundary and negative test data.',
          example: 'Adding new Unicode and SQL-like strings to login input tests every release.',
          difficulty: 'Beginner',
          confidence: 5
        }
      ],
      revisionMeta: {
        lastRevised: yesterday,
        nextRevision: getTodayKey(5),
        confidence: 5,
        intervalIndex: 2,
        history: [{ date: yesterday, confidence: 5, notes: 'Recalled all 7 principles cleanly.' }]
      }
    },
    {
      id: idManualSdlc,
      parentId: idManual,
      type: 'topic',
      title: 'SDLC & Agile Scrum Ceremonies',
      sortOrder: 1,
      status: 'completed',
      knowledgeStatus: 'understood',
      isArchived: false,
      isFavorite: false,
      difficulty: 'Beginner',
      estimatedMinutes: 40,
      actualMinutes: 40,
      tags: ['Agile', 'Scrum', 'SDLC'],
      docLinks: [],
      overview: 'Software Development Life Cycle models with deep focus on Agile Scrum, Sprint Planning, Grooming, and Retrospectives.',
      definition: 'SDLC defines structured phases: Requirement Analysis, Design, Implementation, Testing, Deployment, and Maintenance. Agile breaks this into iterative 2-week sprints delivering incremental value.',
      whereUsed: 'Daily standups, backlog refinement, sprint review demos, and defining Definition of Ready (DoR) and Definition of Done (DoD).',
      practicalExamples: 'QA participating in Backlog Refinement to add Acceptance Criteria in Gherkin (Given-When-Then) before developers start coding.',
      codeSnippets: [],
      screenshots: [],
      personalNotes: 'Shift-left testing starts right at requirement gathering.',
      interviewQAs: [],
      revisionMeta: {
        lastRevised: twoDaysAgo,
        nextRevision: today,
        confidence: 4,
        intervalIndex: 1,
        history: []
      }
    },
    {
      id: idManualStlc,
      parentId: idManual,
      type: 'topic',
      title: 'STLC & Defect Life Cycle',
      sortOrder: 2,
      status: 'in_progress',
      knowledgeStatus: 'learning',
      isArchived: false,
      isFavorite: false,
      difficulty: 'Beginner',
      estimatedMinutes: 45,
      actualMinutes: 20,
      tags: ['STLC', 'Bug Lifecycle'],
      docLinks: [],
      overview: 'End-to-end Software Testing Life Cycle phases from Requirement Analysis to Test Closure and RTM.',
      definition: 'STLC Phases:\n1. Requirement Analysis\n2. Test Planning\n3. Test Case Development\n4. Test Environment Setup\n5. Test Execution\n6. Test Cycle Closure\n\nEntry & Exit criteria govern transitions between each phase.',
      whereUsed: 'Creating Requirement Traceability Matrices (RTM) to prove 100% requirement coverage before production sign-off.',
      practicalExamples: 'Severity vs Priority: A typo on the homepage logo is High Priority / Low Severity. A crash in an obscure legacy admin screen is Low Priority / High Severity.',
      codeSnippets: [],
      screenshots: [],
      personalNotes: 'Always verify bug state transitions: New -> Assigned -> Open -> Fixed -> Retest -> Verified -> Closed.',
      interviewQAs: [
        {
          id: 'qa_stlc_1',
          question: 'Give an example of High Severity and Low Priority defect.',
          answer: 'An application crash when clicking a rarely used terms-and-conditions link in an old browser version. Technically severe (crash), but business urgency is low.',
          example: '',
          difficulty: 'Beginner',
          confidence: 4
        }
      ],
      revisionMeta: {
        lastRevised: threeDaysAgo,
        nextRevision: today,
        confidence: 3,
        intervalIndex: 1,
        history: []
      }
    },

    // 2. Playwright
    {
      id: idPlaywright,
      parentId: null,
      type: 'category',
      title: 'Playwright',
      sortOrder: 1,
      status: 'in_progress',
      knowledgeStatus: 'learning',
      isArchived: false,
      isFavorite: true,
      overview: 'Modern end-to-end web testing and browser automation framework with TypeScript.',
      tags: ['Automation', 'Playwright', 'TypeScript']
    },
    {
      id: idPwTheory,
      parentId: idPlaywright,
      type: 'category',
      title: 'Theory',
      sortOrder: 0,
      status: 'completed',
      knowledgeStatus: 'understood',
      isArchived: false,
      isFavorite: false,
      overview: 'Playwright architecture, WebSocket communication, BrowserContexts, and auto-waiting.',
      tags: ['Architecture']
    },
    {
      id: idPwIntro,
      parentId: idPwTheory,
      type: 'topic',
      title: 'Introduction & Key Capabilities',
      sortOrder: 0,
      status: 'completed',
      knowledgeStatus: 'interview_ready',
      isArchived: false,
      isFavorite: false,
      difficulty: 'Beginner',
      estimatedMinutes: 25,
      actualMinutes: 25,
      tags: ['Playwright', 'Overview'],
      docLinks: ['https://playwright.dev/docs/intro'],
      overview: 'Why Playwright outperforms legacy WebDriver tools with auto-waiting, trace viewer, and multi-browser engine support.',
      definition: 'Playwright is an open-source automation library by Microsoft supporting Chromium, Firefox, and WebKit via a single API. It features built-in auto-waiting, network interception, isolated BrowserContexts, and rich Trace Viewer debugging.',
      whereUsed: 'Cross-browser E2E regression suites, API + UI hybrid testing, and CI/CD pipelines.',
      practicalExamples: 'Running tests in parallel across isolated BrowserContexts without spinning up multiple heavy OS browser processes.',
      codeSnippets: [],
      screenshots: [],
      personalNotes: 'Unlike Selenium (HTTP JSON Wire Protocol per command), Playwright maintains a persistent WebSocket connection.',
      interviewQAs: [],
      revisionMeta: {
        lastRevised: yesterday,
        nextRevision: getTodayKey(6),
        confidence: 5,
        intervalIndex: 2,
        history: []
      }
    },
    {
      id: idPwArch,
      parentId: idPwTheory,
      type: 'topic',
      title: 'Architecture & BrowserContext Isolation',
      sortOrder: 1,
      status: 'completed',
      knowledgeStatus: 'understood',
      isArchived: false,
      isFavorite: false,
      difficulty: 'Intermediate',
      estimatedMinutes: 35,
      actualMinutes: 40,
      tags: ['WebSocket', 'CDP', 'Architecture'],
      docLinks: ['https://playwright.dev/docs/browser-contexts'],
      overview: 'Deep dive into client-server WebSocket architecture and lightweight incognito-like BrowserContexts.',
      definition: 'Playwright communicates over a single full-duplex WebSocket connection using Chrome DevTools Protocol (CDP) for Chromium and custom patched protocols for Firefox & WebKit. A BrowserContext is an isolated incognito session inside a single Browser instance.',
      whereUsed: 'Testing multi-user workflows (e.g., Admin and Customer chatting simultaneously in one test) with zero cookie/localStorage leakage.',
      practicalExamples: 'Creating two contexts: `adminContext` and `userContext` inside the same test block to verify real-time permission updates.',
      codeSnippets: [
        {
          id: 'snip_pw_ctx',
          title: 'Multi-User BrowserContext Isolation',
          language: 'TypeScript',
          description: 'Simulate two independent logged-in users in a single test.',
          code: `import { test, expect } from '@playwright/test';

test('admin and user isolated contexts', async ({ browser }) => {
  const adminContext = await browser.newContext({ storageState: 'adminAuth.json' });
  const userContext = await browser.newContext({ storageState: 'userAuth.json' });

  const adminPage = await adminContext.newPage();
  const userPage = await userContext.newPage();

  await adminPage.goto('https://app.example.com/settings');
  await userPage.goto('https://app.example.com/dashboard');

  await expect(userPage.getByRole('heading')).toBeVisible();
  await adminContext.close();
  await userContext.close();
});`
        }
      ],
      screenshots: [],
      personalNotes: 'BrowserContexts take milliseconds to create vs seconds for launching a new browser instance.',
      interviewQAs: [
        {
          id: 'qa_pw_arch_1',
          question: 'How is Playwright faster than Selenium WebDriver?',
          answer: 'Playwright uses a persistent bidirectional WebSocket connection rather than stateless HTTP requests per command, and leverages lightweight BrowserContexts instead of launching full browser processes per test.',
          example: '',
          difficulty: 'Intermediate',
          confidence: 4
        }
      ],
      revisionMeta: {
        lastRevised: twoDaysAgo,
        nextRevision: getTodayKey(3),
        confidence: 4,
        intervalIndex: 2,
        history: []
      }
    },
    {
      id: idPwPractice,
      parentId: idPlaywright,
      type: 'category',
      title: 'Practice',
      sortOrder: 1,
      status: 'in_progress',
      knowledgeStatus: 'learning',
      isArchived: false,
      isFavorite: true,
      overview: 'Hands-on implementation of Fixtures, Locators, Web-First Assertions, and Page Object Model.',
      tags: ['Hands-on', 'Code']
    },
    {
      id: idPwFixtures,
      parentId: idPwPractice,
      type: 'topic',
      title: 'Custom Fixtures & Dependency Injection',
      sortOrder: 0,
      status: 'in_progress',
      knowledgeStatus: 'needs_revision',
      isArchived: false,
      isFavorite: true,
      difficulty: 'Intermediate',
      estimatedMinutes: 50,
      actualMinutes: 35,
      tags: ['Fixtures', 'DI', 'Architecture'],
      docLinks: ['https://playwright.dev/docs/test-fixtures'],
      overview: 'Encapsulate setup and teardown logic cleanly using Playwright `test.extend()`.',
      definition: 'Test fixtures are used to establish an environment for each test, giving the test everything it needs and nothing else. Fixtures are isolated between tests, composable, and lazy-initialized on demand.',
      whereUsed: 'Injecting pre-authenticated Page Objects, seeding/cleaning API test data before and after tests, and replacing messy `beforeEach` hooks.',
      practicalExamples: 'Creating a `loginPage` and `dashboardPage` fixture so test specs receive initialized POM instances directly in their async parameter destructuring.',
      codeSnippets: [
        {
          id: 'snip_pw_fix_1',
          title: 'Playwright Custom Fixture Example',
          language: 'TypeScript',
          description: 'Extending base test with an authenticated TodoPage fixture and automatic cleanup.',
          code: `import { test as base, expect } from '@playwright/test';

type MyFixtures = {
  authenticatedPage: import('@playwright/test').Page;
};

export const test = base.extend<MyFixtures>({
  authenticatedPage: async ({ page }, use) => {
    // Setup phase before test runs
    await page.goto('https://example.com/login');
    await page.getByLabel('Email').fill('qa.lead@example.com');
    await page.getByLabel('Password').fill('Secret123!');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/dashboard/);

    // Pass fixture value to the test
    await use(page);

    // Teardown phase after test completes
    await page.evaluate(() => localStorage.clear());
  },
});

export { expect };`
        }
      ],
      screenshots: [],
      personalNotes: 'Code before `await use(...)` runs as setup; code after `await use(...)` runs as guaranteed teardown even if the test fails!',
      interviewQAs: [
        {
          id: 'qa_pw_fix_1',
          question: 'Why prefer Playwright Fixtures over beforeEach / afterEach hooks?',
          answer: 'Fixtures encapsulate setup and teardown in one place, are reusable across spec files, only execute when a test actually requests them (lazy loading), and support composable dependencies between fixtures.',
          example: 'test("checkout", async ({ cartPage, paymentApi }) => { ... })',
          difficulty: 'Intermediate',
          confidence: 3
        }
      ],
      revisionMeta: {
        lastRevised: threeDaysAgo,
        nextRevision: today,
        confidence: 3,
        intervalIndex: 1,
        history: [{ date: threeDaysAgo, confidence: 3, notes: 'Need to practice worker-scoped fixtures.' }]
      }
    },
    {
      id: idPwLocators,
      parentId: idPwPractice,
      type: 'topic',
      title: 'Resilient User-Facing Locators',
      sortOrder: 1,
      status: 'pending',
      knowledgeStatus: 'learning',
      isArchived: false,
      isFavorite: false,
      difficulty: 'Beginner',
      estimatedMinutes: 35,
      actualMinutes: 15,
      tags: ['Locators', 'Accessibility'],
      docLinks: ['https://playwright.dev/docs/locators'],
      overview: 'Mastering `getByRole`, `getByLabel`, `getByTestId`, chaining, and filtering.',
      definition: 'Locators represent a way to find element(s) on the page at any moment with built-in auto-waiting and strictness checks (throwing if >1 element matches).',
      whereUsed: 'Every UI interaction. Prioritizing ARIA roles (`getByRole`) makes tests resilient to CSS/DOM refactors while validating accessibility.',
      practicalExamples: 'Filtering a specific product card containing "Playwright Book" and clicking its inner "Add to Cart" button.',
      codeSnippets: [
        {
          id: 'snip_pw_loc_1',
          title: 'Locator Chaining & Filtering',
          language: 'TypeScript',
          description: 'Filter list items by text and interact with child button.',
          code: `import { test, expect } from '@playwright/test';

test('add specific item to cart', async ({ page }) => {
  await page.goto('https://shop.example.com');

  const productCard = page
    .getByRole('listitem')
    .filter({ hasText: 'Mechanical Keyboard' });

  await productCard.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByTestId('cart-badge')).toHaveText('1');
});`
        }
      ],
      screenshots: [],
      personalNotes: 'Avoid fragile XPath selectors. Order of priority: getByRole > getByLabel > getByPlaceholder > getByText > getByTestId.',
      interviewQAs: [],
      revisionMeta: {
        lastRevised: null,
        nextRevision: today,
        confidence: 2,
        intervalIndex: 0,
        history: []
      }
    },
    {
      id: idPwAssertions,
      parentId: idPwPractice,
      type: 'topic',
      title: 'Web-First Auto-Retrying Assertions',
      sortOrder: 2,
      status: 'pending',
      knowledgeStatus: 'not_learned',
      isArchived: false,
      isFavorite: false,
      difficulty: 'Beginner',
      estimatedMinutes: 30,
      actualMinutes: 0,
      tags: ['Assertions', 'Flakiness'],
      docLinks: ['https://playwright.dev/docs/test-assertions'],
      overview: 'Eliminate flaky tests using async web-first assertions and soft assertions.',
      definition: 'Web-first assertions (like `await expect(locator).toBeVisible()`) automatically retry until the condition is met or the timeout expires, unlike synchronous value checks.',
      whereUsed: 'Validating dynamic SPA state updates, toast notifications, API-driven tables, and multi-check form validations with `expect.soft()`.',
      practicalExamples: 'Using `expect.soft()` to validate 5 fields on a profile summary page without aborting on the first mismatch.',
      codeSnippets: [],
      screenshots: [],
      personalNotes: 'Never forget `await` before `expect(locator)`!',
      interviewQAs: [],
      revisionMeta: {
        lastRevised: null,
        nextRevision: getTodayKey(1),
        confidence: 1,
        intervalIndex: 0,
        history: []
      }
    },
    {
      id: idPwPom,
      parentId: idPwPractice,
      type: 'topic',
      title: 'Page Object Model (POM) Design',
      sortOrder: 3,
      status: 'pending',
      knowledgeStatus: 'not_learned',
      isArchived: false,
      isFavorite: false,
      difficulty: 'Intermediate',
      estimatedMinutes: 45,
      actualMinutes: 0,
      tags: ['POM', 'Design Patterns'],
      docLinks: ['https://playwright.dev/docs/pom'],
      overview: 'Structuring maintainable enterprise test suites with typed Page Object classes.',
      definition: 'Page Object Model encapsulates page locators and high-level user actions inside dedicated TypeScript classes, separating test intent from DOM structure.',
      whereUsed: 'Large multi-module enterprise frameworks where login, navigation, and checkout flows are reused across hundreds of specs.',
      practicalExamples: 'Encapsulating `readonly emailInput: Locator` and `async login(email, pass)` inside `LoginPage`.',
      codeSnippets: [],
      screenshots: [],
      personalNotes: 'Keep assertions inside test specs rather than inside Page Object action methods when possible.',
      interviewQAs: [],
      revisionMeta: {
        lastRevised: null,
        nextRevision: getTodayKey(2),
        confidence: 1,
        intervalIndex: 0,
        history: []
      }
    },
    {
      id: idPwInterview,
      parentId: idPlaywright,
      type: 'category',
      title: 'Interview Preparation',
      sortOrder: 2,
      status: 'pending',
      knowledgeStatus: 'learning',
      isArchived: false,
      isFavorite: false,
      overview: 'Scenario-based Playwright interview questions, debugging traces, and CI sharding.',
      tags: ['Interview']
    },

    // 3. Tosca
    {
      id: idTosca,
      parentId: null,
      type: 'category',
      title: 'Tosca',
      sortOrder: 2,
      status: 'in_progress',
      knowledgeStatus: 'learning',
      isArchived: false,
      isFavorite: false,
      overview: 'Tricentis Tosca model-based test automation, Modules, TestCases, TBox buffers, and API Scan.',
      tags: ['Tricentis Tosca', 'MBTA']
    },
    {
      id: idToscaFunc,
      parentId: idTosca,
      type: 'topic',
      title: 'Tosca Functions, Buffers & Dynamic Expressions',
      sortOrder: 0,
      status: 'in_progress',
      knowledgeStatus: 'learning',
      isArchived: false,
      isFavorite: true,
      difficulty: 'Intermediate',
      estimatedMinutes: 40,
      actualMinutes: 25,
      tags: ['TBox', 'Buffers', 'Expressions'],
      docLinks: [],
      overview: 'Using `{B[BufferName]}`, `{DATE}`, `{RND}`, `{MATH}`, and `{XB[DynamicBuffer]}` in TestSteps.',
      definition: 'Tosca TBox provides dynamic syntax expressions to generate runtime test data, store values into temporary memory buffers (`{B[...]}`), and extract partial dynamic strings using `{XB[...]}`.',
      whereUsed: 'Capturing generated Order IDs on screen 1 and verifying them in backend database/API steps later in the TestCase.',
      practicalExamples: 'Storing an invoice number with ActionMode `Buffer` and referencing it via `{B[InvoiceID]}`.',
      codeSnippets: [
        {
          id: 'snip_tosca_1',
          title: 'Common Tosca Dynamic Expressions Reference',
          language: 'Bash',
          description: 'Quick syntax cheat-sheet for Tosca TBox expressions.',
          code: `# Store and retrieve Buffer
{B[OrderNumber]}

# Extract dynamic substring into Buffer
Order #{XB[ExtractedOrder]} confirmed

# Dynamic Date (+7 days in dd.MM.yyyy format)
{DATE[][+7d][dd.MM.yyyy]}

# Random 6-digit number & 8-char string
{RND[6]}
{RANDOMTEXT[8]}

# Dynamic Math calculation
{MATH[{B[UnitPrice]}*{B[Qty]}]}`
        }
      ],
      screenshots: [],
      personalNotes: 'Remember the difference between ActionModes: Input, Verify, Buffer, WaitOn, Select, Constraint.',
      interviewQAs: [
        {
          id: 'qa_tosca_1',
          question: 'What is the difference between {B[...]} and {XB[...]} in Tosca?',
          answer: '{B[Name]} reads an existing buffer value, whereas {XB[Name]} dynamically parses and extracts a changing substring from a control text and saves it into the buffer during Verify.',
          example: 'Your Reference ID is {XB[RefID]}',
          difficulty: 'Intermediate',
          confidence: 4
        }
      ],
      revisionMeta: {
        lastRevised: yesterday,
        nextRevision: today,
        confidence: 3,
        intervalIndex: 1,
        history: []
      }
    },
    {
      id: idToscaApi,
      parentId: idTosca,
      type: 'topic',
      title: 'Tosca API Scan & Payload Parameterization',
      sortOrder: 1,
      status: 'pending',
      knowledgeStatus: 'not_learned',
      isArchived: false,
      isFavorite: false,
      difficulty: 'Intermediate',
      estimatedMinutes: 35,
      actualMinutes: 0,
      tags: ['API Scan', 'REST', 'JSON'],
      docLinks: [],
      overview: 'Importing Swagger/WSDL definitions in API Scan and linking payloads to TestCaseDesign.',
      definition: 'Tosca API Scan enables no-code/low-code REST and SOAP message testing, authentication header injection, and schema assertions.',
      whereUsed: 'End-to-end business process testing combining UI order creation with REST API order status verification.',
      practicalExamples: 'Exporting scanned API request/response modules into Tosca Commander and parameterizing JSON body nodes.',
      codeSnippets: [],
      screenshots: [],
      personalNotes: '',
      interviewQAs: [],
      revisionMeta: {
        lastRevised: null,
        nextRevision: getTodayKey(3),
        confidence: 1,
        intervalIndex: 0,
        history: []
      }
    },

    // 4. Python
    {
      id: idPython,
      parentId: null,
      type: 'category',
      title: 'Python for Automation',
      sortOrder: 3,
      status: 'pending',
      knowledgeStatus: 'learning',
      isArchived: false,
      isFavorite: false,
      overview: 'Python data structures, Pytest fixtures, and REST API automation with `requests`.',
      tags: ['Python', 'Pytest']
    },
    {
      id: idPyDicts,
      parentId: idPython,
      type: 'topic',
      title: 'List Comprehensions & JSON Parsing',
      sortOrder: 0,
      status: 'completed',
      knowledgeStatus: 'understood',
      isArchived: false,
      isFavorite: false,
      difficulty: 'Beginner',
      estimatedMinutes: 30,
      actualMinutes: 30,
      tags: ['Python', 'JSON'],
      docLinks: [],
      overview: 'Transforming nested API JSON responses concisely using Python comprehensions.',
      definition: 'List and dictionary comprehensions provide a concise, readable syntax to filter and transform iterables in a single expression.',
      whereUsed: 'Validating API payload arrays, extracting IDs from JSON responses, and building test data fixtures.',
      practicalExamples: 'Extracting all active user emails from a paginated `/users` JSON response.',
      codeSnippets: [
        {
          id: 'snip_py_1',
          title: 'Filter Active Users from API Payload',
          language: 'Python',
          description: 'Extract active admin emails from nested JSON list.',
          code: `response_data = [
    {"id": 1, "email": "alice@test.com", "active": True, "role": "admin"},
    {"id": 2, "email": "bob@test.com", "active": False, "role": "admin"},
    {"id": 3, "email": "cara@test.com", "active": True, "role": "user"},
]

active_admins = [
    user["email"]
    for user in response_data
    if user["active"] and user["role"] == "admin"
]
print(active_admins)  # ['alice@test.com']`
        }
      ],
      screenshots: [],
      personalNotes: 'Keep comprehensions readable; if there are more than 2 conditions, use a standard `for` loop.',
      interviewQAs: [],
      revisionMeta: {
        lastRevised: twoDaysAgo,
        nextRevision: getTodayKey(4),
        confidence: 4,
        intervalIndex: 2,
        history: []
      }
    }
  ];

  // Today's selected tasks
  const dailyTasksByDate = {
    [today]: [
      {
        id: 'dt_1',
        nodeId: idManualStlc,
        customTitle: null,
        priority: 'high',
        estimatedMinutes: 45,
        deadline: '11:30 AM',
        status: 'completed',
        sortOrder: 0
      },
      {
        id: 'dt_2',
        nodeId: idPwFixtures,
        customTitle: null,
        priority: 'high',
        estimatedMinutes: 50,
        deadline: '02:00 PM',
        status: 'in_progress',
        sortOrder: 1
      },
      {
        id: 'dt_3',
        nodeId: idPwLocators,
        customTitle: null,
        priority: 'medium',
        estimatedMinutes: 35,
        deadline: '05:00 PM',
        status: 'pending',
        sortOrder: 2
      },
      {
        id: 'dt_4',
        nodeId: idToscaFunc,
        customTitle: null,
        priority: 'medium',
        estimatedMinutes: 40,
        deadline: '07:30 PM',
        status: 'pending',
        sortOrder: 3
      }
    ]
  };

  // Daily Habits & Recurring Routines
  const routines = [
    {
      id: 'rout_1',
      title: 'Practice Playwright Automation (1 Spec)',
      schedule: 'daily',
      type: 'positive',
      streak: 6,
      completedDates: [getTodayKey(-6), getTodayKey(-5), getTodayKey(-4), threeDaysAgo, twoDaysAgo, yesterday]
    },
    {
      id: 'rout_2',
      title: 'Apply to 3 Targeted QA Automation Roles',
      schedule: 'weekdays',
      type: 'positive',
      streak: 4,
      completedDates: [getTodayKey(-4), threeDaysAgo, twoDaysAgo, yesterday, today]
    },
    {
      id: 'rout_3',
      title: 'Read Technical Documentation (20 mins)',
      schedule: 'daily',
      type: 'positive',
      streak: 9,
      completedDates: [getTodayKey(-5), getTodayKey(-4), threeDaysAgo, twoDaysAgo, yesterday, today]
    },
    {
      id: 'rout_4',
      title: '30 Mins Exercise & Mobility',
      schedule: 'daily',
      type: 'positive',
      streak: 3,
      completedDates: [threeDaysAgo, twoDaysAgo, yesterday]
    },
    {
      id: 'rout_5',
      title: 'Zero Doomscrolling Before Deep Study',
      schedule: 'daily',
      type: 'negative',
      streak: 5,
      completedDates: [getTodayKey(-5), getTodayKey(-4), threeDaysAgo, twoDaysAgo, yesterday]
    }
  ];

  // Study sessions log for analytics
  const studySessions = [
    { id: 'ss_1', date: getTodayKey(-6), nodeId: idManualFund, minutes: 55 },
    { id: 'ss_2', date: getTodayKey(-5), nodeId: idPwIntro, minutes: 70 },
    { id: 'ss_3', date: getTodayKey(-4), nodeId: idPwArch, minutes: 65 },
    { id: 'ss_4', date: threeDaysAgo, nodeId: idManualStlc, minutes: 45 },
    { id: 'ss_5', date: twoDaysAgo, nodeId: idPyDicts, minutes: 80 },
    { id: 'ss_6', date: yesterday, nodeId: idToscaFunc, minutes: 90 },
    { id: 'ss_7', date: today, nodeId: idPwFixtures, minutes: 45 }
  ];

  return {
    nodes,
    dailyTasksByDate,
    routines,
    studySessions,
    settings: {
      darkMode: false,
      pomodoroMinutes: 25,
      revisionIntervals: [1, 2, 7, 15, 30],
      userName: 'Alex Rivera',
      targetRole: 'SDET / QA Automation Engineer'
    }
  };
};

// ============================================================================
// DYNAMIC HIERARCHICAL NUMBERING & TREE ENGINE
// ============================================================================

/**
 * Computes hierarchical numbers (1, 1.1, 1.1.2, etc.) dynamically from parentId and sortOrder.
 * Never relies on hardcoded numbers stored in titles.
 */
const buildHierarchyMaps = (nodes) => {
  const byId = new Map();
  const childrenMap = new Map();

  nodes.forEach((node) => {
    byId.set(node.id, node);
    const pid = node.parentId || 'ROOT';
    if (!childrenMap.has(pid)) childrenMap.set(pid, []);
    childrenMap.get(pid).push(node);
  });

  // Sort every sibling group by sortOrder
  childrenMap.forEach((list) => {
    list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  });

  const numberMap = new Map();
  const depthMap = new Map();
  const breadcrumbMap = new Map();
  const flatOrdered = [];

  const traverse = (parentId, prefix, depth, pathNames) => {
    const children = childrenMap.get(parentId) || [];
    children.forEach((node, index) => {
      const num = prefix ? `${prefix}.${index + 1}` : `${index + 1}`;
      numberMap.set(node.id, num);
      depthMap.set(node.id, depth);
      const currentPath = [...pathNames, node.title];
      breadcrumbMap.set(node.id, currentPath);
      flatOrdered.push(node);
      traverse(node.id, num, depth + 1, currentPath);
    });
  };

  traverse('ROOT', '', 0, []);

  return { byId, childrenMap, numberMap, depthMap, breadcrumbMap, flatOrdered };
};

/**
 * Collects a node and all of its descendants in exact hierarchical order.
 */
const getSubtreeNodes = (rootId, childrenMap, byId, includeArchived = false) => {
  const result = [];
  const root = byId.get(rootId);
  if (!root) return result;

  const walk = (node) => {
    if (!includeArchived && node.isArchived) return;
    result.push(node);
    const kids = childrenMap.get(node.id) || [];
    kids.forEach(walk);
  };

  walk(root);
  return result;
};

/**
 * Checks if `potentialDescendantId` is inside `ancestorId`'s subtree to prevent circular nesting.
 */
const isDescendantOf = (potentialDescendantId, ancestorId, byId) => {
  let curr = byId.get(potentialDescendantId);
  const visited = new Set();
  while (curr && curr.parentId) {
    if (visited.has(curr.id)) break;
    visited.add(curr.id);
    if (curr.parentId === ancestorId) return true;
    curr = byId.get(curr.parentId);
  }
  return false;
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  const [appState, setAppState] = useState(createSeedData);
  const [authUser, setAuthUser] = useState(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [loadedUserId, setLoadedUserId] = useState(null);
  const [dataError, setDataError] = useState('');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [syncStatus, setSyncStatus] = useState('synced');
  const [syncError, setSyncError] = useState('');
  const [syncRetry, setSyncRetry] = useState(0);
  const [authError, setAuthError] = useState('');
  const activeUserIdRef = useRef(null);
  const syncQueueRef = useRef(Promise.resolve());
  const [timerSeconds, setTimerSeconds] = useState((appState.settings.pomodoroMinutes || 25) * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerTopicId, setTimerTopicId] = useState('top_pw_fixtures');
  const [timerElapsedForLog, setTimerElapsedForLog] = useState(0);
  const authenticatedUserId = authUser?.id;
  const authenticatedUserName = authUser?.user_metadata?.full_name;

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    let active = true;
    let authEventReceived = false;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventReceived = true;
      if (!active) return;
      activeUserIdRef.current = session?.user?.id || null;
      setAuthError('');
      setLoadedUserId(null);
      setDataError('');
      setTimerRunning(false);
      setAuthUser(session?.user || null);
      setAuthReady(true);
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setAuthError(error.message);
      if (!authEventReceived) {
        activeUserIdRef.current = data.session?.user?.id || null;
        setAuthUser(data.session?.user || null);
      }
      setAuthReady(true);
    }).catch((error) => {
      if (!active) return;
      activeUserIdRef.current = null;
      setAuthError(error.message || 'Could not check your Supabase session.');
      setAuthReady(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authenticatedUserId || !supabase) return undefined;

    let active = true;
    const userId = authenticatedUserId;

    const loadUserData = async () => {
      try {
        const { data, error } = await supabase
          .from('user_learning_data')
          .select('app_state')
          .eq('user_id', userId)
          .maybeSingle();

        if (error) throw error;

        let state = data?.app_state;
        if (data && !isValidAppState(state)) {
          throw new Error('Your saved learning data has an unexpected format.');
        }

        if (!data) {
          const userCacheKey = `${STORAGE_KEY}:${userId}`;
          const cachedState = readStoredAppState(userCacheKey);
          const legacyAlreadyMigrated = localStorage.getItem(LEGACY_MIGRATION_KEY) === 'true';
          const legacyState = legacyAlreadyMigrated ? null : readStoredAppState(STORAGE_KEY);
          state = cachedState || legacyState || createSeedData();

          if (!cachedState && !legacyState && authenticatedUserName) {
            state = {
              ...state,
              settings: { ...state.settings, userName: authenticatedUserName }
            };
          }

          const { error: saveError } = await supabase
            .from('user_learning_data')
            .upsert({ user_id: userId, app_state: state, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
          if (saveError) throw saveError;
        }

        if (!active) return;
        try {
          localStorage.setItem(LEGACY_MIGRATION_KEY, 'true');
        } catch (storageError) {
          console.error('Could not mark local learning data as migrated:', storageError);
        }
        try {
          localStorage.setItem(`${STORAGE_KEY}:${userId}`, JSON.stringify(state));
        } catch (storageError) {
          console.error('Could not cache this account’s learning data locally:', storageError);
        }
        setAppState(state);
        setLoadedUserId(userId);
        setSyncStatus('synced');
        setSyncError('');
      } catch (error) {
        if (!active) return;
        console.error('Failed to load account learning data:', error);
        setDataError(error.message || 'Could not load your learning data.');
      }
    };

    loadUserData();
    return () => {
      active = false;
    };
  }, [authenticatedUserId, authenticatedUserName, loadAttempt]);

  useEffect(() => {
    if (!authenticatedUserId || !supabase || loadedUserId !== authenticatedUserId) return undefined;

    const userId = authenticatedUserId;
    try {
      localStorage.setItem(`${STORAGE_KEY}:${userId}`, JSON.stringify(appState));
    } catch (error) {
      console.error('Failed to cache learning data locally:', error);
    }

    const timeoutId = setTimeout(async () => {
      if (activeUserIdRef.current === userId) setSyncStatus('saving');
      const save = syncQueueRef.current.then(async () => {
        if (activeUserIdRef.current !== userId) return;
        const { error } = await supabase
          .from('user_learning_data')
          .upsert({ user_id: userId, app_state: appState, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
        if (activeUserIdRef.current !== userId) return;
        if (error) throw error;
        setSyncStatus('synced');
        setSyncError('');
      });
      syncQueueRef.current = save.catch((error) => {
        console.error('Failed to sync learning data to Supabase:', error);
        if (activeUserIdRef.current === userId) {
          setSyncStatus('error');
          setSyncError(error.message || 'Unknown Supabase sync error.');
        }
      });
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [appState, authenticatedUserId, loadedUserId, syncRetry]);

  // Apply Dark Mode class to document root
  useEffect(() => {
    const root = document.documentElement;
    if (appState.settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [appState.settings.darkMode]);

  // Navigation & Global UI State
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard | library | repository | revision | analytics | export
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState('top_pw_fixtures');
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToastMessage({ msg, type, id: Date.now() });
    setTimeout(() => {
      setToastMessage((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3000);
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      showToast(`Could not sign out: ${error.message}`, 'error');
      return;
    }
    setTimerRunning(false);
  };

  // Pomodoro Interval Effect
  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          const minsLogged = Math.max(1, Math.round((timerElapsedForLog + 1) / 60));
          logStudyMinutes(timerTopicId, minsLogged);
          setTimerElapsedForLog(0);
          showToast(`Pomodoro complete! Logged ${minsLogged} mins of study.`);
          return (appState.settings.pomodoroMinutes || 25) * 60;
        }
        return prev - 1;
      });
      setTimerElapsedForLog((e) => e + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, timerTopicId, timerElapsedForLog, appState.settings.pomodoroMinutes]);

  const logStudyMinutes = (nodeId, minutes) => {
    if (!minutes || minutes <= 0) return;
    const today = getTodayKey(0);
    setAppState((prev) => {
      const updatedNodes = prev.nodes.map((n) =>
        n.id === nodeId ? { ...n, actualMinutes: (n.actualMinutes || 0) + minutes } : n
      );
      const newSession = {
        id: generateId(),
        date: today,
        nodeId: nodeId || null,
        minutes
      };
      return {
        ...prev,
        nodes: updatedNodes,
        studySessions: [...prev.studySessions, newSession]
      };
    });
  };

  // Build dynamic hierarchy maps whenever nodes change
  const hierarchy = useMemo(() => buildHierarchyMaps(appState.nodes), [appState.nodes]);

  // Ensure selectedTopicId points to a valid topic
  useEffect(() => {
    if (!hierarchy.byId.has(selectedTopicId)) {
      const firstTopic = hierarchy.flatOrdered.find((n) => n.type === 'topic') || hierarchy.flatOrdered[0];
      if (firstTopic) setSelectedTopicId(firstTopic.id);
    }
  }, [hierarchy, selectedTopicId]);

  const openTopicInRepository = (topicId) => {
    setSelectedTopicId(topicId);
    setActiveTab('repository');
  };

  // ==========================================================================
  // CORE CRUD & TREE OPERATIONS
  // ==========================================================================

  const addNode = ({ parentId = null, type = 'topic', title, overview = '', difficulty = 'Beginner', estimatedMinutes = 30 }) => {
    const cleanTitle = title.trim();
    if (!cleanTitle) return null;
    const siblings = hierarchy.childrenMap.get(parentId || 'ROOT') || [];
    const maxOrder = siblings.reduce((max, s) => Math.max(max, s.sortOrder ?? 0), -1);

    const newNode = {
      id: generateId(),
      parentId: parentId || null,
      type,
      title: cleanTitle,
      sortOrder: maxOrder + 1,
      status: 'pending',
      knowledgeStatus: 'not_learned',
      isArchived: false,
      isFavorite: false,
      difficulty,
      estimatedMinutes: Number(estimatedMinutes) || 30,
      actualMinutes: 0,
      tags: [],
      docLinks: [],
      overview,
      definition: '',
      whereUsed: '',
      practicalExamples: '',
      codeSnippets: [],
      screenshots: [],
      personalNotes: '',
      interviewQAs: [],
      revisionMeta: {
        lastRevised: null,
        nextRevision: getTodayKey(1),
        confidence: 1,
        intervalIndex: 0,
        history: []
      }
    };

    setAppState((prev) => ({
      ...prev,
      nodes: [...prev.nodes, newNode]
    }));
    showToast(`Added ${type === 'category' ? 'folder' : 'topic'}: "${cleanTitle}"`);
    return newNode;
  };

  const bulkAddTopics = (parentId, titlesList) => {
    if (!titlesList.length) return;
    const siblings = hierarchy.childrenMap.get(parentId || 'ROOT') || [];
    let nextOrder = siblings.reduce((max, s) => Math.max(max, s.sortOrder ?? 0), -1) + 1;

    const createdNodes = titlesList.map((rawTitle) => {
      const node = {
        id: generateId(),
        parentId: parentId || null,
        type: 'topic',
        title: rawTitle.trim(),
        sortOrder: nextOrder++,
        status: 'pending',
        knowledgeStatus: 'not_learned',
        isArchived: false,
        isFavorite: false,
        difficulty: 'Beginner',
        estimatedMinutes: 30,
        actualMinutes: 0,
        tags: [],
        docLinks: [],
        overview: '',
        definition: '',
        whereUsed: '',
        practicalExamples: '',
        codeSnippets: [],
        screenshots: [],
        personalNotes: '',
        interviewQAs: [],
        revisionMeta: {
          lastRevised: null,
          nextRevision: getTodayKey(1),
          confidence: 1,
          intervalIndex: 0,
          history: []
        }
      };
      return node;
    });

    setAppState((prev) => ({
      ...prev,
      nodes: [...prev.nodes, ...createdNodes]
    }));
    showToast(`Created ${createdNodes.length} topics with automatic numbering!`);
  };

  const updateNode = (nodeId, patch) => {
    setAppState((prev) => {
      const updatedNodes = prev.nodes.map((n) => (n.id === nodeId ? { ...n, ...patch } : n));
      // If status changed, synchronize with today's daily task if linked
      let updatedDaily = prev.dailyTasksByDate;
      if (patch.status) {
        const today = getTodayKey(0);
        const list = prev.dailyTasksByDate[today];
        if (list) {
          updatedDaily = {
            ...prev.dailyTasksByDate,
            [today]: list.map((dt) => (dt.nodeId === nodeId ? { ...dt, status: patch.status } : dt))
          };
        }
      }
      return {
        ...prev,
        nodes: updatedNodes,
        dailyTasksByDate: updatedDaily
      };
    });
  };

  const deleteNodeRecursive = (nodeId) => {
    const toDelete = new Set(getSubtreeNodes(nodeId, hierarchy.childrenMap, hierarchy.byId, true).map((n) => n.id));
    setAppState((prev) => {
      const remainingNodes = prev.nodes.filter((n) => !toDelete.has(n.id));
      const cleanedDaily = {};
      Object.entries(prev.dailyTasksByDate).forEach(([date, tasks]) => {
        cleanedDaily[date] = tasks.filter((t) => !t.nodeId || !toDelete.has(t.nodeId));
      });
      return {
        ...prev,
        nodes: remainingNodes,
        dailyTasksByDate: cleanedDaily
      };
    });
    showToast('Deleted item and its nested contents.');
  };

  /**
   * Reorders or reparents a node cleanly while normalizing sortOrder for affected siblings.
   * position: 'before' | 'after' | 'inside'
   */
  const moveOrReorderNode = (draggedId, targetId, position = 'before') => {
    if (!draggedId || !targetId || draggedId === targetId) return;
    const draggedNode = hierarchy.byId.get(draggedId);
    const targetNode = hierarchy.byId.get(targetId);
    if (!draggedNode || !targetNode) return;

    // Prevent dropping a folder inside its own descendant
    if (isDescendantOf(targetId, draggedId, hierarchy.byId)) {
      showToast('Cannot move a folder inside its own subfolder.', 'error');
      return;
    }

    setAppState((prev) => {
      const newParentId = position === 'inside' ? targetNode.id : targetNode.parentId || null;

      // Get current siblings of destination parent (excluding draggedId)
      const destSiblings = prev.nodes
        .filter((n) => (n.parentId || null) === newParentId && n.id !== draggedId)
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

      let insertIndex = destSiblings.length;
      if (position === 'before' || position === 'after') {
        const targetIdx = destSiblings.findIndex((s) => s.id === targetId);
        if (targetIdx !== -1) {
          insertIndex = position === 'before' ? targetIdx : targetIdx + 1;
        }
      }

      const updatedDragged = { ...draggedNode, parentId: newParentId };
      destSiblings.splice(insertIndex, 0, updatedDragged);

      // Reassign clean sequential sortOrder values
      const orderUpdates = new Map();
      destSiblings.forEach((item, idx) => {
        orderUpdates.set(item.id, { parentId: newParentId, sortOrder: idx });
      });

      const nextNodes = prev.nodes.map((n) => {
        if (orderUpdates.has(n.id)) {
          return { ...n, ...orderUpdates.get(n.id) };
        }
        return n;
      });

      return { ...prev, nodes: nextNodes };
    });
  };

  // ==========================================================================
  // DAILY WORKSPACE & ROUTINE OPERATIONS
  // ==========================================================================

  const todayKey = getTodayKey(0);
  const todaysTasks = useMemo(() => {
    const list = appState.dailyTasksByDate[todayKey] || [];
    return [...list].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }, [appState.dailyTasksByDate, todayKey]);

  const addTaskToToday = (nodeId, options = {}) => {
    const existing = todaysTasks.find((t) => t.nodeId === nodeId && nodeId !== null);
    if (existing) {
      showToast('This topic is already in Today’s Workspace.', 'error');
      return false;
    }
    const node = nodeId ? hierarchy.byId.get(nodeId) : null;
    const newTask = {
      id: generateId(),
      nodeId: nodeId || null,
      customTitle: options.customTitle || null,
      priority: options.priority || 'medium',
      estimatedMinutes: options.estimatedMinutes || node?.estimatedMinutes || 30,
      deadline: options.deadline || '',
      status: node?.status === 'completed' ? 'completed' : 'pending',
      sortOrder: todaysTasks.length
    };

    setAppState((prev) => ({
      ...prev,
      dailyTasksByDate: {
        ...prev.dailyTasksByDate,
        [todayKey]: [...(prev.dailyTasksByDate[todayKey] || []), newTask]
      }
    }));
    showToast(`Added "${node ? node.title : newTask.customTitle}" to Today`);
    return true;
  };

  const updateDailyTask = (taskId, patch) => {
    setAppState((prev) => {
      const currentList = prev.dailyTasksByDate[todayKey] || [];
      let linkedNodeId = null;
      const nextList = currentList.map((t) => {
        if (t.id === taskId) {
          linkedNodeId = t.nodeId;
          return { ...t, ...patch };
        }
        return t;
      });

      // Sync completion/progress status back to Master Library topic
      let nextNodes = prev.nodes;
      if (patch.status && linkedNodeId) {
        nextNodes = prev.nodes.map((n) => (n.id === linkedNodeId ? { ...n, status: patch.status } : n));
      }

      return {
        ...prev,
        nodes: nextNodes,
        dailyTasksByDate: {
          ...prev.dailyTasksByDate,
          [todayKey]: nextList
        }
      };
    });
  };

  const removeDailyTask = (taskId) => {
    setAppState((prev) => ({
      ...prev,
      dailyTasksByDate: {
        ...prev.dailyTasksByDate,
        [todayKey]: (prev.dailyTasksByDate[todayKey] || []).filter((t) => t.id !== taskId)
      }
    }));
    showToast('Removed from Today (kept safely in Master Library).');
  };

  const carryForwardTask = (task) => {
    const tomorrowKey = getTodayKey(1);
    setAppState((prev) => {
      const tomorrowList = prev.dailyTasksByDate[tomorrowKey] || [];
      const alreadyThere = task.nodeId && tomorrowList.some((t) => t.nodeId === task.nodeId);
      const nextTomorrow = alreadyThere
        ? tomorrowList
        : [...tomorrowList, { ...task, id: generateId(), status: 'pending', sortOrder: tomorrowList.length }];
      return {
        ...prev,
        dailyTasksByDate: {
          ...prev.dailyTasksByDate,
          [todayKey]: (prev.dailyTasksByDate[todayKey] || []).filter((t) => t.id !== task.id),
          [tomorrowKey]: nextTomorrow
        }
      };
    });
    showToast('Carried task forward to Tomorrow.');
  };

  const reorderDailyTasks = (fromIdx, toIdx) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || toIdx >= todaysTasks.length) return;
    const copy = [...todaysTasks];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    const reindexed = copy.map((t, i) => ({ ...t, sortOrder: i }));
    setAppState((prev) => ({
      ...prev,
      dailyTasksByDate: {
        ...prev.dailyTasksByDate,
        [todayKey]: reindexed
      }
    }));
  };

  const toggleRoutineToday = (routineId) => {
    setAppState((prev) => ({
      ...prev,
      routines: prev.routines.map((r) => {
        if (r.id !== routineId) return r;
        const doneToday = r.completedDates.includes(todayKey);
        const nextDates = doneToday
          ? r.completedDates.filter((d) => d !== todayKey)
          : [...r.completedDates, todayKey];
        const nextStreak = doneToday ? Math.max(0, r.streak - 1) : r.streak + 1;
        return { ...r, completedDates: nextDates, streak: nextStreak };
      })
    }));
  };

  const addRoutine = ({ title, schedule = 'daily', type = 'positive' }) => {
    if (!title.trim()) return;
    const newRoutine = {
      id: generateId(),
      title: title.trim(),
      schedule,
      type,
      streak: 0,
      completedDates: []
    };
    setAppState((prev) => ({
      ...prev,
      routines: [...prev.routines, newRoutine]
    }));
    showToast('Added new daily routine!');
  };

  const deleteRoutine = (routineId) => {
    setAppState((prev) => ({
      ...prev,
      routines: prev.routines.filter((r) => r.id !== routineId)
    }));
    showToast('Routine removed.');
  };

  // ==========================================================================
  // LIVE ANALYTICS & METRICS COMPUTATIONS
  // ==========================================================================

  const metrics = useMemo(() => {
    // Leaf topics only (unless a category has no children and is configured, we count type === 'topic')
    const activeTopics = appState.nodes.filter((n) => n.type === 'topic' && !n.isArchived);
    const totalTopics = activeTopics.length;
    const completedTopics = activeTopics.filter((t) => t.status === 'completed').length;
    const inProgressTopics = activeTopics.filter((t) => t.status === 'in_progress').length;
    const pendingTopics = activeTopics.filter((t) => t.status === 'pending').length;
    const interviewReadyTopics = activeTopics.filter((t) => t.knowledgeStatus === 'interview_ready').length;
    const needsRevisionTopics = activeTopics.filter(
      (t) => t.knowledgeStatus === 'needs_revision' || (t.revisionMeta?.nextRevision && t.revisionMeta.nextRevision <= todayKey)
    );

    // Today's workspace stats
    const todayTotal = todaysTasks.length;
    const todayCompleted = todaysTasks.filter((t) => t.status === 'completed').length;
    const todayInProgress = todaysTasks.filter((t) => t.status === 'in_progress').length;
    const todayPending = todaysTasks.filter((t) => t.status === 'pending').length;
    const todayPct = todayTotal > 0 ? Math.round((todayCompleted / todayTotal) * 100) : 0;

    // Active habits due today
    const dayOfWeek = new Date().getDay(); // 0 = Sun, 6 = Sat
    const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;
    const dueRoutines = appState.routines.filter((r) => r.schedule === 'daily' || (r.schedule === 'weekdays' && isWeekday));
    const completedRoutinesToday = dueRoutines.filter((r) => r.completedDates.includes(todayKey)).length;

    // Streak calculation from study sessions or habit completions
    const activeDates = new Set([
      ...appState.studySessions.map((s) => s.date),
      ...appState.routines.flatMap((r) => r.completedDates)
    ]);
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const k = getTodayKey(-i);
      if (activeDates.has(k)) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }

    // Root Module Breakdown
    const rootCategories = (hierarchy.childrenMap.get('ROOT') || []).filter((n) => !n.isArchived);
    const moduleStats = rootCategories.map((mod) => {
      const subtree = getSubtreeNodes(mod.id, hierarchy.childrenMap, hierarchy.byId, false);
      const topics = subtree.filter((n) => n.type === 'topic');
      const done = topics.filter((t) => t.status === 'completed').length;
      const inProg = topics.filter((t) => t.status === 'in_progress').length;
      const pend = topics.filter((t) => t.status === 'pending').length;
      const ready = topics.filter((t) => t.knowledgeStatus === 'interview_ready').length;
      const pct = topics.length > 0 ? Math.round((done / topics.length) * 100) : 0;
      return {
        id: mod.id,
        number: hierarchy.numberMap.get(mod.id),
        title: mod.title,
        total: topics.length,
        completed: done,
        inProgress: inProg,
        pending: pend,
        interviewReady: ready,
        pct
      };
    });

    // Weekly Study Minutes (last 7 days)
    const last7Days = Array.from({ length: 7 }, (_, idx) => {
      const dateStr = getTodayKey(idx - 6);
      const mins = appState.studySessions
        .filter((s) => s.date === dateStr)
        .reduce((acc, s) => acc + (s.minutes || 0), 0);
      const d = new Date(dateStr + 'T00:00:00');
      return {
        date: dateStr,
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        minutes: mins
      };
    });

    const weeklyTotalMinutes = last7Days.reduce((acc, d) => acc + d.minutes, 0);

    return {
      totalTopics,
      completedTopics,
      inProgressTopics,
      pendingTopics,
      interviewReadyTopics,
      needsRevisionTopics,
      todayTotal,
      todayCompleted,
      todayInProgress,
      todayPending,
      todayPct,
      dueRoutines,
      completedRoutinesToday,
      streak,
      moduleStats,
      last7Days,
      weeklyTotalMinutes
    };
  }, [appState, hierarchy, todaysTasks, todayKey]);

  // ==========================================================================
  // GLOBAL SEARCH RESULTS
  // ==========================================================================

  const globalSearchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    return hierarchy.flatOrdered
      .filter((node) => {
        if (node.isArchived) return false;
        const inTitle = node.title.toLowerCase().includes(q);
        const inOverview = (node.overview || '').toLowerCase().includes(q);
        const inDef = (node.definition || '').toLowerCase().includes(q);
        const inNotes = (node.personalNotes || '').toLowerCase().includes(q);
        const inTags = (node.tags || []).some((t) => t.toLowerCase().includes(q));
        const inSnippets = (node.codeSnippets || []).some((s) => s.title.toLowerCase().includes(q));
        const inQAs = (node.interviewQAs || []).some((qa) => qa.question.toLowerCase().includes(q));
        return inTitle || inOverview || inDef || inNotes || inTags || inSnippets || inQAs;
      })
      .slice(0, 20);
  }, [globalQuery, hierarchy]);

  // ==========================================================================
  // NAVIGATION ITEMS
  // ==========================================================================

  const navItems = [
    { id: 'dashboard', label: 'Today', fullLabel: 'Dashboard / Today', icon: LayoutDashboard },
    { id: 'library', label: 'Library', fullLabel: 'Master Library', icon: FolderTree },
    { id: 'repository', label: 'Notes', fullLabel: 'Knowledge Repo', icon: BookOpen },
    {
      id: 'revision',
      label: 'Revise',
      fullLabel: 'Revision Centre',
      icon: BrainCircuit,
      badge: metrics.needsRevisionTopics.length || null
    },
    { id: 'analytics', label: 'Stats', fullLabel: 'Analytics', icon: BarChart3 },
    { id: 'export', label: 'PDF Book', fullLabel: 'PDF Export Centre', icon: Printer }
  ];

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-200 flex items-center justify-center">
        <p className="text-sm text-slate-400">Connecting to your account…</p>
      </div>
    );
  }

  if (!authUser) {
    return <AuthScreen initialError={authError} />;
  }

  if (loadedUserId !== authUser.id) {
    if (dataError) {
      return (
        <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
          <section className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h1 className="text-lg font-bold">Could not load your learning workspace</h1>
            <p className="mt-2 text-sm text-slate-400">{dataError}</p>
            <p className="mt-3 text-sm text-slate-400">
              Confirm the user_learning_data table and its row-level security policies are installed using the project migration.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setDataError('');
                  setLoadAttempt((attempt) => attempt + 1);
                }}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                Retry
              </button>
              <button
                onClick={handleSignOut}
                className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-slate-800"
              >
                Sign out
              </button>
            </div>
          </section>
        </main>
      );
    }

    return (
      <div className="min-h-screen bg-slate-950 text-slate-200 flex items-center justify-center">
        <p className="text-sm text-slate-400">Loading your learning workspace…</p>
      </div>
    );
  }

  const accountName = authUser.user_metadata?.full_name || authUser.email || 'Learner';
  const profileInitial = (accountName || authUser.email || 'U').charAt(0).toUpperCase();
  const syncLabel = syncStatus === 'saving' ? 'Saving changes…' : syncStatus === 'error' ? 'Cloud sync failed' : 'All changes synced';

  return (
    <div className="min-h-screen bg-slate-50/90 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col md:flex-row transition-colors duration-200 selection:bg-indigo-100 selection:text-indigo-900">
      {/* ====================================================================
          DESKTOP COLLAPSIBLE SIDEBAR
      ==================================================================== */}
      <aside
        className={`hidden md:flex flex-col border-r border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 h-screen z-30 transition-all duration-200 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-sm shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            {!sidebarCollapsed && (
              <div className="truncate">
                <h1 className="font-bold text-base tracking-tight text-slate-900 dark:text-white">Kinetix LMS</h1>
                <p className="text-[11px] font-medium text-slate-400 truncate">Personal Learning OS</p>
              </div>
            )}
          </div>
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            <ChevronRight className={`w-4 h-4 transition-transform ${sidebarCollapsed ? '' : 'rotate-180'}`} />
          </button>
        </div>

        {/* Global Search Trigger */}
        <div className="px-3 pt-4 pb-2">
          <button
            onClick={() => setGlobalSearchOpen(true)}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 text-sm transition"
          >
            <Search className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && (
              <>
                <span className="flex-1 text-left truncate">Search library...</span>
                <kbd className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white dark:bg-slate-700 text-slate-400 border border-slate-200 dark:border-slate-600">
                  /
                </kbd>
              </>
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-indigo-600 dark:text-indigo-400' : ''}`} />
                {!sidebarCollapsed && <span className="flex-1 text-left truncate">{item.fullLabel}</span>}
                {!sidebarCollapsed && item.badge ? (
                  <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Mini Pomodoro Timer Card in Sidebar */}
        {!sidebarCollapsed && (
          <div className="mx-3 mb-3 p-3.5 rounded-2xl bg-gradient-to-br from-indigo-50/90 to-violet-50/90 dark:from-indigo-950/40 dark:to-violet-950/40 border border-indigo-100 dark:border-indigo-900/60">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Focus Timer
              </span>
              <span className="text-base font-mono font-bold text-slate-800 dark:text-slate-100">
                {formatTimer(timerSeconds)}
              </span>
            </div>
            <select
              value={timerTopicId}
              onChange={(e) => setTimerTopicId(e.target.value)}
              className="w-full text-xs bg-white/90 dark:bg-slate-900 border border-indigo-100 dark:border-slate-700 rounded-lg px-2 py-1.5 mb-2 text-slate-700 dark:text-slate-300 truncate"
            >
              {hierarchy.flatOrdered
                .filter((n) => n.type === 'topic' && !n.isArchived)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {hierarchy.numberMap.get(t.id)} {t.title}
                  </option>
                ))}
            </select>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setTimerRunning(!timerRunning)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 text-white transition ${
                  timerRunning ? 'bg-amber-500 hover:bg-amber-600' : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {timerRunning ? 'Pause' : 'Start'}
              </button>
              <button
                onClick={() => {
                  if (timerElapsedForLog >= 60) {
                    logStudyMinutes(timerTopicId, Math.round(timerElapsedForLog / 60));
                    showToast(`Logged ${Math.round(timerElapsedForLog / 60)}m session!`);
                  }
                  setTimerRunning(false);
                  setTimerElapsedForLog(0);
                  setTimerSeconds((appState.settings.pomodoroMinutes || 25) * 60);
                }}
                className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50"
                title="Reset & Log Elapsed"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        <div className="px-4 pt-3 flex items-center justify-between gap-2">
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-700 dark:text-slate-200">{accountName}</p>
              <p className="truncate text-[10px] text-slate-400">{authUser.email}</p>
            </div>
          )}
          <span
            title={syncLabel}
            className={`h-2 w-2 shrink-0 rounded-full ${syncStatus === 'error' ? 'bg-rose-500' : syncStatus === 'saving' ? 'bg-amber-400' : 'bg-emerald-500'}`}
          />
        </div>

        {/* Footer Settings & Theme Toggle */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => setSettingsOpen(true)}
              className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <Settings className="w-4 h-4" />
              {!sidebarCollapsed && <span>Backup & Settings</span>}
            </button>
            <button
              onClick={() =>
                setAppState((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, darkMode: !prev.settings.darkMode }
                }))
              }
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Toggle Dark Mode"
            >
              {appState.settings.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-rose-900 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
            title="Sign out of your account"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
            {!sidebarCollapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      {/* ====================================================================
          MOBILE TOP HEADER BAR
      ==================================================================== */}
      <header className="md:hidden sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-sm tracking-tight block leading-none">Kinetix LMS</span>
            <span className="text-[10px] text-slate-400 font-medium">
              {navItems.find((n) => n.id === activeTab)?.fullLabel}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setTimerRunning(!timerRunning)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1 border ${
              timerRunning
                ? 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/60 dark:border-amber-800 dark:text-amber-300'
                : 'bg-slate-100 border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            {formatTimer(timerSeconds)}
          </button>
          <button
            onClick={() => setGlobalSearchOpen(true)}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            onClick={() => setSettingsOpen(true)}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            onClick={handleSignOut}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ====================================================================
          MAIN CONTENT WORKSPACE
      ==================================================================== */}
      <main className="flex-1 pb-24 md:pb-10 overflow-x-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
          <section className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {profileInitial}
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Signed in as</p>
                <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{accountName}</p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{authUser.email}</p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-rose-900 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </section>
          {syncStatus === 'error' && (
            <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
              <span>Cloud sync failed: {syncError} Your changes are still cached in this browser.</span>
              <button
                onClick={() => setSyncRetry((attempt) => attempt + 1)}
                className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold hover:bg-rose-100 dark:border-rose-800 dark:hover:bg-rose-900"
              >
                Retry sync
              </button>
            </div>
          )}
          {activeTab === 'dashboard' && (
            <DashboardView
              appState={appState}
              hierarchy={hierarchy}
              metrics={metrics}
              todaysTasks={todaysTasks}
              todayKey={todayKey}
              onAddTaskToToday={addTaskToToday}
              onUpdateDailyTask={updateDailyTask}
              onRemoveDailyTask={removeDailyTask}
              onCarryForward={carryForwardTask}
              onReorderDailyTasks={reorderDailyTasks}
              onToggleRoutine={toggleRoutineToday}
              onAddRoutine={addRoutine}
              onDeleteRoutine={deleteRoutine}
              onOpenTopic={openTopicInRepository}
              onNavigate={setActiveTab}
              timerSeconds={timerSeconds}
              timerRunning={timerRunning}
              setTimerRunning={setTimerRunning}
              formatTimer={formatTimer}
            />
          )}

          {activeTab === 'library' && (
            <MasterLibraryView
              appState={appState}
              hierarchy={hierarchy}
              onAddNode={addNode}
              onBulkAddTopics={bulkAddTopics}
              onUpdateNode={updateNode}
              onDeleteNode={deleteNodeRecursive}
              onMoveOrReorder={moveOrReorderNode}
              onSendToToday={(nodeId) => addTaskToToday(nodeId)}
              onOpenTopic={openTopicInRepository}
            />
          )}

          {activeTab === 'repository' && (
            <KnowledgeRepositoryView
              appState={appState}
              hierarchy={hierarchy}
              selectedTopicId={selectedTopicId}
              onSelectTopic={setSelectedTopicId}
              onUpdateNode={updateNode}
              onAddNode={addNode}
              onSendToToday={(nodeId) => addTaskToToday(nodeId)}
              onZoomImage={(img) => setLightboxImage(img)}
              showToast={showToast}
            />
          )}

          {activeTab === 'revision' && (
            <RevisionCentreView
              appState={appState}
              hierarchy={hierarchy}
              todayKey={todayKey}
              onUpdateNode={updateNode}
              onOpenTopic={openTopicInRepository}
              showToast={showToast}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              appState={appState}
              hierarchy={hierarchy}
              metrics={metrics}
              onOpenTopic={openTopicInRepository}
            />
          )}

          {activeTab === 'export' && (
            <PdfExportCentreView
              appState={appState}
              hierarchy={hierarchy}
              showToast={showToast}
            />
          )}
        </div>
      </main>

      {/* ====================================================================
          MOBILE FIXED BOTTOM NAVIGATION BAR
      ==================================================================== */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-1 py-1.5 flex items-center justify-around shadow-lg">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-2 rounded-xl min-w-[52px] transition ${
                active
                  ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/80 dark:bg-indigo-950/60'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold mt-0.5">{item.label}</span>
              {item.badge ? (
                <span className="absolute top-1 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* ====================================================================
          GLOBAL SEARCH MODAL
      ==================================================================== */}
      {globalSearchOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-start justify-center p-4 pt-16 sm:pt-24">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <Search className="w-5 h-5 text-indigo-500 shrink-0" />
              <input
                type="text"
                autoFocus
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder="Search modules, topics, definitions, code snippets, interview Q&A, tags..."
                className="flex-1 bg-transparent text-sm sm:text-base outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
              />
              <button
                onClick={() => {
                  setGlobalSearchOpen(false);
                  setGlobalQuery('');
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto p-2">
              {!globalQuery.trim() ? (
                <div className="py-10 text-center text-sm text-slate-400">
                  Type to search across your entire hierarchical knowledge base...
                </div>
              ) : globalSearchResults.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-400">
                  No matching topics or notes found for "{globalQuery}".
                </div>
              ) : (
                <div className="space-y-1">
                  {globalSearchResults.map((node) => {
                    const num = hierarchy.numberMap.get(node.id);
                    const path = (hierarchy.breadcrumbMap.get(node.id) || []).slice(0, -1).join(' › ');
                    return (
                      <div
                        key={node.id}
                        className="p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/80 flex items-center justify-between gap-3 transition"
                      >
                        <button
                          onClick={() => {
                            if (node.type === 'topic') {
                              openTopicInRepository(node.id);
                            } else {
                              setActiveTab('library');
                            }
                            setGlobalSearchOpen(false);
                            setGlobalQuery('');
                          }}
                          className="flex-1 text-left min-w-0"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                              {num}
                            </span>
                            <span className="font-semibold text-sm truncate">{node.title}</span>
                          </div>
                          {path && <p className="text-xs text-slate-400 truncate mt-0.5">{path}</p>}
                        </button>
                        {node.type === 'topic' && (
                          <button
                            onClick={() => {
                              addTaskToToday(node.id);
                              setGlobalSearchOpen(false);
                            }}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-300 shrink-0"
                          >
                            + Today
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          SETTINGS, CLOUD/JSON BACKUP & DEMO DATA MODAL
      ==================================================================== */}
      {settingsOpen && (
        <SettingsModal
          appState={appState}
          setAppState={setAppState}
          onClose={() => setSettingsOpen(false)}
          showToast={showToast}
          createSeedData={createSeedData}
        />
      )}

      {/* ====================================================================
          SCREENSHOT ZOOM LIGHTBOX
      ==================================================================== */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-4"
        >
          <button
            onClick={() => setLightboxImage(null)}
            className="self-end mb-3 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxImage.dataUrl}
            alt={lightboxImage.caption || 'Screenshot preview'}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[80vh] max-w-full rounded-xl shadow-2xl object-contain bg-white"
          />
          {lightboxImage.caption && (
            <p className="mt-3 text-white text-sm font-medium bg-slate-900/80 px-4 py-2 rounded-xl">
              {lightboxImage.caption}
            </p>
          )}
        </div>
      )}

      {/* ====================================================================
          TOAST NOTIFICATION
      ==================================================================== */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 right-4 z-50 animate-bounce">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl text-sm font-semibold flex items-center gap-2.5 border ${
              toastMessage.type === 'error'
                ? 'bg-rose-600 text-white border-rose-500'
                : 'bg-slate-900 dark:bg-indigo-600 text-white border-slate-800 dark:border-indigo-500'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toastMessage.msg}</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// VIEW 1: DASHBOARD / TODAY WORKSPACE
// ============================================================================

function DashboardView({
  appState,
  hierarchy,
  metrics,
  todaysTasks,
  todayKey,
  onAddTaskToToday,
  onUpdateDailyTask,
  onRemoveDailyTask,
  onCarryForward,
  onReorderDailyTasks,
  onToggleRoutine,
  onAddRoutine,
  onDeleteRoutine,
  onOpenTopic,
  onNavigate,
  timerSeconds,
  timerRunning,
  setTimerRunning,
  formatTimer
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');
  const [quickCustomTitle, setQuickCustomTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState('medium');
  const [quickMinutes, setQuickMinutes] = useState(30);
  const [quickDeadline, setQuickDeadline] = useState('');

  const [routineModalOpen, setRoutineModalOpen] = useState(false);
  const [newRoutineTitle, setNewRoutineTitle] = useState('');
  const [newRoutineSchedule, setNewRoutineSchedule] = useState('daily');
  const [newRoutineType, setNewRoutineType] = useState('positive');

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const cycleStatus = (current) => {
    if (current === 'pending') return 'in_progress';
    if (current === 'in_progress') return 'completed';
    return 'pending';
  };

  const availableLibraryTopics = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    const alreadyIds = new Set(todaysTasks.map((t) => t.nodeId).filter(Boolean));
    return hierarchy.flatOrdered.filter((n) => {
      if (n.type !== 'topic' || n.isArchived || alreadyIds.has(n.id)) return false;
      if (!q) return true;
      const num = hierarchy.numberMap.get(n.id) || '';
      const path = (hierarchy.breadcrumbMap.get(n.id) || []).join(' ').toLowerCase();
      return n.title.toLowerCase().includes(q) || num.includes(q) || path.includes(q);
    });
  }, [pickerQuery, hierarchy, todaysTasks]);

  const handleQuickAddSubmit = (e) => {
    e.preventDefault();
    if (!quickCustomTitle.trim()) return;
    onAddTaskToToday(null, {
      customTitle: quickCustomTitle.trim(),
      priority: quickPriority,
      estimatedMinutes: quickMinutes,
      deadline: quickDeadline
    });
    setQuickCustomTitle('');
    setQuickDeadline('');
    setPickerOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Greeting & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formattedDate}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Today’s Learning & Focus Plan
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {metrics.todayCompleted} of {metrics.todayTotal} selected tasks done · {metrics.completedRoutinesToday}/
            {metrics.dueRoutines.length} daily habits completed
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setTimerRunning(!timerRunning)}
            className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 border transition ${
              timerRunning
                ? 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/60 dark:border-amber-800 dark:text-amber-300'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200'
            }`}
          >
            {timerRunning ? <Pause className="w-4 h-4 text-amber-600" /> : <Play className="w-4 h-4 text-indigo-600" />}
            <span className="font-mono">{formatTimer(timerSeconds)}</span>
          </button>

          <button
            onClick={() => setPickerOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>Select Tasks for Today</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Daily Completion Card */}
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Daily Completion</span>
            <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">{metrics.todayPct}%</span>
            <span className="text-xs text-slate-400">
              ({metrics.todayCompleted}/{metrics.todayTotal})
            </span>
          </div>
          <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-3">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-300"
              style={{ width: `${metrics.todayPct}%` }}
            />
          </div>
        </div>

        {/* Task Breakdown Card */}
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Today’s Queue</span>
            <span className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <Layers className="w-4 h-4" />
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1 text-center mt-1">
            <div className="p-1.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40">
              <div className="text-base sm:text-lg font-bold text-emerald-700 dark:text-emerald-300">
                {metrics.todayCompleted}
              </div>
              <div className="text-[10px] font-medium text-emerald-600/80">Done</div>
            </div>
            <div className="p-1.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/40">
              <div className="text-base sm:text-lg font-bold text-amber-700 dark:text-amber-300">
                {metrics.todayInProgress}
              </div>
              <div className="text-[10px] font-medium text-amber-600/80">Active</div>
            </div>
            <div className="p-1.5 rounded-xl bg-slate-100/80 dark:bg-slate-800">
              <div className="text-base sm:text-lg font-bold text-slate-700 dark:text-slate-300">
                {metrics.todayPending}
              </div>
              <div className="text-[10px] font-medium text-slate-500">Pending</div>
            </div>
          </div>
        </div>

        {/* Learning Streak Card */}
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Learning Streak</span>
            <span className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              <Flame className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">{metrics.streak}</span>
            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">days active</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 truncate">
            {metrics.weeklyTotalMinutes} mins logged this week
          </p>
        </div>

        {/* Master Library Readiness */}
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Interview Ready</span>
            <span className="p-2 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400">
              <Award className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {metrics.interviewReadyTopics}
            </span>
            <span className="text-xs text-slate-400">/ {metrics.totalTopics} topics</span>
          </div>
          <button
            onClick={() => onNavigate('revision')}
            className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline mt-2 flex items-center gap-1"
          >
            <span>{metrics.needsRevisionTopics.length} due for revision →</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN (7 cols): TODAY'S SELECTED TASKS */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Today’s Selected Workspace</h3>
                <p className="text-xs text-slate-400">
                  Tap status to cycle Pending → In Progress → Completed (syncs with Library)
                </p>
              </div>
              <button
                onClick={() => setPickerOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/70 dark:hover:bg-indigo-900 text-indigo-600 dark:text-indigo-300 text-xs font-semibold flex items-center gap-1 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add Task
              </button>
            </div>

            {todaysTasks.length === 0 ? (
              <div className="p-10 text-center">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-500 flex items-center justify-center mx-auto mb-3">
                  <CheckSquare className="w-6 h-6" />
                </div>
                <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-200">No tasks selected for today</h4>
                <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1 mb-4">
                  Pick specific topics from your Master Library or add a quick one-off task to focus on today.
                </p>
                <button
                  onClick={() => setPickerOpen(true)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition"
                >
                  + Pick from Master Library
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {todaysTasks.map((task, idx) => {
                  const node = task.nodeId ? hierarchy.byId.get(task.nodeId) : null;
                  const num = node ? hierarchy.numberMap.get(node.id) : null;
                  const title = node ? node.title : task.customTitle;
                  const breadcrumb = node ? (hierarchy.breadcrumbMap.get(node.id) || []).slice(0, -1).join(' › ') : 'Quick Task';
                  const statusMeta = TASK_STATUS_META[task.status] || TASK_STATUS_META.pending;
                  const prioMeta = PRIORITY_META[task.priority] || PRIORITY_META.medium;

                  return (
                    <div
                      key={task.id}
                      className={`p-3.5 sm:p-4 flex items-start sm:items-center gap-3 transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${
                        task.status === 'completed' ? 'opacity-75' : ''
                      }`}
                    >
                      {/* Reorder Buttons */}
                      <div className="flex flex-col gap-0.5 shrink-0 pt-0.5 sm:pt-0">
                        <button
                          disabled={idx === 0}
                          onClick={() => onReorderDailyTasks(idx, idx - 1)}
                          className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-25"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          disabled={idx === todaysTasks.length - 1}
                          onClick={() => onReorderDailyTasks(idx, idx + 1)}
                          className="p-0.5 text-slate-400 hover:text-slate-700 disabled:opacity-25"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Status Toggle Pill */}
                      <button
                        onClick={() => onUpdateDailyTask(task.id, { status: cycleStatus(task.status) })}
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1.5 shrink-0 transition ${statusMeta.color}`}
                        title="Click to cycle status"
                      >
                        <span className={`w-2 h-2 rounded-full ${statusMeta.dot}`} />
                        <span>{statusMeta.label}</span>
                      </button>

                      {/* Task Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {num && (
                            <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                              {num}
                            </span>
                          )}
                          <span
                            onClick={() => node && onOpenTopic(node.id)}
                            className={`font-semibold text-sm truncate ${
                              node ? 'cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400' : ''
                            } ${task.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}
                          >
                            {title}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-400">
                          <span className="truncate max-w-[180px]">{breadcrumb}</span>
                          <span>•</span>
                          <span className={`px-1.5 py-0.2 rounded border text-[10px] font-semibold ${prioMeta.color}`}>
                            {prioMeta.label}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-0.5">
                            <Clock className="w-3 h-3" /> {task.estimatedMinutes}m
                          </span>
                          {task.deadline && (
                            <>
                              <span>•</span>
                              <span className="text-amber-600 dark:text-amber-400 font-medium">Due {task.deadline}</span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 shrink-0">
                        {node && (
                          <button
                            onClick={() => onOpenTopic(node.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/60"
                            title="Open Study Notes"
                          >
                            <BookOpen className="w-4 h-4" />
                          </button>
                        )}
                        {task.status !== 'completed' && (
                          <button
                            onClick={() => onCarryForward(task)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/60"
                            title="Carry forward to Tomorrow"
                          >
                            <Send className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => onRemoveDailyTask(task.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60"
                          title="Remove from Today"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN (5 cols): DAILY HABITS + UPCOMING REVISIONS */}
        <div className="lg:col-span-5 space-y-6">
          {/* Today's Habits & Recurring Routines */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Daily Habits & Routines</h3>
                <p className="text-xs text-slate-400">Build consistency & protect your streaks</p>
              </div>
              <button
                onClick={() => setRoutineModalOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Habit
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {appState.routines.map((routine) => {
                const isDone = routine.completedDates.includes(todayKey);
                return (
                  <div
                    key={routine.id}
                    className="p-3.5 sm:px-5 flex items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition"
                  >
                    <button
                      onClick={() => onToggleRoutine(routine.id)}
                      className="flex items-center gap-3 flex-1 text-left min-w-0"
                    >
                      <div
                        className={`w-6 h-6 rounded-xl flex items-center justify-center border transition shrink-0 ${
                          isDone
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-slate-300 dark:border-slate-600 hover:border-emerald-400'
                        }`}
                      >
                        {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            isDone ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {routine.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                            {routine.schedule}
                          </span>
                          {routine.type === 'negative' && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-300 font-semibold">
                              Avoidance
                            </span>
                          )}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-bold">
                        <Flame className="w-3.5 h-3.5 text-amber-500" />
                        {routine.streak}
                      </span>
                      <button
                        onClick={() => onDeleteRoutine(routine.id)}
                        className="p-1 text-slate-300 hover:text-rose-500 transition"
                        title="Delete routine"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Upcoming Revision Reminders */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Revision Reminders</h3>
                <p className="text-xs text-slate-400">Topics due for active recall today</p>
              </div>
              <button
                onClick={() => onNavigate('revision')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Open Centre →
              </button>
            </div>

            {metrics.needsRevisionTopics.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                All caught up! No topics overdue for revision today.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {metrics.needsRevisionTopics.slice(0, 4).map((topic) => (
                  <div key={topic.id} className="p-3.5 sm:px-5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-mono font-bold text-rose-600 dark:text-rose-400">
                          {hierarchy.numberMap.get(topic.id)}
                        </span>
                        <span className="text-sm font-semibold truncate">{topic.title}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Confidence: {topic.revisionMeta?.confidence || 1}/5 · Due{' '}
                        {formatDisplayDate(topic.revisionMeta?.nextRevision)}
                      </p>
                    </div>
                    <button
                      onClick={() => onNavigate('revision')}
                      className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-semibold shrink-0"
                    >
                      Recall
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* TASK SELECTION PICKER MODAL (MASTER LIBRARY + QUICK CUSTOM TASK) */}
      {pickerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[88vh]">
            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">Select Tasks for Today’s Workspace</h3>
                <p className="text-xs text-slate-400">Pick topics from your Master Library or add a one-off task</p>
              </div>
              <button
                onClick={() => setPickerOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Custom Task Bar */}
            <form
              onSubmit={handleQuickAddSubmit}
              className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/70 dark:border-slate-800 space-y-2.5"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Quick Custom Task</div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={quickCustomTitle}
                  onChange={(e) => setQuickCustomTitle(e.target.value)}
                  placeholder="e.g., Apply for QA roles on LinkedIn..."
                  className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:border-indigo-500"
                />
                <div className="flex gap-2">
                  <select
                    value={quickPriority}
                    onChange={(e) => setQuickPriority(e.target.value)}
                    className="px-2.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                  >
                    <option value="high">High Prio</option>
                    <option value="medium">Med Prio</option>
                    <option value="low">Low Prio</option>
                  </select>
                  <input
                    type="number"
                    min="5"
                    max="480"
                    step="5"
                    value={quickMinutes}
                    onChange={(e) => setQuickMinutes(e.target.value)}
                    className="w-20 px-2.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                    title="Estimated Minutes"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shrink-0"
                  >
                    Add
                  </button>
                </div>
              </div>
            </form>

            {/* Library Topic Search & List */}
            <div className="p-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  placeholder="Filter Master Library topics (e.g., Playwright, Fixtures, Tosca)..."
                  className="flex-1 bg-transparent text-sm outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {availableLibraryTopics.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  No additional matching topics available (already added topics are hidden to prevent duplicates).
                </div>
              ) : (
                availableLibraryTopics.map((topic) => {
                  const num = hierarchy.numberMap.get(topic.id);
                  const path = (hierarchy.breadcrumbMap.get(topic.id) || []).slice(0, -1).join(' › ');
                  return (
                    <div
                      key={topic.id}
                      className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-800 flex items-center justify-between gap-3 transition"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                            {num}
                          </span>
                          <span className="font-semibold text-sm truncate">{topic.title}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          {path} · Est. {topic.estimatedMinutes || 30}m
                        </p>
                      </div>
                      <button
                        onClick={() => onAddTaskToToday(topic.id)}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shrink-0"
                      >
                        + Select
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ADD NEW HABIT / ROUTINE MODAL */}
      {routineModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base">Add Recurring Habit / Routine</h3>
              <button onClick={() => setRoutineModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Habit Title</label>
                <input
                  type="text"
                  value={newRoutineTitle}
                  onChange={(e) => setNewRoutineTitle(e.target.value)}
                  placeholder="e.g., Solve 1 Python Automation Challenge"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Schedule</label>
                  <select
                    value={newRoutineSchedule}
                    onChange={(e) => setNewRoutineSchedule(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekdays">Weekdays (Mon-Fri)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Habit Type</label>
                  <select
                    value={newRoutineType}
                    onChange={(e) => setNewRoutineType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  >
                    <option value="positive">Positive (Build)</option>
                    <option value="negative">Negative (Avoid)</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  onClick={() => setRoutineModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onAddRoutine({
                      title: newRoutineTitle,
                      schedule: newRoutineSchedule,
                      type: newRoutineType
                    });
                    setNewRoutineTitle('');
                    setRoutineModalOpen(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                >
                  Create Habit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// VIEW 2: MASTER LIBRARY (UNLIMITED HIERARCHY, DND REORDERING & BULK ADD)
// ============================================================================

function MasterLibraryView({
  appState,
  hierarchy,
  onAddNode,
  onBulkAddTopics,
  onUpdateNode,
  onDeleteNode,
  onMoveOrReorder,
  onSendToToday,
  onOpenTopic
}) {
  const [expandedIds, setExpandedIds] = useState(() => {
    const initial = new Set();
    appState.nodes.forEach((n) => {
      if (n.type === 'category') initial.add(n.id);
    });
    return initial;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showArchived, setShowArchived] = useState(false);

  // Drag-and-Drop State
  const [draggedNodeId, setDraggedNodeId] = useState(null);
  const [dropIndicator, setDropIndicator] = useState(null); // { targetId, position: 'before' | 'after' | 'inside' }

  // Modals State
  const [createModal, setCreateModal] = useState(null); // { parentId, type }
  const [newTitle, setNewTitle] = useState('');
  const [newOverview, setNewOverview] = useState('');
  const [newEstMinutes, setNewEstMinutes] = useState(30);

  const [bulkModalParent, setBulkModalParent] = useState(null); // node or null for root
  const [bulkRawText, setBulkRawText] = useState('');
  const [bulkPreviewItems, setBulkPreviewItems] = useState([]);

  const [editNodeModal, setEditNodeModal] = useState(null);
  const [deleteConfirmNode, setDeleteConfirmNode] = useState(null);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => {
    const all = new Set(appState.nodes.filter((n) => n.type === 'category').map((n) => n.id));
    setExpandedIds(all);
  };

  const collapseAll = () => setExpandedIds(new Set());

  // Parse bulk text input whenever raw text changes
  useEffect(() => {
    if (bulkModalParent === null) return;
    const lines = bulkRawText
      .split('\n')
      .map((line) => line.replace(/^\s*[\d]+(\.[\d]+)*[\.\)\-\:]?\s+/, '').trim())
      .filter((line) => line.length > 0);
    setBulkPreviewItems(lines);
  }, [bulkRawText, bulkModalParent]);

  const existingSiblingTitles = useMemo(() => {
    if (!bulkModalParent) return new Set();
    const sibs = hierarchy.childrenMap.get(bulkModalParent.id) || [];
    return new Set(sibs.map((s) => s.title.toLowerCase()));
  }, [bulkModalParent, hierarchy]);

  // Filter visibility check
  const matchesFilter = (node) => {
    if (!showArchived && node.isArchived) return false;
    const q = searchQuery.trim().toLowerCase();
    const statusOk = statusFilter === 'all' || node.status === statusFilter || node.knowledgeStatus === statusFilter;
    const textOk =
      !q ||
      node.title.toLowerCase().includes(q) ||
      (hierarchy.numberMap.get(node.id) || '').includes(q) ||
      (node.tags || []).some((t) => t.toLowerCase().includes(q));

    if (statusOk && textOk) return true;
    // Also show parent folder if any descendant matches
    const kids = hierarchy.childrenMap.get(node.id) || [];
    return kids.some((k) => matchesFilter(k));
  };

  const handleDragStart = (e, nodeId) => {
    e.stopPropagation();
    setDraggedNodeId(nodeId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', nodeId);
  };

  const handleDragOver = (e, targetNode) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draggedNodeId || draggedNodeId === targetNode.id) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const relY = e.clientY - rect.top;
    const height = rect.height;

    let position = 'before';
    if (targetNode.type === 'category') {
      if (relY < height * 0.28) position = 'before';
      else if (relY > height * 0.72) position = 'after';
      else position = 'inside';
    } else {
      position = relY < height * 0.5 ? 'before' : 'after';
    }

    setDropIndicator({ targetId: targetNode.id, position });
  };

  const handleDrop = (e, targetNode) => {
    e.preventDefault();
    e.stopPropagation();
    if (draggedNodeId && dropIndicator && draggedNodeId !== targetNode.id) {
      onMoveOrReorder(draggedNodeId, targetNode.id, dropIndicator.position);
      if (dropIndicator.position === 'inside') {
        setExpandedIds((prev) => new Set(prev).add(targetNode.id));
      }
    }
    setDraggedNodeId(null);
    setDropIndicator(null);
  };

  const renderTreeNodes = (parentId = 'ROOT', depth = 0) => {
    const children = (hierarchy.childrenMap.get(parentId) || []).filter(matchesFilter);
    return children.map((node) => {
      const isCategory = node.type === 'category';
      const isExpanded = expandedIds.has(node.id) || searchQuery.trim().length > 0;
      const number = hierarchy.numberMap.get(node.id);
      const isDropTarget = dropIndicator?.targetId === node.id;
      const dropPos = isDropTarget ? dropIndicator.position : null;
      const statusMeta = TASK_STATUS_META[node.status] || TASK_STATUS_META.pending;
      const knowMeta = KNOWLEDGE_STATUS_META[node.knowledgeStatus] || KNOWLEDGE_STATUS_META.not_learned;

      return (
        <div key={node.id} className="select-none">
          <div
            draggable
            onDragStart={(e) => handleDragStart(e, node.id)}
            onDragOver={(e) => handleDragOver(e, node)}
            onDragEnd={() => {
              setDraggedNodeId(null);
              setDropIndicator(null);
            }}
            onDrop={(e) => handleDrop(e, node)}
            style={{ paddingLeft: `${depth * 18 + 10}px` }}
            className={`group relative flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 py-2.5 pr-3 rounded-xl border transition-all my-1 ${
              draggedNodeId === node.id ? 'opacity-40' : ''
            } ${
              dropPos === 'inside'
                ? 'bg-indigo-50/90 dark:bg-indigo-950/70 border-indigo-400 ring-2 ring-indigo-300'
                : isCategory
                ? 'bg-slate-50/90 dark:bg-slate-800/60 border-slate-200/70 dark:border-slate-700/70'
                : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-800'
            }`}
          >
            {/* Top / Bottom Reorder Insertion Line */}
            {dropPos === 'before' && (
              <div className="absolute -top-1 left-2 right-2 h-1 rounded-full bg-indigo-500 z-10" />
            )}
            {dropPos === 'after' && (
              <div className="absolute -bottom-1 left-2 right-2 h-1 rounded-full bg-indigo-500 z-10" />
            )}

            {/* Left Section: Drag Handle, Expand Caret, Number Badge, Title */}
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span
                className="cursor-grab active:cursor-grabbing p-1 text-slate-400 hover:text-indigo-500 shrink-0"
                title="Drag to reorder or drop inside a folder"
              >
                <GripVertical className="w-4 h-4" />
              </span>

              {isCategory ? (
                <button
                  onClick={() => toggleExpand(node.id)}
                  className="p-1 rounded-lg text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-700 shrink-0"
                >
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
              ) : (
                <span className="w-6 shrink-0 flex justify-center">
                  <FileText className="w-4 h-4 text-slate-400" />
                </span>
              )}

              {isCategory && (
                <span className="text-indigo-500 dark:text-indigo-400 shrink-0">
                  {isExpanded ? <FolderOpen className="w-4 h-4" /> : <Folder className="w-4 h-4" />}
                </span>
              )}

              <span
                className={`text-xs font-mono font-bold px-2 py-0.5 rounded-lg shrink-0 ${
                  isCategory
                    ? 'bg-indigo-600 text-white'
                    : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                }`}
              >
                {number}
              </span>

              <button
                onClick={() => (isCategory ? toggleExpand(node.id) : onOpenTopic(node.id))}
                className={`text-left text-sm truncate ${
                  isCategory
                    ? 'font-bold text-slate-900 dark:text-white'
                    : 'font-medium text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400'
                }`}
              >
                {node.title}
              </button>

              {node.isFavorite && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />}
            </div>

            {/* Right Section: Badges, Mobile Order Controls, CRUD Actions */}
            <div className="flex items-center gap-1.5 ml-auto pl-7 sm:pl-0 flex-wrap justify-end">
              {!isCategory && (
                <>
                  <span className={`hidden sm:inline-flex px-2 py-0.5 rounded-lg text-[10px] font-semibold border ${knowMeta.color}`}>
                    {knowMeta.label}
                  </span>
                  <button
                    onClick={() => {
                      const next =
                        node.status === 'pending'
                          ? 'in_progress'
                          : node.status === 'in_progress'
                          ? 'completed'
                          : 'pending';
                      onUpdateNode(node.id, { status: next });
                    }}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${statusMeta.color}`}
                    title="Cycle task status"
                  >
                    {statusMeta.label}
                  </button>
                </>
              )}

              {/* Mobile & Desktop Quick Reorder Up/Down */}
              <div className="flex items-center bg-slate-100/80 dark:bg-slate-800 rounded-lg p-0.5">
                <button
                  onClick={() => {
                    const sibs = hierarchy.childrenMap.get(node.parentId || 'ROOT') || [];
                    const idx = sibs.findIndex((s) => s.id === node.id);
                    if (idx > 0) onMoveOrReorder(node.id, sibs[idx - 1].id, 'before');
                  }}
                  className="p-1 text-slate-500 hover:text-indigo-600"
                  title="Move Up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    const sibs = hierarchy.childrenMap.get(node.parentId || 'ROOT') || [];
                    const idx = sibs.findIndex((s) => s.id === node.id);
                    if (idx < sibs.length - 1) onMoveOrReorder(node.id, sibs[idx + 1].id, 'after');
                  }}
                  className="p-1 text-slate-500 hover:text-indigo-600"
                  title="Move Down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Category Specific Add Actions */}
              {isCategory && (
                <>
                  <button
                    onClick={() => {
                      setCreateModal({ parentId: node.id, type: 'category' });
                      setNewTitle('');
                      setNewOverview('');
                    }}
                    className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-indigo-400"
                    title="Add Nested Subcategory"
                  >
                    + Folder
                  </button>
                  <button
                    onClick={() => {
                      setCreateModal({ parentId: node.id, type: 'topic' });
                      setNewTitle('');
                      setNewOverview('');
                    }}
                    className="px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100"
                    title="Add Topic"
                  >
                    + Topic
                  </button>
                  <button
                    onClick={() => {
                      setBulkModalParent(node);
                      setBulkRawText('');
                    }}
                    className="p-1.5 rounded-lg text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/60"
                    title="Bulk Paste Topics"
                  >
                    <ListPlus className="w-4 h-4" />
                  </button>
                </>
              )}

              {/* Topic Specific Actions */}
              {!isCategory && (
                <>
                  <button
                    onClick={() => onSendToToday(node.id)}
                    className="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 text-[11px] font-semibold"
                    title="Send to Today's Workspace"
                  >
                    + Today
                  </button>
                  <button
                    onClick={() => onOpenTopic(node.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Open Topic Knowledge Page"
                  >
                    <BookOpen className="w-4 h-4" />
                  </button>
                </>
              )}

              {/* Edit / Move / Archive / Delete */}
              <button
                onClick={() => setEditNodeModal({ ...node })}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                title="Rename / Move / Edit"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onUpdateNode(node.id, { isArchived: !node.isArchived })}
                className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                title={node.isArchived ? 'Unarchive' : 'Archive'}
              >
                <Archive className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setDeleteConfirmNode(node)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                title="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Render Children Recursively */}
          {isCategory && isExpanded && (
            <div className="border-l border-dashed border-slate-200 dark:border-slate-800 ml-4">
              {renderTreeNodes(node.id, depth + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <div className="space-y-5">
      {/* Header & Top Controls */}
      <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Master Hierarchical Library</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Unlimited nested modules & topics · Drag handle or arrows to reorder · Hierarchical numbering updates automatically
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setCreateModal({ parentId: null, type: 'category' });
              setNewTitle('');
              setNewOverview('');
            }}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>New Root Module</span>
          </button>
          <button
            onClick={expandAll}
            className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Expand All
          </button>
          <button
            onClick={collapseAll}
            className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex items-center gap-2 flex-1 px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-800">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by topic title, hierarchical number (e.g., 2.2), or tag..."
            className="flex-1 bg-transparent text-sm outline-none"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-600">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-100/80 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="interview_ready">Interview Ready</option>
            <option value="needs_revision">Needs Revision</option>
          </select>

          <button
            onClick={() => setShowArchived(!showArchived)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
              showArchived
                ? 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/60 dark:border-amber-800 dark:text-amber-300'
                : 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
            }`}
          >
            {showArchived ? 'Showing Archived' : 'Show Archived'}
          </button>
        </div>
      </div>

      {/* Tree Container */}
      <div className="bg-white dark:bg-slate-900 p-3 sm:p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        {renderTreeNodes('ROOT', 0)}
      </div>

      {/* CREATE CATEGORY / TOPIC MODAL */}
      {createModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base">
                {createModal.type === 'category'
                  ? createModal.parentId
                    ? 'Create Nested Subcategory'
                    : 'Create Root Module'
                  : 'Create New Topic'}
              </h3>
              <button onClick={() => setCreateModal(null)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Title (numbering is generated automatically)
                </label>
                <input
                  type="text"
                  autoFocus
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={createModal.type === 'category' ? 'e.g., API Automation' : 'e.g., Request Interception'}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Short Description (optional)</label>
                <textarea
                  rows={2}
                  value={newOverview}
                  onChange={(e) => setNewOverview(e.target.value)}
                  placeholder="Brief learning goal or module summary..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none"
                />
              </div>
              {createModal.type === 'topic' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Estimated Study Minutes</label>
                  <input
                    type="number"
                    min="5"
                    step="5"
                    value={newEstMinutes}
                    onChange={(e) => setNewEstMinutes(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                  />
                </div>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setCreateModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    const created = onAddNode({
                      parentId: createModal.parentId,
                      type: createModal.type,
                      title: newTitle,
                      overview: newOverview,
                      estimatedMinutes: newEstMinutes
                    });
                    if (created && createModal.parentId) {
                      setExpandedIds((prev) => new Set(prev).add(createModal.parentId));
                    }
                    setCreateModal(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BULK TOPIC ADDITION MODAL */}
      {bulkModalParent && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-bold text-base">
                  Bulk Add Topics into "{hierarchy.numberMap.get(bulkModalParent.id)} {bulkModalParent.title}"
                </h3>
                <p className="text-xs text-slate-400">
                  Paste one topic per line. Leading numbers (e.g., "1. ", "2.1 ") are automatically stripped & renumbered.
                </p>
              </div>
              <button onClick={() => setBulkModalParent(null)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 overflow-y-auto py-2">
              <div className="flex flex-col">
                <label className="text-xs font-semibold text-slate-500 mb-1.5">Paste Topic List</label>
                <textarea
                  rows={10}
                  value={bulkRawText}
                  onChange={(e) => setBulkRawText(e.target.value)}
                  placeholder={`1. Fixtures\n2. Locators\n3. Assertions\n4. Hooks\n5. Page Object Model\n6. API Testing`}
                  className="flex-1 w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex flex-col">
                <label className="text-xs font-semibold text-slate-500 mb-1.5">
                  Live Hierarchy Preview ({bulkPreviewItems.length} topics)
                </label>
                <div className="flex-1 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 overflow-y-auto space-y-1.5">
                  {bulkPreviewItems.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-8">Preview will appear here...</p>
                  ) : (
                    bulkPreviewItems.map((item, index) => {
                      const parentNum = hierarchy.numberMap.get(bulkModalParent.id);
                      const existingCount = (hierarchy.childrenMap.get(bulkModalParent.id) || []).length;
                      const previewNum = `${parentNum}.${existingCount + index + 1}`;
                      const isDup =
                        existingSiblingTitles.has(item.toLowerCase()) ||
                        bulkPreviewItems.findIndex((x) => x.toLowerCase() === item.toLowerCase()) !== index;

                      return (
                        <div
                          key={index}
                          className={`flex items-center gap-2 p-1.5 rounded-lg text-xs ${
                            isDup
                              ? 'bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800'
                              : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800'
                          }`}
                        >
                          <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                            {previewNum}
                          </span>
                          <input
                            type="text"
                            value={item}
                            onChange={(e) => {
                              const copy = [...bulkPreviewItems];
                              copy[index] = e.target.value;
                              setBulkPreviewItems(copy);
                            }}
                            className="flex-1 bg-transparent outline-none font-medium"
                          />
                          {isDup && (
                            <span className="text-[10px] font-bold text-amber-600 shrink-0" title="Duplicate title warning">
                              Duplicate
                            </span>
                          )}
                          <button
                            onClick={() => setBulkPreviewItems(bulkPreviewItems.filter((_, i) => i !== index))}
                            className="text-slate-400 hover:text-rose-500"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800 mt-3">
              <button
                onClick={() => setBulkModalParent(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                disabled={bulkPreviewItems.length === 0}
                onClick={() => {
                  onBulkAddTopics(bulkModalParent.id, bulkPreviewItems);
                  setExpandedIds((prev) => new Set(prev).add(bulkModalParent.id));
                  setBulkModalParent(null);
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold"
              >
                Create {bulkPreviewItems.length} Topics
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT / RENAME / MOVE PARENT MODAL */}
      {editNodeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base">Edit & Move Item</h3>
              <button onClick={() => setEditNodeModal(null)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Title</label>
                <input
                  type="text"
                  value={editNodeModal.title}
                  onChange={(e) => setEditNodeModal({ ...editNodeModal, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Parent Category / Location</label>
                <select
                  value={editNodeModal.parentId || 'ROOT'}
                  onChange={(e) =>
                    setEditNodeModal({
                      ...editNodeModal,
                      parentId: e.target.value === 'ROOT' ? null : e.target.value
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  <option value="ROOT">[Root Level]</option>
                  {hierarchy.flatOrdered
                    .filter(
                      (n) =>
                        n.type === 'category' &&
                        n.id !== editNodeModal.id &&
                        !isDescendantOf(n.id, editNodeModal.id, hierarchy.byId)
                    )
                    .map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {hierarchy.numberMap.get(cat.id)} {cat.title}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Description / Overview</label>
                <textarea
                  rows={2}
                  value={editNodeModal.overview || ''}
                  onChange={(e) => setEditNodeModal({ ...editNodeModal, overview: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  onClick={() => setEditNodeModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onUpdateNode(editNodeModal.id, {
                      title: editNodeModal.title.trim() || 'Untitled',
                      parentId: editNodeModal.parentId,
                      overview: editNodeModal.overview
                    });
                    setEditNodeModal(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmNode && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center gap-3 text-rose-600 mb-3">
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base">Confirm Deletion</h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-4">
              Are you sure you want to permanently delete{' '}
              <strong className="text-slate-900 dark:text-white">"{deleteConfirmNode.title}"</strong>
              {deleteConfirmNode.type === 'category' ? ' and all of its nested topics and notes' : ''}? Hierarchical numbers
              will automatically recalculate.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteConfirmNode(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDeleteNode(deleteConfirmNode.id);
                  setDeleteConfirmNode(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// VIEW 3: TOPIC KNOWLEDGE REPOSITORY
// ============================================================================

function KnowledgeRepositoryView({
  appState,
  hierarchy,
  selectedTopicId,
  onSelectTopic,
  onUpdateNode,
  onSendToToday,
  onZoomImage,
  showToast
}) {
  const [treeDrawerOpen, setTreeDrawerOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const [activeSection, setActiveSection] = useState('all'); // all | theory | code | screenshots | qa

  // New Code Snippet State
  const [addingSnippet, setAddingSnippet] = useState(false);
  const [snipTitle, setSnipTitle] = useState('');
  const [snipLang, setSnipLang] = useState('TypeScript');
  const [snipDesc, setSnipDesc] = useState('');
  const [snipCode, setSnipCode] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  // New Interview QA State
  const [addingQA, setAddingQA] = useState(false);
  const [qaQuestion, setQaQuestion] = useState('');
  const [qaAnswer, setQaAnswer] = useState('');
  const [qaExample, setQaExample] = useState('');
  const [qaDifficulty, setQaDifficulty] = useState('Intermediate');
  const [hiddenAnswers, setHiddenAnswers] = useState(new Set());

  // Tag & Link Input
  const [tagInput, setTagInput] = useState('');
  const [docLinkInput, setDocLinkInput] = useState('');

  const fileInputRef = useRef(null);

  const topic = hierarchy.byId.get(selectedTopicId);
  const topicNumber = topic ? hierarchy.numberMap.get(topic.id) : '';
  const topicPath = topic ? (hierarchy.breadcrumbMap.get(topic.id) || []).slice(0, -1).join(' › ') : '';

  const filteredTopicsList = useMemo(() => {
    const q = navSearch.trim().toLowerCase();
    return hierarchy.flatOrdered.filter((n) => {
      if (n.type !== 'topic' || n.isArchived) return false;
      if (!q) return true;
      const num = hierarchy.numberMap.get(n.id) || '';
      return n.title.toLowerCase().includes(q) || num.includes(q);
    });
  }, [hierarchy, navSearch]);

  if (!topic) {
    return (
      <div className="bg-white dark:bg-slate-900 p-10 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
        <p className="text-sm text-slate-500">Select or create a topic in the Master Library to open its Knowledge Repository.</p>
      </div>
    );
  }

  const handleCopyCode = async (snippet) => {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopiedId(snippet.id);
      showToast(`Copied "${snippet.title}" to clipboard!`);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      showToast('Clipboard copy failed.', 'error');
    }
  };

  const handleDownloadCode = (snippet) => {
    const ext = LANGUAGE_EXT[snippet.language] || 'txt';
    const filename = `${snippet.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.${ext}`;
    const blob = new Blob([snippet.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${filename}`);
  };

  const handleScreenshotUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        const newImg = {
          id: generateId(),
          dataUrl: reader.result,
          caption: file.name.replace(/\.[^/.]+$/, '')
        };
        onUpdateNode(topic.id, {
          screenshots: [...(topic.screenshots || []), newImg]
        });
        showToast(`Uploaded screenshot "${newImg.caption}"`);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const toggleHideAnswer = (qaId) => {
    setHiddenAnswers((prev) => {
      const next = new Set(prev);
      if (next.has(qaId)) next.delete(qaId);
      else next.add(qaId);
      return next;
    });
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* LEFT TOPIC NAVIGATOR SIDEBAR */}
      <div className="lg:w-72 shrink-0">
        {/* Mobile Topic Switcher Bar */}
        <button
          onClick={() => setTreeDrawerOpen(!treeDrawerOpen)}
          className="lg:hidden w-full p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-sm font-semibold mb-3"
        >
          <span className="truncate">
            Topic: {topicNumber} {topic.title}
          </span>
          <ChevronDown className={`w-4 h-4 transition-transform ${treeDrawerOpen ? 'rotate-180' : ''}`} />
        </button>

        <div
          className={`${
            treeDrawerOpen ? 'block' : 'hidden'
          } lg:block bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3.5 sticky top-6 max-h-[82vh] overflow-y-auto`}
        >
          <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 mb-3">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder="Switch topic..."
              className="flex-1 bg-transparent text-xs outline-none"
            />
          </div>

          <div className="space-y-1">
            {filteredTopicsList.map((item) => {
              const num = hierarchy.numberMap.get(item.id);
              const isSelected = item.id === topic.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTopic(item.id);
                    setTreeDrawerOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center gap-2 transition ${
                    isSelected
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <span className="font-mono text-[11px] opacity-80 shrink-0">{num}</span>
                  <span className="truncate">{item.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT TOPIC KNOWLEDGE WORKSPACE */}
      <div className="flex-1 min-w-0 space-y-6">
        {/* A. TOPIC OVERVIEW & METADATA HEADER */}
        <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 flex-1 min-w-[240px]">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="font-mono font-bold px-2 py-0.5 rounded-lg bg-indigo-600 text-white">
                  {topicNumber}
                </span>
                <span className="truncate">{topicPath}</span>
              </div>
              <input
                type="text"
                value={topic.title}
                onChange={(e) => onUpdateNode(topic.id, { title: e.target.value })}
                className="w-full text-xl sm:text-2xl font-bold bg-transparent outline-none text-slate-900 dark:text-white focus:underline"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onUpdateNode(topic.id, { isFavorite: !topic.isFavorite })}
                className={`p-2 rounded-xl border transition ${
                  topic.isFavorite
                    ? 'bg-amber-50 border-amber-200 text-amber-500 dark:bg-amber-950/60 dark:border-amber-800'
                    : 'border-slate-200 dark:border-slate-700 text-slate-400'
                }`}
                title="Bookmark Topic"
              >
                <Star className={`w-4 h-4 ${topic.isFavorite ? 'fill-amber-400' : ''}`} />
              </button>
              <button
                onClick={() => onSendToToday(topic.id)}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Add to Today
              </button>
            </div>
          </div>

          {/* Independent Task Status, Knowledge Mastery Status, Difficulty & Est. Time */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Task Status</label>
              <select
                value={topic.status}
                onChange={(e) => onUpdateNode(topic.id, { status: e.target.value })}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Knowledge Mastery</label>
              <select
                value={topic.knowledgeStatus || 'not_learned'}
                onChange={(e) => onUpdateNode(topic.id, { knowledgeStatus: e.target.value })}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                <option value="not_learned">Not Learned</option>
                <option value="learning">Learning</option>
                <option value="understood">Understood</option>
                <option value="interview_ready">Interview Ready</option>
                <option value="needs_revision">Needs Revision</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Difficulty</label>
              <select
                value={topic.difficulty || 'Beginner'}
                onChange={(e) => onUpdateNode(topic.id, { difficulty: e.target.value })}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Study Time (Est / Actual)</label>
              <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                <input
                  type="number"
                  min="5"
                  step="5"
                  value={topic.estimatedMinutes || 30}
                  onChange={(e) => onUpdateNode(topic.id, { estimatedMinutes: Number(e.target.value) })}
                  className="w-12 bg-transparent outline-none"
                />
                <span className="text-slate-400">m / {topic.actualMinutes || 0}m</span>
              </div>
            </div>
          </div>

          {/* Learning Objective & Overview */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Learning Objective & Summary</label>
            <textarea
              rows={2}
              value={topic.overview || ''}
              onChange={(e) => onUpdateNode(topic.id, { overview: e.target.value })}
              placeholder="Write a concise objective for what you should master in this topic..."
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          {/* Tags & Documentation Links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">Tags</label>
              <div className="flex flex-wrap items-center gap-1.5">
                {(topic.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-medium"
                  >
                    #{tag}
                    <button
                      onClick={() => onUpdateNode(topic.id, { tags: topic.tags.filter((t) => t !== tag) })}
                      className="hover:text-rose-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && tagInput.trim()) {
                      e.preventDefault();
                      const clean = tagInput.trim().replace(/^#/, '');
                      if (!(topic.tags || []).includes(clean)) {
                        onUpdateNode(topic.id, { tags: [...(topic.tags || []), clean] });
                      }
                      setTagInput('');
                    }
                  }}
                  placeholder="+ Add tag & Enter"
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs outline-none w-32"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">Official Docs & Links</label>
              <div className="flex flex-wrap items-center gap-1.5">
                {(topic.docLinks || []).map((link, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs"
                  >
                    <a href={link} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline flex items-center gap-1">
                      Docs <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      onClick={() =>
                        onUpdateNode(topic.id, { docLinks: topic.docLinks.filter((_, i) => i !== idx) })
                      }
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <input
                  type="url"
                  value={docLinkInput}
                  onChange={(e) => setDocLinkInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && docLinkInput.trim()) {
                      e.preventDefault();
                      onUpdateNode(topic.id, { docLinks: [...(topic.docLinks || []), docLinkInput.trim()] });
                      setDocLinkInput('');
                    }
                  }}
                  placeholder="+ Paste URL & Enter"
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs outline-none w-40"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: 'all', label: 'All Sections' },
            { id: 'theory', label: 'Theory & Usage' },
            { id: 'code', label: `Code Snippets (${(topic.codeSnippets || []).length})` },
            { id: 'screenshots', label: `Screenshots (${(topic.screenshots || []).length})` },
            { id: 'qa', label: `Interview Q&A (${(topic.interviewQAs || []).length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                activeSection === tab.id
                  ? 'bg-slate-900 text-white dark:bg-indigo-600'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* B, C, D, G: THEORY, WHERE IS IT USED, PRACTICAL EXAMPLES & PERSONAL NOTES */}
        {(activeSection === 'all' || activeSection === 'theory') && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* B. Definition / Theory */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <h3 className="font-bold text-sm text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-2">
                B. Definition & Core Theory
              </h3>
              <textarea
                rows={7}
                value={topic.definition || ''}
                onChange={(e) => onUpdateNode(topic.id, { definition: e.target.value })}
                placeholder="Explain what it is, how it works internally, and key terminology..."
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 text-sm leading-relaxed outline-none focus:border-indigo-500"
              />
            </div>

            {/* C. Where Is It Used? */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <h3 className="font-bold text-sm text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-2">
                C. Where Is It Used? (Interview Focus)
              </h3>
              <textarea
                rows={7}
                value={topic.whereUsed || ''}
                onChange={(e) => onUpdateNode(topic.id, { whereUsed: e.target.value })}
                placeholder="Real-world automation scenarios, problems solved, advantages, and when to choose it..."
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 text-sm leading-relaxed outline-none focus:border-emerald-500"
              />
            </div>

            {/* D. Practical Examples */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <h3 className="font-bold text-sm text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-2">
                D. Practical Scenarios & Examples
              </h3>
              <textarea
                rows={6}
                value={topic.practicalExamples || ''}
                onChange={(e) => onUpdateNode(topic.id, { practicalExamples: e.target.value })}
                placeholder="Step-by-step workflow, expected input/output, edge cases..."
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 text-sm leading-relaxed outline-none focus:border-amber-500"
              />
            </div>

            {/* G. Personal Notes & Debugging Lessons */}
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <h3 className="font-bold text-sm text-violet-600 dark:text-violet-400 uppercase tracking-wider mb-2">
                G. Personal Notes & Debugging Tips
              </h3>
              <textarea
                rows={6}
                value={topic.personalNotes || ''}
                onChange={(e) => onUpdateNode(topic.id, { personalNotes: e.target.value })}
                placeholder="Mistakes encountered, debugging fixes, memory hooks..."
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 text-sm leading-relaxed outline-none focus:border-violet-500"
              />
            </div>
          </div>
        )}

        {/* E. CODE REPOSITORY (ACTUAL EDITABLE, COPYABLE TEXT) */}
        {(activeSection === 'all' || activeSection === 'code') && (
          <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-indigo-600" />
                  <span>E. Code Repository (Selectable & Copyable Text)</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Stored as clean UTF-8 text — ready to copy directly into VS Code or export in A4 PDFs
                </p>
              </div>
              <button
                onClick={() => {
                  setAddingSnippet(!addingSnippet);
                  setSnipTitle('');
                  setSnipDesc('');
                  setSnipCode('');
                }}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Code Snippet
              </button>
            </div>

            {addingSnippet && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-indigo-200 dark:border-indigo-900 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={snipTitle}
                    onChange={(e) => setSnipTitle(e.target.value)}
                    placeholder="Snippet Title (e.g., Auth Fixture)"
                    className="sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm outline-none"
                  />
                  <select
                    value={snipLang}
                    onChange={(e) => setSnipLang(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-medium"
                  >
                    {Object.keys(LANGUAGE_EXT).map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  value={snipDesc}
                  onChange={(e) => setSnipDesc(e.target.value)}
                  placeholder="Short description of what this code demonstrates..."
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs outline-none"
                />
                <textarea
                  rows={8}
                  value={snipCode}
                  onChange={(e) => setSnipCode(e.target.value)}
                  placeholder="Paste or type your code here..."
                  spellCheck={false}
                  className="w-full p-3.5 rounded-xl bg-slate-950 text-emerald-300 font-mono text-xs sm:text-sm leading-relaxed outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setAddingSnippet(false)}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-500"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (!snipTitle.trim() || !snipCode.trim()) return;
                      const newSnip = {
                        id: generateId(),
                        title: snipTitle.trim(),
                        language: snipLang,
                        description: snipDesc.trim(),
                        code: snipCode
                      };
                      onUpdateNode(topic.id, {
                        codeSnippets: [...(topic.codeSnippets || []), newSnip]
                      });
                      setAddingSnippet(false);
                      showToast('Saved code snippet!');
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                  >
                    Save Snippet
                  </button>
                </div>
              </div>
            )}

            {(topic.codeSnippets || []).length === 0 && !addingSnippet ? (
              <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                No code snippets saved yet. Click "+ Add Code Snippet" to store editable TypeScript, Python, Java, or SQL code.
              </div>
            ) : (
              <div className="space-y-4">
                {(topic.codeSnippets || []).map((snip) => {
                  const lines = snip.code.split('\n');
                  return (
                    <div
                      key={snip.id}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-950 text-slate-100"
                    >
                      <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">{snip.title}</span>
                            <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-mono font-bold">
                              {snip.language}
                            </span>
                          </div>
                          {snip.description && <p className="text-[11px] text-slate-400 mt-0.5">{snip.description}</p>}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleCopyCode(snip)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1 transition"
                          >
                            {copiedId === snip.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-emerald-400">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleDownloadCode(snip)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                            title="Download source file"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() =>
                              onUpdateNode(topic.id, {
                                codeSnippets: topic.codeSnippets.filter((s) => s.id !== snip.id)
                              })
                            }
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400"
                            title="Delete snippet"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Editable Code Area with Line Numbers */}
                      <div className="flex overflow-x-auto font-mono text-xs sm:text-[13px] leading-6">
                        <div className="py-3 px-3 bg-slate-900/60 text-slate-600 select-none text-right border-r border-slate-800/80">
                          {lines.map((_, i) => (
                            <div key={i}>{i + 1}</div>
                          ))}
                        </div>
                        <textarea
                          rows={Math.max(4, lines.length)}
                          value={snip.code}
                          spellCheck={false}
                          onChange={(e) => {
                            const updated = topic.codeSnippets.map((s) =>
                              s.id === snip.id ? { ...s, code: e.target.value } : s
                            );
                            onUpdateNode(topic.id, { codeSnippets: updated });
                          }}
                          className="flex-1 p-3 bg-transparent text-emerald-300 outline-none resize-y min-w-[300px] whitespace-pre"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* F. VISUAL REFERENCES / SCREENSHOTS (SEPARATE ACTUAL IMAGES) */}
        {(activeSection === 'all' || activeSection === 'screenshots') && (
          <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-base flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-sky-600" />
                  <span>F. Visual References & Screenshots</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Upload architecture diagrams, Playwright Trace Viewer captures, or Tosca scan screenshots
                </p>
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleScreenshotUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Upload className="w-4 h-4" /> Upload Screenshots
                </button>
              </div>
            </div>

            {(topic.screenshots || []).length === 0 ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer p-8 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-sky-400 rounded-2xl transition"
              >
                <ImageIcon className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Click to upload PNG, JPG, or WebP visual references
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Images are embedded with captions in your A4 Study-Book PDF exports
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {(topic.screenshots || []).map((img, idx) => (
                  <div
                    key={img.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-slate-800/50 flex flex-col"
                  >
                    <div className="relative group aspect-video bg-slate-100 dark:bg-slate-900 overflow-hidden">
                      <img
                        src={img.dataUrl}
                        alt={img.caption}
                        onClick={() => onZoomImage(img)}
                        className="w-full h-full object-contain cursor-zoom-in"
                      />
                      <button
                        onClick={() => onZoomImage(img)}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-900/70 text-white opacity-0 group-hover:opacity-100 transition"
                        title="Zoom Image"
                      >
                        <ZoomIn className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-2.5 flex items-center gap-2">
                      <input
                        type="text"
                        value={img.caption || ''}
                        onChange={(e) => {
                          const updated = topic.screenshots.map((s) =>
                            s.id === img.id ? { ...s, caption: e.target.value } : s
                          );
                          onUpdateNode(topic.id, { screenshots: updated });
                        }}
                        placeholder="Image caption..."
                        className="flex-1 bg-transparent text-xs font-medium outline-none"
                      />
                      <button
                        disabled={idx === 0}
                        onClick={() => {
                          const copy = [...topic.screenshots];
                          [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                          onUpdateNode(topic.id, { screenshots: copy });
                        }}
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                        title="Move left"
                      >
                        <ArrowUp className="w-3.5 h-3.5 -rotate-90" />
                      </button>
                      <button
                        onClick={() =>
                          onUpdateNode(topic.id, {
                            screenshots: topic.screenshots.filter((s) => s.id !== img.id)
                          })
                        }
                        className="p-1 text-slate-400 hover:text-rose-500"
                        title="Remove image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* H. INTERVIEW QUESTIONS & ANSWERS (WITH SELF-TEST HIDE/REVEAL) */}
        {(activeSection === 'all' || activeSection === 'qa') && (
          <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-bold text-base flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-emerald-600" />
                  <span>H. Technical Interview Questions & Self-Test</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Practice active recall by hiding answers and rating your confidence
                </p>
              </div>
              <div className="flex items-center gap-2">
                {(topic.interviewQAs || []).length > 0 && (
                  <button
                    onClick={() => {
                      if (hiddenAnswers.size > 0) setHiddenAnswers(new Set());
                      else setHiddenAnswers(new Set(topic.interviewQAs.map((q) => q.id)));
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold flex items-center gap-1.5"
                  >
                    {hiddenAnswers.size > 0 ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{hiddenAnswers.size > 0 ? 'Reveal All' : 'Hide All Answers'}</span>
                  </button>
                )}
                <button
                  onClick={() => setAddingQA(!addingQA)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add Q&A
                </button>
              </div>
            </div>

            {addingQA && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-emerald-200 dark:border-emerald-900 space-y-3">
                <input
                  type="text"
                  value={qaQuestion}
                  onChange={(e) => setQaQuestion(e.target.value)}
                  placeholder="Interview Question..."
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-medium outline-none"
                />
                <textarea
                  rows={3}
                  value={qaAnswer}
                  onChange={(e) => setQaAnswer(e.target.value)}
                  placeholder="Clear, structured model answer..."
                  className="w-full p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm outline-none"
                />
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={qaExample}
                    onChange={(e) => setQaExample(e.target.value)}
                    placeholder="Optional real-world example..."
                    className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs outline-none"
                  />
                  <select
                    value={qaDifficulty}
                    onChange={(e) => setQaDifficulty(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setAddingQA(false)}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-500"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (!qaQuestion.trim() || !qaAnswer.trim()) return;
                      const newQa = {
                        id: generateId(),
                        question: qaQuestion.trim(),
                        answer: qaAnswer.trim(),
                        example: qaExample.trim(),
                        difficulty: qaDifficulty,
                        confidence: 3
                      };
                      onUpdateNode(topic.id, {
                        interviewQAs: [...(topic.interviewQAs || []), newQa]
                      });
                      setQaQuestion('');
                      setQaAnswer('');
                      setQaExample('');
                      setAddingQA(false);
                      showToast('Added Interview Q&A!');
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                  >
                    Save Q&A
                  </button>
                </div>
              </div>
            )}

            {(topic.interviewQAs || []).length === 0 && !addingQA ? (
              <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                No interview questions added for this topic yet.
              </div>
            ) : (
              <div className="space-y-3">
                {(topic.interviewQAs || []).map((qa, idx) => {
                  const isHidden = hiddenAnswers.has(qa.id);
                  return (
                    <div
                      key={qa.id}
                      className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="font-bold text-sm text-slate-900 dark:text-white">
                          Q{idx + 1}. {qa.question}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold">
                            {qa.difficulty}
                          </span>
                          <button
                            onClick={() => toggleHideAnswer(qa.id)}
                            className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 text-[11px] font-semibold"
                          >
                            {isHidden ? 'Show Answer' : 'Hide'}
                          </button>
                          <button
                            onClick={() =>
                              onUpdateNode(topic.id, {
                                interviewQAs: topic.interviewQAs.filter((q) => q.id !== qa.id)
                              })
                            }
                            className="p-1 text-slate-400 hover:text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {isHidden ? (
                        <div
                          onClick={() => toggleHideAnswer(qa.id)}
                          className="cursor-pointer p-3 rounded-xl bg-slate-200/60 dark:bg-slate-800 text-xs text-slate-500 text-center font-medium"
                        >
                          Answer hidden for self-testing — click to reveal
                        </div>
                      ) : (
                        <div className="space-y-2 pt-1">
                          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                            {qa.answer}
                          </p>
                          {qa.example && (
                            <p className="text-xs text-slate-500 bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/70 dark:border-slate-700">
                              <strong>Example:</strong> {qa.example}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Confidence Star Rating */}
                      <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                        <span className="text-[11px] text-slate-400">Confidence Level:</span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              onClick={() => {
                                const updated = topic.interviewQAs.map((q) =>
                                  q.id === qa.id ? { ...q, confidence: star } : q
                                );
                                onUpdateNode(topic.id, { interviewQAs: updated });
                              }}
                              className="p-0.5"
                            >
                              <Star
                                className={`w-3.5 h-3.5 ${
                                  star <= (qa.confidence || 3)
                                    ? 'text-amber-400 fill-amber-400'
                                    : 'text-slate-300 dark:text-slate-600'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// VIEW 4: REVISION CENTRE (SPACED REPETITION & EXPLAIN WITHOUT NOTES)
// ============================================================================

function RevisionCentreView({ appState, hierarchy, todayKey, onUpdateNode, onOpenTopic, showToast }) {
  const [filterTab, setFilterTab] = useState('due'); // due | upcoming | all
  const [recallTopicId, setRecallTopicId] = useState(null);
  const [recallAttempt, setRecallAttempt] = useState('');
  const [notesRevealed, setNotesRevealed] = useState(false);
  const [selectedConfidence, setSelectedConfidence] = useState(4);

  const intervals = appState.settings.revisionIntervals || [1, 2, 7, 15, 30];

  const topicsList = useMemo(() => {
    return hierarchy.flatOrdered.filter((n) => n.type === 'topic' && !n.isArchived);
  }, [hierarchy]);

  const filteredTopics = useMemo(() => {
    return topicsList.filter((t) => {
      const nextRev = t.revisionMeta?.nextRevision || todayKey;
      if (filterTab === 'due') {
        return nextRev <= todayKey || t.knowledgeStatus === 'needs_revision';
      }
      if (filterTab === 'upcoming') {
        return nextRev > todayKey;
      }
      return true;
    });
  }, [topicsList, filterTab, todayKey]);

  const recallTopic = recallTopicId ? hierarchy.byId.get(recallTopicId) : null;

  const startRecallSession = (topic) => {
    setRecallTopicId(topic.id);
    setRecallAttempt('');
    setNotesRevealed(false);
    setSelectedConfidence(topic.revisionMeta?.confidence || 3);
  };

  const completeRevisionSession = () => {
    if (!recallTopic) return;
    const prevIdx = recallTopic.revisionMeta?.intervalIndex || 0;
    // Advance interval if confidence >= 3, else reset to Day 1
    const nextIdx = selectedConfidence >= 3 ? Math.min(intervals.length - 1, prevIdx + 1) : 0;
    const daysToAdd = intervals[nextIdx] || 1;
    const nextDate = getTodayKey(daysToAdd);

    const newHistoryEntry = {
      date: todayKey,
      confidence: selectedConfidence,
      notes: recallAttempt.trim().slice(0, 140)
    };

    onUpdateNode(recallTopic.id, {
      revisionMeta: {
        lastRevised: todayKey,
        nextRevision: nextDate,
        confidence: selectedConfidence,
        intervalIndex: nextIdx,
        history: [newHistoryEntry, ...(recallTopic.revisionMeta?.history || [])]
      }
    });

    showToast(`Revision logged! Next recall scheduled in ${daysToAdd} day(s) (${formatDisplayDate(nextDate)}).`);
    setRecallTopicId(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Spaced Repetition & Active Recall</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Default cycle: Day {intervals.join(' → Day ')} · Test your memory before revealing notes
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          {[
            { id: 'due', label: 'Due & Overdue' },
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'all', label: 'All Topics' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                filterTab === tab.id
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Topics Revision Grid */}
      {filteredTopics.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-12 rounded-2xl border border-slate-200 dark:border-slate-800 text-center">
          <BrainCircuit className="w-10 h-10 text-indigo-400 mx-auto mb-2" />
          <p className="font-semibold text-sm">No topics in this filter bucket.</p>
          <p className="text-xs text-slate-400 mt-1">Switch tabs to inspect upcoming schedules or all topics.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTopics.map((topic) => {
            const num = hierarchy.numberMap.get(topic.id);
            const path = (hierarchy.breadcrumbMap.get(topic.id) || []).slice(0, -1).join(' › ');
            const rev = topic.revisionMeta || {};
            const isDue = (rev.nextRevision || todayKey) <= todayKey;

            return (
              <div
                key={topic.id}
                className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      {num}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                        isDue
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                          : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      }`}
                    >
                      {isDue ? 'Due for Recall' : `Next: ${formatDisplayDate(rev.nextRevision)}`}
                    </span>
                  </div>

                  <h3
                    onClick={() => onOpenTopic(topic.id)}
                    className="font-bold text-base text-slate-900 dark:text-white hover:text-indigo-600 cursor-pointer"
                  >
                    {topic.title}
                  </h3>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">{path}</p>

                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Confidence:</span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= (rev.confidence || 1)
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-200 dark:text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                    <span>Last Revised: {rev.lastRevised ? formatDisplayDate(rev.lastRevised) : 'Never'}</span>
                    <span>{(rev.history || []).length} sessions</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => startRecallSession(topic)}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                  >
                    <BrainCircuit className="w-4 h-4" />
                    <span>Explain Without Notes</span>
                  </button>
                  <input
                    type="date"
                    value={rev.nextRevision || todayKey}
                    onChange={(e) =>
                      onUpdateNode(topic.id, {
                        revisionMeta: { ...rev, nextRevision: e.target.value }
                      })
                    }
                    className="px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] w-28"
                    title="Manually reschedule next revision"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* EXPLAIN WITHOUT NOTES ACTIVE RECALL MODAL */}
      {recallTopic && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Active Recall Mode · Notes Hidden
                </span>
                <h3 className="font-bold text-lg">
                  {hierarchy.numberMap.get(recallTopic.id)} {recallTopic.title}
                </h3>
              </div>
              <button onClick={() => setRecallTopicId(null)} className="p-1.5 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Left: User Memory Scratchpad */}
              <div className="flex flex-col space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  1. Explain this topic in your own words from memory:
                </label>
                <textarea
                  rows={12}
                  autoFocus
                  value={recallAttempt}
                  onChange={(e) => setRecallAttempt(e.target.value)}
                  placeholder="Write down the definition, how it works, real-world usage, and key edge cases before revealing your notes..."
                  className="flex-1 w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm leading-relaxed outline-none focus:border-indigo-500"
                />
              </div>

              {/* Right: Hidden / Revealed Reference Notes */}
              <div className="flex flex-col space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    2. Original Study Notes Comparison:
                  </label>
                  <button
                    onClick={() => setNotesRevealed(!notesRevealed)}
                    className="px-3 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 text-xs font-semibold flex items-center gap-1"
                  >
                    {notesRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{notesRevealed ? 'Hide Notes' : 'Reveal Original Notes'}</span>
                  </button>
                </div>

                {!notesRevealed ? (
                  <div
                    onClick={() => setNotesRevealed(true)}
                    className="flex-1 min-h-[240px] rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col items-center justify-center p-6 text-center cursor-pointer hover:border-indigo-400 transition"
                  >
                    <EyeOff className="w-8 h-8 text-slate-300 mb-2" />
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                      Notes are intentionally concealed
                    </p>
                    <p className="text-xs text-slate-400 mt-1 max-w-xs">
                      Attempt your explanation on the left first, then click here to compare side-by-side.
                    </p>
                  </div>
                ) : (
                  <div className="flex-1 p-4 rounded-2xl bg-amber-50/40 dark:bg-slate-800/80 border border-amber-200/70 dark:border-slate-700 overflow-y-auto space-y-3 text-xs sm:text-sm">
                    <div>
                      <strong className="text-indigo-600 dark:text-indigo-400 block text-xs uppercase">Definition:</strong>
                      <p className="whitespace-pre-line mt-0.5">{recallTopic.definition || 'No definition recorded.'}</p>
                    </div>
                    <div>
                      <strong className="text-emerald-600 dark:text-emerald-400 block text-xs uppercase">
                        Where Is It Used:
                      </strong>
                      <p className="whitespace-pre-line mt-0.5">{recallTopic.whereUsed || 'No usage notes recorded.'}</p>
                    </div>
                    {recallTopic.personalNotes && (
                      <div>
                        <strong className="text-violet-600 dark:text-violet-400 block text-xs uppercase">
                          Personal Takeaways:
                        </strong>
                        <p className="whitespace-pre-line mt-0.5">{recallTopic.personalNotes}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Footer: Confidence Rating & Schedule Next Revision */}
            <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Rate Recall Confidence:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => setSelectedConfidence(rating)}
                      className={`w-8 h-8 rounded-xl text-xs font-bold border transition ${
                        selectedConfidence === rating
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {rating}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 justify-end">
                <button
                  onClick={() => setRecallTopicId(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500"
                >
                  Cancel
                </button>
                <button
                  onClick={completeRevisionSession}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs"
                >
                  Log Revision & Schedule Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// VIEW 5: ANALYTICS & PROGRESS TRACKING
// ============================================================================

function AnalyticsView({ appState, hierarchy, metrics }) {
  // 28-Day Activity Heatmap
  const heatmapDays = useMemo(() => {
    const minutesByDate = new Map();
    appState.studySessions.forEach((s) => {
      minutesByDate.set(s.date, (minutesByDate.get(s.date) || 0) + (s.minutes || 0));
    });
    appState.routines.forEach((r) => {
      r.completedDates.forEach((d) => {
        minutesByDate.set(d, (minutesByDate.get(d) || 0) + 15);
      });
    });

    return Array.from({ length: 28 }, (_, i) => {
      const dateStr = getTodayKey(i - 27);
      const score = minutesByDate.get(dateStr) || 0;
      return { date: dateStr, score };
    });
  }, [appState.studySessions, appState.routines]);

  const maxWeeklyMins = Math.max(60, ...metrics.last7Days.map((d) => d.minutes));

  const completedPct = metrics.totalTopics > 0 ? Math.round((metrics.completedTopics / metrics.totalTopics) * 100) : 0;
  const inProgPct = metrics.totalTopics > 0 ? Math.round((metrics.inProgressTopics / metrics.totalTopics) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Learning Analytics & Progress</h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Live metrics computed directly from leaf topics, study sessions, and daily habit streaks
        </p>
      </div>

      {/* Top Overview Row: Donut Breakdown + 7-Day Study Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Overall Topic Completion Donut Card */}
        <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <h3 className="font-bold text-base mb-4">Master Library Completion Breakdown</h3>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* CSS Conic-Gradient Donut Ring */}
            <div
              className="w-36 h-36 rounded-full flex items-center justify-center shrink-0 relative"
              style={{
                background: `conic-gradient(#10b981 0% ${completedPct}%, #f59e0b ${completedPct}% ${
                  completedPct + inProgPct
                }%, #e2e8f0 ${completedPct + inProgPct}% 100%)`
              }}
            >
              <div className="w-24 h-24 rounded-full bg-white dark:bg-slate-900 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold">{completedPct}%</span>
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Completed</span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40">
                <span className="font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Completed Topics
                </span>
                <span className="font-bold text-sm">{metrics.completedTopics}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/40">
                <span className="font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> In Progress
                </span>
                <span className="font-bold text-sm">{metrics.inProgressTopics}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800">
                <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400" /> Pending
                </span>
                <span className="font-bold text-sm">{metrics.pendingTopics}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40">
                <span className="font-semibold text-indigo-800 dark:text-indigo-300 flex items-center gap-2">
                  <Award className="w-3.5 h-3.5 text-indigo-600" /> Interview Ready
                </span>
                <span className="font-bold text-sm">
                  {metrics.interviewReadyTopics} / {metrics.totalTopics}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 7-Day Study Time Bar Graph */}
        <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base">7-Day Deep Study Volume</h3>
              <p className="text-xs text-slate-400">Minutes logged via Focus Timer & study sessions</p>
            </div>
            <span className="px-3 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
              {metrics.weeklyTotalMinutes} mins total
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-40 pt-4">
            {metrics.last7Days.map((day) => {
              const barPct = Math.max(8, Math.round((day.minutes / maxWeeklyMins) * 100));
              return (
                <div key={day.date} className="flex flex-col items-center h-full justify-end gap-1.5">
                  <span className="text-[10px] font-bold text-slate-500">{day.minutes}m</span>
                  <div className="w-full max-w-[36px] bg-slate-100 dark:bg-slate-800 rounded-xl h-28 flex items-end overflow-hidden">
                    <div
                      className="w-full bg-gradient-to-t from-indigo-600 to-violet-500 rounded-xl transition-all duration-300"
                      style={{ height: `${barPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500">{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Module-Wise Progress Cards */}
      <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <h3 className="font-bold text-base">Module-Wise Progress & Interview Readiness</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {metrics.moduleStats.map((mod) => (
            <div
              key={mod.id}
              className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-indigo-600 text-white">
                    {mod.number}
                  </span>
                  <span className="font-bold text-sm">{mod.title}</span>
                </div>
                <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{mod.pct}%</span>
              </div>

              <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all"
                  style={{ width: `${mod.pct}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1">
                <span>Total: <strong>{mod.total}</strong></span>
                <span className="text-emerald-600 dark:text-emerald-400">Done: <strong>{mod.completed}</strong></span>
                <span className="text-amber-600 dark:text-amber-400">Active: <strong>{mod.inProgress}</strong></span>
                <span>Pending: <strong>{mod.pending}</strong></span>
                <span className="text-indigo-600 dark:text-indigo-400">Ready: <strong>{mod.interviewReady}</strong></span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 28-Day Consistency Calendar Heatmap */}
      <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold text-base">28-Day Study & Habit Consistency Heatmap</h3>
            <p className="text-xs text-slate-400">Darker emerald squares represent higher combined study & habit activity</p>
          </div>
          <span className="text-xs font-bold text-amber-600 flex items-center gap-1">
            <Flame className="w-4 h-4" /> {metrics.streak}-Day Streak
          </span>
        </div>

        <div className="grid grid-cols-7 sm:grid-cols-14 gap-2">
          {heatmapDays.map((day) => {
            let colorClass = 'bg-slate-100 dark:bg-slate-800 text-slate-400';
            if (day.score >= 75) colorClass = 'bg-emerald-600 text-white';
            else if (day.score >= 45) colorClass = 'bg-emerald-400 text-slate-900';
            else if (day.score > 0) colorClass = 'bg-emerald-200 dark:bg-emerald-900/70 text-emerald-900 dark:text-emerald-200';

            return (
              <div
                key={day.date}
                title={`${day.date}: ${day.score} activity pts`}
                className={`aspect-square rounded-xl flex flex-col items-center justify-center text-[10px] font-bold ${colorClass}`}
              >
                <span>{day.date.slice(8)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// VIEW 6: PRINTABLE A4 PDF STUDY-BOOK EXPORT CENTRE
// ============================================================================

function PdfExportCentreView({ appState, hierarchy, showToast }) {
  const [selectedScopeId, setSelectedScopeId] = useState('ALL');
  const [sections, setSections] = useState({
    coverAndToc: true,
    overview: true,
    definition: true,
    whereUsed: true,
    practicalExamples: true,
    codeSnippets: true,
    screenshots: true,
    personalNotes: true,
    interviewQAs: true,
    statusBadge: true
  });

  const exportNodes = useMemo(() => {
    if (selectedScopeId === 'ALL') {
      return hierarchy.flatOrdered.filter((n) => !n.isArchived);
    }
    return getSubtreeNodes(selectedScopeId, hierarchy.childrenMap, hierarchy.byId, false);
  }, [selectedScopeId, hierarchy]);

  const exportTitle = useMemo(() => {
    if (selectedScopeId === 'ALL') return 'Complete Personal Learning Study Book';
    const node = hierarchy.byId.get(selectedScopeId);
    if (!node) return 'Study Book';
    return `${hierarchy.numberMap.get(node.id)} ${node.title}`; 
  }, [selectedScopeId, hierarchy]);

  const toggleSection = (key) => {
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  /**
   * Opens a dedicated print-ready A4 HTML window with exact @page A4 CSS rules,
   * preserving 100% selectable monospace code text, aspect-ratio screenshots,
   * cover page, Table of Contents, and latest hierarchical numbering.
   */
  const handlePrintOrSavePdf = () => {
    const printWin = window.open('', '_blank', 'width=960,height=840');
    if (!printWin) {
      showToast('Please allow popups in your browser to generate the A4 PDF preview.', 'error');
      return;
    }

    const previewElement = document.getElementById('a4-study-book-document');
    if (!previewElement) return;

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>${exportTitle} - A4 Study Book</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 18mm 16mm 18mm 16mm;
          }
          * {
            box-sizing: border-box;
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            color: #111827;
            background: #ffffff;
            line-height: 1.55;
            font-size: 11pt;
            margin: 0;
            padding: 0;
          }
          .cover-page {
            page-break-after: always;
            min-height: 240mm;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            border: 1.5pt solid #1f2937;
            padding: 24mm 18mm;
          }
          .toc-page {
            page-break-after: always;
          }
          h1 { font-size: 24pt; margin: 0 0 8pt 0; color: #0f172a; }
          h2 { font-size: 15pt; margin: 18pt 0 6pt 0; border-bottom: 1pt solid #cbd5e1; padding-bottom: 3pt; page-break-after: avoid; }
          h3 { font-size: 12.5pt; margin: 14pt 0 4pt 0; color: #1e293b; page-break-after: avoid; }
          h4 { font-size: 10pt; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; margin: 10pt 0 3pt 0; page-break-after: avoid; }
          p { margin: 0 0 8pt 0; white-space: pre-line; }
          .badge {
            display: inline-block;
            border: 0.75pt solid #64748b;
            padding: 1pt 5pt;
            font-size: 8.5pt;
            border-radius: 3pt;
            margin-right: 4pt;
          }
          pre {
            font-family: "Fira Code", "JetBrains Mono", Consolas, "Courier New", monospace;
            font-size: 9pt;
            line-height: 1.45;
            background: #f8fafc;
            border: 0.75pt solid #94a3b8;
            border-left: 3pt solid #334155;
            padding: 8pt 10pt;
            white-space: pre-wrap;
            word-break: break-word;
            page-break-inside: avoid;
            margin: 6pt 0 10pt 0;
          }
          .screenshot-box {
            page-break-inside: avoid;
            margin: 8pt 0 12pt 0;
            text-align: center;
            border: 0.5pt solid #cbd5e1;
            padding: 6pt;
          }
          .screenshot-box img {
            max-width: 100%;
            max-height: 110mm;
            object-fit: contain;
          }
          .qa-box {
            border-left: 2pt solid #475569;
            padding-left: 8pt;
            margin: 6pt 0 10pt 0;
            page-break-inside: avoid;
          }
          .toc-row {
            display: flex;
            justify-content: space-between;
            border-bottom: 0.5pt dotted #cbd5e1;
            padding: 3pt 0;
            font-size: 10pt;
          }
        </style>
      </head>
      <body>
        ${previewElement.innerHTML}
        <script>
          window.onload = function() {
            setTimeout(function() { window.print(); }, 250);
          };
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
  };

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Printable A4 PDF Study-Book Generator</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Select any module, subfolder, or topic · Preserves latest drag-and-drop numbering & selectable text code
          </p>
        </div>

        <button
          onClick={handlePrintOrSavePdf}
          className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm transition shrink-0"
        >
          <Printer className="w-4 h-4" />
          <span>Generate & Print A4 PDF</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT CONFIGURATION PANEL */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                1. Choose Scope (Module / Subfolder / Topic)
              </label>
              <select
                value={selectedScopeId}
                onChange={(e) => setSelectedScopeId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold outline-none"
              >
                <option value="ALL">Entire Master Library ({hierarchy.flatOrdered.length} items)</option>
                {hierarchy.flatOrdered
                  .filter((n) => !n.isArchived)
                  .map((node) => {
                    const num = hierarchy.numberMap.get(node.id);
                    const depth = hierarchy.depthMap.get(node.id) || 0;
                    const indent = '\u00A0\u00A0'.repeat(depth);
                    return (
                      <option key={node.id} value={node.id}>
                        {indent}
                        {num} {node.title} {node.type === 'category' ? '(Folder)' : ''}
                      </option>
                    );
                  })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                2. Included Study-Book Sections
              </label>
              <div className="space-y-2">
                {[
                  { key: 'coverAndToc', label: 'Cover Page & Table of Contents' },
                  { key: 'statusBadge', label: 'Mastery & Difficulty Metadata' },
                  { key: 'overview', label: 'Topic Overview & Objectives' },
                  { key: 'definition', label: 'Definition & Core Theory' },
                  { key: 'whereUsed', label: 'Where Is It Used?' },
                  { key: 'practicalExamples', label: 'Practical Examples' },
                  { key: 'codeSnippets', label: 'Code Snippets (Selectable Text)' },
                  { key: 'screenshots', label: 'Screenshots & Captions' },
                  { key: 'personalNotes', label: 'Personal Notes & Tips' },
                  { key: 'interviewQAs', label: 'Interview Questions & Answers' }
                ].map((opt) => (
                  <label
                    key={opt.key}
                    className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer text-xs font-medium"
                  >
                    <input
                      type="checkbox"
                      checked={sections[opt.key]}
                      onChange={() => toggleSection(opt.key)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT LIVE A4 PAPER PREVIEW */}
        <div className="lg:col-span-8">
          <div className="bg-slate-200/70 dark:bg-slate-800/60 p-3 sm:p-6 rounded-2xl overflow-x-auto">
            <div
              id="a4-study-book-document"
              className="bg-white text-slate-900 mx-auto shadow-xl p-6 sm:p-12 max-w-[210mm] min-h-[297mm] text-sm leading-relaxed"
            >
              {/* COVER PAGE */}
              {sections.coverAndToc && (
                <div className="cover-page border-2 border-slate-800 p-8 sm:p-12 mb-10 flex flex-col justify-between min-h-[520px]">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">
                      Kinetix LMS · Personal Technical Study Book
                    </div>
                    <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-950 tracking-tight mb-3">
                      {exportTitle}
                    </h1>
                    <p className="text-sm text-slate-600">
                      Structured Reference Guide, Code Repository & Interview Preparation Notes
                    </p>
                  </div>

                  <div className="border-t border-slate-300 pt-4 text-xs text-slate-600 flex flex-wrap justify-between gap-2">
                    <span>Prepared by: <strong>{appState.settings.userName || 'Learner'}</strong></span>
                    <span>Export Date: <strong>{todayFormatted}</strong></span>
                    <span>Total Items: <strong>{exportNodes.length}</strong></span>
                  </div>
                </div>
              )}

              {/* TABLE OF CONTENTS */}
              {sections.coverAndToc && (
                <div className="toc-page mb-10 pb-6 border-b-2 border-slate-300">
                  <h2 className="text-lg font-bold uppercase tracking-wider border-b border-slate-300 pb-2 mb-4">
                    Table of Contents
                  </h2>
                  <div className="space-y-1.5">
                    {exportNodes.map((node) => {
                      const num = hierarchy.numberMap.get(node.id);
                      const depth = hierarchy.depthMap.get(node.id) || 0;
                      return (
                        <div
                          key={node.id}
                          style={{ paddingLeft: `${depth * 14}px` }}
                          className={`toc-row flex justify-between text-xs border-b border-dotted border-slate-300 py-1 ${
                            node.type === 'category' ? 'font-bold text-slate-900' : 'text-slate-700'
                          }`}
                        >
                          <span>
                            {num} {node.title}
                          </span>
                          <span className="uppercase text-[10px] text-slate-400">
                            {node.type === 'category' ? 'Section' : node.difficulty || 'Topic'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* CONTENT BODY */}
              <div className="space-y-8">
                {exportNodes.map((node) => {
                  const num = hierarchy.numberMap.get(node.id);
                  if (node.type === 'category') {
                    return (
                      <div key={node.id} className="pt-4 border-b-2 border-slate-800 pb-2">
                        <h2 className="text-xl font-extrabold text-slate-950">
                          {num} {node.title}
                        </h2>
                        {sections.overview && node.overview && (
                          <p className="text-xs text-slate-600 mt-1">{node.overview}</p>
                        )}
                      </div>
                    );
                  }

                  return (
                    <article key={node.id} className="pb-6 border-b border-slate-200 space-y-3">
                      <div>
                        <h3 className="text-base sm:text-lg font-bold text-slate-950">
                          {num} {node.title}
                        </h3>
                        {sections.statusBadge && (
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            <span className="badge text-[10px] px-2 py-0.5 border border-slate-400 rounded">
                              Difficulty: {node.difficulty || 'Beginner'}
                            </span>
                            <span className="badge text-[10px] px-2 py-0.5 border border-slate-400 rounded">
                              Mastery: {(KNOWLEDGE_STATUS_META[node.knowledgeStatus] || KNOWLEDGE_STATUS_META.not_learned).label}
                            </span>
                            <span className="badge text-[10px] px-2 py-0.5 border border-slate-400 rounded">
                              Status: {(TASK_STATUS_META[node.status] || TASK_STATUS_META.pending).label}
                            </span>
                          </div>
                        )}
                      </div>

                      {sections.overview && node.overview && (
                        <div>
                          <h4 className="text-xs font-bold uppercase text-slate-500">Overview</h4>
                          <p className="text-xs sm:text-sm text-slate-800 whitespace-pre-line">{node.overview}</p>
                        </div>
                      )}

                      {sections.definition && node.definition && (
                        <div>
                          <h4 className="text-xs font-bold uppercase text-slate-500">Definition & Theory</h4>
                          <p className="text-xs sm:text-sm text-slate-800 whitespace-pre-line">{node.definition}</p>
                        </div>
                      )}

                      {sections.whereUsed && node.whereUsed && (
                        <div>
                          <h4 className="text-xs font-bold uppercase text-slate-500">Where Is It Used?</h4>
                          <p className="text-xs sm:text-sm text-slate-800 whitespace-pre-line">{node.whereUsed}</p>
                        </div>
                      )}

                      {sections.practicalExamples && node.practicalExamples && (
                        <div>
                          <h4 className="text-xs font-bold uppercase text-slate-500">Practical Examples</h4>
                          <p className="text-xs sm:text-sm text-slate-800 whitespace-pre-line">{node.practicalExamples}</p>
                        </div>
                      )}

                      {sections.codeSnippets && (node.codeSnippets || []).length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase text-slate-500">Code Examples</h4>
                          {node.codeSnippets.map((snip) => (
                            <div key={snip.id}>
                              <div className="text-xs font-bold text-slate-800 mb-1">
                                {snip.title} ({snip.language})
                              </div>
                              <pre className="font-mono text-xs bg-slate-50 border border-slate-300 border-l-4 border-l-slate-800 p-3 rounded whitespace-pre-wrap break-words">
                                {snip.code}
                              </pre>
                            </div>
                          ))}
                        </div>
                      )}

                      {sections.screenshots && (node.screenshots || []).length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase text-slate-500">Visual References</h4>
                          {node.screenshots.map((img) => (
                            <div key={img.id} className="screenshot-box border border-slate-300 p-2 rounded text-center">
                              <img src={img.dataUrl} alt={img.caption} className="max-h-72 mx-auto object-contain" />
                              {img.caption && <p className="text-xs text-slate-600 mt-1 font-medium">{img.caption}</p>}
                            </div>
                          ))}
                        </div>
                      )}

                      {sections.personalNotes && node.personalNotes && (
                        <div>
                          <h4 className="text-xs font-bold uppercase text-slate-500">Personal Notes</h4>
                          <p className="text-xs sm:text-sm text-slate-800 whitespace-pre-line">{node.personalNotes}</p>
                        </div>
                      )}

                      {sections.interviewQAs && (node.interviewQAs || []).length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase text-slate-500">Interview Questions & Answers</h4>
                          {node.interviewQAs.map((qa, qIdx) => (
                            <div key={qa.id} className="qa-box border-l-2 border-slate-700 pl-3 py-1">
                              <div className="text-xs font-bold text-slate-900">
                                Q{qIdx + 1}. {qa.question}
                              </div>
                              <p className="text-xs text-slate-700 mt-0.5 whitespace-pre-line">{qa.answer}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SETTINGS, JSON BACKUP / RESTORE & DATA RESET MODAL
// ============================================================================

function SettingsModal({ appState, setAppState, onClose, showToast, createSeedData }) {
  const [userName, setUserName] = useState(appState.settings.userName || '');
  const [pomodoroMinutes, setPomodoroMinutes] = useState(appState.settings.pomodoroMinutes || 25);
  const [intervalsText, setIntervalsText] = useState((appState.settings.revisionIntervals || [1, 2, 7, 15, 30]).join(', '));
  const restoreInputRef = useRef(null);

  const handleSaveSettings = () => {
    const parsedIntervals = intervalsText
      .split(',')
      .map((x) => parseInt(x.trim(), 10))
      .filter((n) => !isNaN(n) && n > 0);

    setAppState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        userName: userName.trim() || 'Learner',
        pomodoroMinutes: Math.max(5, Math.min(120, Number(pomodoroMinutes) || 25)),
        revisionIntervals: parsedIntervals.length ? parsedIntervals : [1, 2, 7, 15, 30]
      }
    }));
    showToast('Settings saved!');
    onClose();
  };

  const handleExportBackupJson = () => {
    const blob = new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kinetix_lms_backup_${getTodayKey(0)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Full JSON Backup downloaded!');
  };

  const handleRestoreBackupJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (parsed && Array.isArray(parsed.nodes) && parsed.settings) {
          setAppState(parsed);
          showToast('Backup restored successfully!');
          onClose();
        } else {
          showToast('Invalid Kinetix LMS backup file format.', 'error');
        }
      } catch {
        showToast('Could not parse JSON backup file.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="font-bold text-base flex items-center gap-2">
            <Sliders className="w-4 h-4 text-indigo-600" />
            <span>Preferences & Data Synchronization</span>
          </h3>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">Your Name (appears on PDF Covers)</label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Pomodoro Duration (mins)</label>
              <input
                type="number"
                min="5"
                max="120"
                value={pomodoroMinutes}
                onChange={(e) => setPomodoroMinutes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Revision Intervals (days)</label>
              <input
                type="text"
                value={intervalsText}
                onChange={(e) => setIntervalsText(e.target.value)}
                placeholder="1, 2, 7, 15, 30"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Backup, Restore & Reset Section */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Database className="w-4 h-4 text-indigo-500" />
            <span>Account Cloud Sync & JSON Backup</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Changes sync to your private account and are cached in this browser. Export a JSON snapshot for an extra backup.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleExportBackupJson}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export JSON Backup
            </button>

            <input
              ref={restoreInputRef}
              type="file"
              accept=".json"
              onChange={handleRestoreBackupJson}
              className="hidden"
            />
            <button
              onClick={() => restoreInputRef.current?.click()}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" /> Restore JSON
            </button>

            <button
              onClick={() => {
                setAppState(createSeedData());
                showToast('Demo library restored.');
                onClose();
              }}
              className="px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-semibold flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Reset Demo Data
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500">
            Close
          </button>
          <button
            onClick={handleSaveSettings}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
}