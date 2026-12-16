import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import Storefront from './Storefront.jsx'
import './index.css'
const isAdmin = window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/')
createRoot(document.getElementById('root')).render(<React.StrictMode>{isAdmin ? <App /> : <Storefront />}</React.StrictMode>)
