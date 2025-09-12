# React + Vite

Professor Portfolio – Vite + React

Desktop-first, mobile-friendly academic portfolio scaffold for a professor, using muted earthy tones. Content is placeholder-only and structured for later Firebase CMS integration.

Available pages
- Home: Hero, name, designation, welcome message, and contact details
- About: Profile placeholder and short bio
- Published Papers: Vertical timeline (roadmap style) with scroll progression
- Activities: Card grid linking to detail pages
  - Guest Lectures: Gallery + descriptions
  - Outreach Activities: Images + descriptions
  - Projects Undertaken: Title, description, images, optional link

Getting started
1. npm install
2. npm run dev

CMS integration notes
- Replace sample data and placeholders by wiring Firebase/Firestore.
- Keep page components; swap local arrays with data fetched from CMS.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
