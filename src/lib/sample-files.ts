import { FileNode } from '@/types';

export const initialFileTree: FileNode[] = [
  {
    id: 'folder-1',
    name: 'src',
    type: 'folder',
    path: '/src',
    isExpanded: true,
    children: [
      {
        id: 'folder-2',
        name: 'components',
        type: 'folder',
        path: '/src/components',
        isExpanded: true,
        children: [
          {
            id: 'file-1',
            name: 'Button.tsx',
            type: 'file',
            path: '/src/components/Button.tsx',
            language: 'typescript',
            content: `import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  disabled?: boolean;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
}: ButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-colors';
  
  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300',
    ghost: 'bg-transparent hover:bg-gray-100',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  return (
    <button
      className={\`\${baseStyles} \${variants[variant]} \${sizes[size]}\`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
`,
          },
          {
            id: 'file-2',
            name: 'Card.tsx',
            type: 'file',
            path: '/src/components/Card.tsx',
            language: 'typescript',
            content: `import React from 'react';

interface CardProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}

export function Card({ title, description, children, className = '' }: CardProps) {
  return (
    <div className={\`bg-white rounded-xl shadow-lg p-6 \${className}\`}>
      <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
      {description && (
        <p className="mt-2 text-gray-600">{description}</p>
      )}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
`,
          },
          {
            id: 'file-3',
            name: 'index.ts',
            type: 'file',
            path: '/src/components/index.ts',
            language: 'typescript',
            content: `export { Button } from './Button';
export { Card } from './Card';
`,
          },
        ],
      },
      {
        id: 'folder-3',
        name: 'hooks',
        type: 'folder',
        path: '/src/hooks',
        isExpanded: false,
        children: [
          {
            id: 'file-4',
            name: 'useLocalStorage.ts',
            type: 'file',
            path: '/src/hooks/useLocalStorage.ts',
            language: 'typescript',
            content: `import { useState, useEffect } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('Error reading localStorage:', error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error('Error writing to localStorage:', error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue] as const;
}
`,
          },
          {
            id: 'file-5',
            name: 'useDebounce.ts',
            type: 'file',
            path: '/src/hooks/useDebounce.ts',
            language: 'typescript',
            content: `import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}
`,
          },
        ],
      },
      {
        id: 'folder-4',
        name: 'utils',
        type: 'folder',
        path: '/src/utils',
        isExpanded: false,
        children: [
          {
            id: 'file-6',
            name: 'api.ts',
            type: 'file',
            path: '/src/utils/api.ts',
            language: 'typescript',
            content: `const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface RequestOptions extends RequestInit {
  params?: Record<string, string>;
}

async function fetchAPI<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, ...fetchOptions } = options;
  
  let url = \`\${API_BASE_URL}\${endpoint}\`;
  
  if (params) {
    const searchParams = new URLSearchParams(params);
    url += \`?\${searchParams.toString()}\`;
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers: {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    },
  });

  if (!response.ok) {
    throw new Error(\`API Error: \${response.status} \${response.statusText}\`);
  }

  return response.json();
}

export const api = {
  get: <T>(endpoint: string, options?: RequestOptions) => 
    fetchAPI<T>(endpoint, { ...options, method: 'GET' }),
    
  post: <T>(endpoint: string, data: unknown, options?: RequestOptions) =>
    fetchAPI<T>(endpoint, { ...options, method: 'POST', body: JSON.stringify(data) }),
    
  put: <T>(endpoint: string, data: unknown, options?: RequestOptions) =>
    fetchAPI<T>(endpoint, { ...options, method: 'PUT', body: JSON.stringify(data) }),
    
  delete: <T>(endpoint: string, options?: RequestOptions) =>
    fetchAPI<T>(endpoint, { ...options, method: 'DELETE' }),
};
`,
          },
          {
            id: 'file-7',
            name: 'helpers.ts',
            type: 'file',
            path: '/src/utils/helpers.ts',
            language: 'typescript',
            content: `export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\\w\\s-]/g, '')
    .replace(/[\\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), wait);
  };
}
`,
          },
        ],
      },
      {
        id: 'file-8',
        name: 'App.tsx',
        type: 'file',
        path: '/src/App.tsx',
        language: 'typescript',
        content: `import React from 'react';
import { Button, Card } from './components';

function App() {
  const [count, setCount] = React.useState(0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-8">
          Welcome to My App
        </h1>
        
        <Card
          title="Interactive Counter"
          description="Click the button to increment the counter"
          className="mb-6"
        >
          <div className="flex items-center gap-4">
            <span className="text-3xl font-bold text-blue-600">{count}</span>
            <Button onClick={() => setCount(c => c + 1)}>
              Increment
            </Button>
            <Button variant="secondary" onClick={() => setCount(0)}>
              Reset
            </Button>
          </div>
        </Card>

        <Card title="Getting Started">
          <ul className="space-y-2 text-gray-700">
            <li>✨ Edit components in <code>src/components</code></li>
            <li>🎨 Customize styles with Tailwind CSS</li>
            <li>🚀 Build amazing user interfaces</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

export default App;
`,
      },
      {
        id: 'file-9',
        name: 'main.tsx',
        type: 'file',
        path: '/src/main.tsx',
        language: 'typescript',
        content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`,
      },
      {
        id: 'file-10',
        name: 'index.css',
        type: 'file',
        path: '/src/index.css',
        language: 'css',
        content: `@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --primary: #3b82f6;
  --secondary: #64748b;
  --accent: #8b5cf6;
}

body {
  font-family: 'Inter', system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

@layer components {
  .btn-primary {
    @apply bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors;
  }
  
  .card {
    @apply bg-white rounded-xl shadow-lg p-6;
  }
}
`,
      },
    ],
  },
  {
    id: 'file-11',
    name: 'package.json',
    type: 'file',
    path: '/package.json',
    language: 'json',
    content: `{
  "name": "my-awesome-app",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext ts,tsx",
    "test": "vitest"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.0.0",
    "autoprefixer": "^10.4.14",
    "postcss": "^8.4.24",
    "tailwindcss": "^3.3.0",
    "typescript": "^5.0.0",
    "vite": "^4.4.0"
  }
}
`,
  },
  {
    id: 'file-12',
    name: 'tsconfig.json',
    type: 'file',
    path: '/tsconfig.json',
    language: 'json',
    content: `{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
`,
  },
  {
    id: 'file-13',
    name: 'README.md',
    type: 'file',
    path: '/README.md',
    language: 'markdown',
    content: `# My Awesome App

A modern React application built with TypeScript, Vite, and Tailwind CSS.

## Features

- ⚡️ Lightning fast with Vite
- 🎨 Beautiful UI with Tailwind CSS
- 📦 Type-safe with TypeScript
- 🧩 Modular component architecture

## Getting Started

\`\`\`bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
\`\`\`

## Project Structure

\`\`\`
src/
├── components/     # Reusable UI components
├── hooks/          # Custom React hooks
├── utils/          # Utility functions
├── App.tsx         # Main application component
└── main.tsx        # Application entry point
\`\`\`

## License

MIT © 2024
`,
  },
  {
    id: 'file-14',
    name: '.gitignore',
    type: 'file',
    path: '/.gitignore',
    language: 'plaintext',
    content: `# Dependencies
node_modules/
.pnp
.pnp.js

# Build outputs
dist/
build/
.next/
out/

# Environment files
.env
.env.local
.env.*.local

# IDE
.idea/
.vscode/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
*.log
npm-debug.log*

# Testing
coverage/
`,
  },
];

