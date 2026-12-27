<div align="center">
  <img src="src/assets/know-logo.png" alt="Know Logo" width="200" height="auto" />

# Welcome to Know 🎨

  <img src="src/assets/hero1.png" alt="Know Platform Welcome" width="600" height="auto" />

### _Connecting Artists with Art Lovers Worldwide_

[![Next.js](https://img.shields.io/badge/Next.js-15.5-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-blue?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.1.3-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)

</div>

---

## 📖 About Know

**Know** is an art marketplace frontend connecting artists and art collectors. Artists can manage artwork and profiles, while buyers can discover, save, and order artwork.

### ✨ Key Features

- 🖼️ **Artist tools** - Create and edit artwork listings with descriptions, sizes, categories, tags, and privacy settings
- 🔍 **Explore** - Discover artwork with category and preference selection, price and availability filters, sorting, and semantic search
- ❤️ **Community** - Like artwork, comment on posts, and follow artists
- 🗂️ **Collections** - Create collections and organize artwork
- 🛍️ **Buyer dashboard** - Manage cart items and quantities, and review pending and completed orders
- 🚚 **Checkout flow** - Enter shipping information, select a payment method, review an order, and view the completion screen
- 🎯 **Personalization** - Choose preferred art styles and categories
- 🔐 **Accounts** - Sign up, sign in with email or Google, verify email with a code, and recover a password
- 📊 **Artist insights** - View artist and sales metrics, followers, and post performance
- 🔔 **Notifications** - View and manage account notifications

---

## 🏗️ Architecture

### Frontend Architecture Overview

```
know_frontend/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/              # Sign-in, sign-up, verification, and recovery
│   │   ├── (root)/              # Landing page
│   │   ├── artist-profile/      # Artist profile and artwork
│   │   ├── buyer-profile/       # Cart and order dashboard
│   │   ├── checkout/            # Shipping and payment checkout screens
│   │   ├── collections/         # Create and view collections
│   │   ├── explore/             # Artwork discovery
│   │   ├── personalize/         # Art preferences
│   │   └── upload/              # Artist artwork upload and editing
│   │
│   ├── features/                # Feature modules and backend API routes
│   │   ├── auth/                # Authentication and access guards
│   │   ├── cart/                # Cart management
│   │   ├── collections/         # Artwork collections
│   │   ├── explore/             # Search, likes, and comments
│   │   ├── metrics/             # Follows and artist metrics
│   │   ├── notifications/       # Notifications
│   │   ├── orders/              # Orders and summaries
│   │   ├── personalize/         # User preferences
│   │   ├── profile/             # Buyer and artist profiles
│   │   ├── shipping/            # Shipping information
│   │   └── upload/              # Artwork uploads
│   │
│   ├── shared/                 # Shared components and utilities
│   └── config/                 # API and environment configuration
│
├── lib/                        # Shared library code
├── public/                     # Public static files
└── components.json             # UI component configuration
```

### Tech Stack

| Category                 | Technologies                           |
| ------------------------ | -------------------------------------- |
| **Framework**            | Next.js 15.5 with App Router           |
| **Frontend**             | React 19.2, TypeScript 5.7             |
| **Styling and motion**   | Tailwind CSS 4, DaisyUI, Framer Motion |
| **State and data**       | Redux Toolkit, Zustand, TanStack Query |
| **Forms and validation** | React Hook Form, Formik, Yup, Zod      |
| **UI and icons**         | Radix UI, Headless UI, Lucide, Tabler  |
| **Tooling**              | Biome, ESLint, Prettier                |

### Key Design Patterns

- **Feature-Based Architecture** - Organized by business features rather than technical layers
- **Component Composition** - Reusable UI components with proper separation of concerns
- **Custom Hooks** - Encapsulated business logic and state management
- **Route Groups** - Organized routing with Next.js App Router
- **Type Safety** - Full TypeScript integration with strict type checking

## 🎨 Design System

`src/app/globals.css` is the source of truth for application design tokens and reusable styling conventions. These tokens are exposed as Tailwind utilities and work in route sections, shared layouts, and feature-owned components; use the existing `src/shared/ui` variants for shadcn-derived controls without restyling them just to match custom components.

### Tokens and Conventions

- **Color:** Prefer semantic utilities such as `bg-background`, `bg-surface-raised`, `text-text-primary`, `text-text-secondary`, `bg-brand`, `text-action`, `bg-action-surface`, and `text-status-danger`. Use `bg-surface-inverse` and `text-text-inverse` roles only for intentionally dark media surfaces. Keep shadcn roles such as `primary`, `muted`, and `border` intact for existing primitives.
- **Typography:** Use `font-body`, `font-heading`, `font-display`, and `font-data` for font roles; use `text-display`, `text-heading-1` through `text-heading-4`, and `text-body`/`text-body-sm` for the shared type scale. Use one semantic `<h1>` for a page, `<h2>` for its main sections, then nest `<h3>`/`<h4>` without skipping levels; choose the HTML heading level separately from its visual class. The heading classes use the shared heading weight, display headings use the display weight, and body/button patterns use their corresponding weights from `globals.css`.
- **Layout and spacing:** Use `page-container` for centered content with the shared responsive gutter, `page-container-narrow` for reading-width content, `section-spacing`, `section-spacing-compact`, or `section-spacing-large` for vertical section rhythm, and `px-page-gutter`, `py-section`, or `p-card` when composing a custom layout directly.
- **Surfaces:** Use `rounded-control`, `rounded-card`, or `rounded-panel` and `shadow-card`/`shadow-floating` instead of repeating arbitrary radii and elevation values; `bg-surface-glass` and `shadow-glass` preserve the shared frosted overlay treatment.
- **Custom controls and cards:** Use `app-form-control` for first-party native inputs and selects, adding `app-form-control-compact` or `app-form-control-responsive` for denser text fields, `app-form-control-icon` when a leading icon needs extra inset, or `app-form-control-auto` for content-sized selects; use `app-button` for brand-colored first-party buttons, `app-button-action` for blue actions, `app-button-provider` for provider buttons, and `app-card` for standard first-party card surfaces. Use `max-w-card` for a standard card width when a grid or modal needs a cap, but let artwork cards preserve their own aspect ratio. Use `app-button-dark` when preserving the dark CTA treatment; keep specialized existing treatments (for example, `button_base`) when that identity is intentional.

```tsx
<main className="page-container">
  <section className="section-spacing">
    <h1 className="heading-1">Explore artwork</h1>
    <p className="body-copy">Discover work from independent artists.</p>
    <button className="app-button" type="button">
      Browse artwork
    </button>
  </section>
</main>
```

Existing aliases such as `c-space`, `title_text`, `button_base`, `explore_card_wrapper`, and `stats_title` remain available while their consumers are migrated. Prefer the descriptive style API for new application code and update an existing alias consumer when changing that area. Keep one-off values for artwork framing, distinctive gradients, glow effects, brand marks, and rainbow animated borders when a shared token would misrepresent them; make the exception clear in context rather than copying it to unrelated UI.

---

## 🚀 Installation & Setup

### Prerequisites

Before you begin, make sure you have the following installed:

- **Node.js** (v18.18 or higher)
- **npm**
- **Git**

### Quick Start

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd know_frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure the backend**

   Create `.env.local` in the project root and set the backend API URLs, frontend origin, and server-side API key:

   ```env
   NEXT_PUBLIC_PROD_URL=https://your-production-api.example.com
   NEXT_PUBLIC_STAGING_URL=http://localhost:8080
   APP_ORIGIN=http://localhost:3000
   APP_API_KEY=your_backend_api_key
   ```

   `NEXT_PUBLIC_STAGING_URL` defaults to `http://localhost:8080`. Set both API URLs to match your backend environments. Set `APP_ORIGIN` to this frontend's origin for local development, staging, and production; it must match an origin accepted by the backend. Keep `APP_ORIGIN` and `APP_API_KEY` server-side (without a `NEXT_PUBLIC_` prefix); `APP_API_KEY` is sent by the server-side API proxy.

4. **Run the development server**

   ```bash
   npm run dev
   ```

5. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000) to see the application running.

### Available Scripts

| Command         | Description                                 |
| --------------- | ------------------------------------------- |
| `npm run dev`   | Start the development server with Turbopack |
| `npm run build` | Build the application for production        |
| `npm run start` | Start the production server                 |
| `npm run lint`  | Run the configured Next.js lint command     |

### Production Deployment

#### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Configure environment variables in Vercel dashboard
4. Deploy automatically on every push to main branch

#### Manual Deployment

```bash
# Build the application
npm run build

# Start the production server
npm run start
```

---

## 🔧 Configuration

### Environment Variables

The frontend uses these environment variables for its backend API proxy:

```env
# Backend API base URLs
NEXT_PUBLIC_PROD_URL=https://your-production-api.example.com
NEXT_PUBLIC_STAGING_URL=http://localhost:8080

# Required by the server-side backend proxy
APP_ORIGIN=https://your-frontend.example.com
APP_API_KEY=your_backend_api_key
```

Set `APP_ORIGIN` to the frontend's HTTP(S) origin for each deployment (for example, `http://localhost:3000` locally and the deployed frontend origin in staging/production). It must match an origin accepted by the backend and must not include a path, query, or fragment. When a proxied request has no `Origin` header, the server-side proxy uses this value; incoming origins are preserved. Do not expose it with a `NEXT_PUBLIC_` prefix or derive it from the request host.

The app selects `NEXT_PUBLIC_PROD_URL` in production and `NEXT_PUBLIC_STAGING_URL` otherwise. Backend-backed features require a reachable API configured for this frontend.

### Customization

- **Themes**: Modify `tailwind.config.ts` for custom styling
- **Components**: Update `components.json` for UI component configuration
- **Fonts**: Add custom fonts in `src/app/fonts/`
- **Assets**: Place images and static files in `src/assets/` or `public/`

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

### Code Style

We use Prettier and ESLint for code formatting and linting. Run the following before committing:

```bash
npm run lint
npx prettier --check README.md
```

---

## 📞 Support

For project support, contact the repository maintainers or open an issue in the project repository.

---

<div align="center">
  <p>Made with ❤️ by the Know Team</p>

  <img src="src/assets/trusted.jpeg" alt="Trusted Platform" width="400" height="auto" />

### _Building the Future of Art Commerce_

</div>
