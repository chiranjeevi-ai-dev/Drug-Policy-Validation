import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import { FileCheck, LayoutDashboard, Pill, Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import DrugSubmission from './components/DrugSubmission'
import Dashboard from './components/Dashboard'
import './App.css'

function Navigation() {
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  
  return (
    <nav className="bg-white border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <Pill className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
            <span className="text-base sm:text-xl font-bold text-primary hidden sm:inline">Drug Policy Validation</span>
            <span className="text-base font-bold text-primary sm:hidden">Drug Policy</span>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-2 lg:space-x-4">
            <Link to="/">
              <Button 
                variant={location.pathname === '/' ? 'default' : 'ghost'}
                className="flex items-center space-x-2"
                size="sm"
              >
                <FileCheck className="h-4 w-4" />
                <span>Submit Drug</span>
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button 
                variant={location.pathname === '/dashboard' ? 'default' : 'ghost'}
                className="flex items-center space-x-2"
                size="sm"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </Button>
            </Link>
          </div>
          
          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6 text-primary" />
            ) : (
              <Menu className="h-6 w-6 text-primary" />
            )}
          </button>
        </div>
        
        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link to="/" onClick={() => setMobileMenuOpen(false)}>
              <Button 
                variant={location.pathname === '/' ? 'default' : 'ghost'}
                className="w-full flex items-center justify-start space-x-2"
              >
                <FileCheck className="h-4 w-4" />
                <span>Submit Drug</span>
              </Button>
            </Link>
            <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
              <Button 
                variant={location.pathname === '/dashboard' ? 'default' : 'ghost'}
                className="w-full flex items-center justify-start space-x-2"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Dashboard</span>
              </Button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  )
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <Navigation />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<DrugSubmission />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App

