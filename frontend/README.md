# Apartment Management SaaS - Frontend

A modern React TypeScript frontend for the Apartment Management SaaS application.

## Features

- 🏢 Multi-tenant apartment management
- 👥 Role-based access control (Owner/Tenant)
- 💰 Payment processing and tracking
- 📋 Complaint management system
- 📊 Analytics and reporting
- 📱 Responsive design with Bootstrap 5
- 🔐 JWT authentication
- 🎨 Modern UI with Lucide React icons

## Tech Stack

- **React 18** with JavaScript
- **Vite** for fast development and building
- **React Router** for navigation
- **React Query** for data fetching and caching
- **React Hook Form** with Yup validation
- **Bootstrap 5** with React Bootstrap components
- **Axios** for API communication
- **React Toastify** for notifications

## Prerequisites

- Node.js 16+ and npm
- Backend API running on http://localhost:8000

## Quick Start

### Option 1: PowerShell Setup (Recommended)
```powershell
# Run the setup script
.\setup.ps1
```

### Option 2: Manual Setup
```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm run dev
```

### Option 3: Batch File (Windows)
```cmd
# Run the batch file
install-deps.bat
```

## Available Scripts

```bash
# Development
npm run dev          # Start development server on http://localhost:3000

# Building
npm run build        # Build for production
npm run preview      # Preview production build

# Testing
npm test             # Run tests
npm run test:coverage # Run tests with coverage
npm run test:watch   # Run tests in watch mode

# Code Quality
npm run lint         # Run ESLint
```

## Environment Variables

Create a `.env` file in the root directory:

```env
# API Configuration
VITE_API_URL=http://localhost:8000/api/v1

# App Configuration
VITE_APP_NAME="Apartment Management SaaS"
VITE_APP_URL=http://localhost:3000

# Stripe Configuration (for frontend)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_

# Feature Flags
VITE_ENABLE_REGISTRATION=true
VITE_ENABLE_FORGOT_PASSWORD=true
```

## Project Structure

```
src/
├── components/          # Reusable UI components
├── context/            # React contexts (Auth, etc.)
├── features/           # Feature-based modules
│   ├── apartments/     # Apartment management
│   ├── auth/          # Authentication
│   ├── payments/      # Payment processing
│   └── complaints/    # Complaint system
├── pages/             # Page components
├── shared/            # Shared utilities and types
│   ├── components/    # Shared components
│   ├── types/         # TypeScript type definitions
│   └── utils/         # Utility functions
├── App.tsx            # Main app component
└── main.tsx          # App entry point
```

## Key Features

### Authentication
- JWT-based authentication
- Role-based access control
- Protected routes
- Automatic token refresh

### Apartment Management
- CRUD operations for apartments
- Building management
- Status tracking (Available/Occupied/Maintenance)
- Bulk operations

### Payment System
- Payment tracking and history
- Multiple payment methods
- Late fee calculations
- Payment reports

### Complaint System
- Tenant complaint submission
- Priority levels
- Status tracking
- Owner/Manager response system

## Development Guidelines

### Code Style
- Use TypeScript for all new files
- Follow React functional component patterns
- Use React Hook Form for forms
- Implement proper error handling
- Add loading states for async operations

### State Management
- Use React Query for server state
- Use React Context for global client state
- Keep component state local when possible

### Styling
- Use Bootstrap 5 classes
- Custom CSS in component-specific files
- Responsive design principles
- Consistent spacing and typography

## Troubleshooting

### Common Issues

1. **Dependencies not installing**
   - Ensure Node.js 16+ is installed
   - Clear npm cache: `npm cache clean --force`
   - Delete node_modules and package-lock.json, then reinstall

2. **TypeScript errors**
   - Ensure all dependencies are installed
   - Check tsconfig.json configuration
   - Restart TypeScript server in your IDE

3. **API connection issues**
   - Verify backend is running on http://localhost:8000
   - Check VITE_API_URL in .env file
   - Ensure CORS is configured on backend

4. **Build errors**
   - Run `npm run lint` to check for code issues
   - Ensure all imports are correct
   - Check for unused variables/imports

## Contributing

1. Follow the existing code style
2. Add TypeScript types for all new code
3. Write tests for new features
4. Update documentation as needed

## License

This project is part of the Apartment Management SaaS system.