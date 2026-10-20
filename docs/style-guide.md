# Evently UI Style Guide

This style guide outlines the design principles and Tailwind CSS patterns to use when developing new UI features for the Evently application.

## 1. Color Palette & Theming
- **Backgrounds**: The application uses a subtle, modern gradient background. 
  - Standard App Background: `bg-gradient-to-br from-slate-50 via-emerald-50/30 to-teal-50/50`
  - Cards & Containers: `bg-white/80 backdrop-blur-sm` or pure `bg-white` with soft shadows (`shadow-sm`, `shadow-md`).
- **Primary Colors**: Emerald and Teal tones.
  - Buttons (Primary): `bg-emerald-600 hover:bg-emerald-700 text-white`
  - Highlights: `text-emerald-600` or `text-teal-600`
- **Text Colors**: 
  - Headings: `text-slate-900` or `text-gray-900`
  - Body Text: `text-slate-600` or `text-gray-600`
  - Muted Text: `text-slate-500`

## 2. Typography
- Use standard Tailwind sans-serif fonts.
- **Headings**: Use strong font weights (`font-bold`, `font-semibold`) and tight tracking (`tracking-tight`).
  - Example H1: `text-4xl font-bold text-slate-900`
- **Body**: Standard text size `text-base` with adequate line height (`leading-relaxed`).

## 3. Components

### Buttons
- **Primary Button**: 
  ```html
  <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors duration-200 font-medium">
    Action
  </button>
  ```
- **Secondary Button**: 
  ```html
  <button className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors duration-200 font-medium">
    Cancel
  </button>
  ```

### Cards
- Use rounded corners and subtle shadows.
  ```html
  <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
    {/* Card Content */}
  </div>
  ```

### Inputs & Forms
- Standardize input fields with focus states matching the primary brand color.
  ```html
  <input 
    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all"
    placeholder="Enter text..."
  />
  ```

## 4. Icons
- Use **Lucide React** (`lucide-react`) for all UI icons.
- Standard icon size: `w-5 h-5` or `w-6 h-6`.
- Match icon color to the surrounding text or context (e.g., `text-slate-500`, `text-emerald-600`).

## 5. Layout & Spacing
- **Spacing**: Follow Tailwind's standard spacing scale (4, 8, 16, 24, 32px etc.). Use `gap-4` or `gap-6` for flex/grid layouts.
- **Responsive Design**: Mobile-first approach. Use Tailwind breakpoints (`sm:`, `md:`, `lg:`, `xl:`) to adjust layouts.
  - Example: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3`
- **Containers**: Use `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8` for standard page content wrappers.

## 6. Animations & Transitions
- Keep interactions smooth with subtle transitions.
- Standard transition: `transition-all duration-200 ease-in-out`
- Hover effects: `hover:-translate-y-1 hover:shadow-md` for interactive cards.
