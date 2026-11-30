import React from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Route, Routes } from 'react-router-dom'
import './index.css'
import Portal from './portal/Portal'
import Studio from './portal/Studio'
import CustomerApp from './apps/customer'
import TechApp from './apps/tech'
import AdminApp from './apps/admin'

createRoot(document.getElementById('root')!).render(<React.StrictMode><HashRouter><Routes>
  <Route path="/" element={<Portal />} /><Route path="/studio" element={<Studio />} />
  <Route path="/customer/*" element={<CustomerApp />} /><Route path="/tech/*" element={<TechApp />} /><Route path="/admin/*" element={<AdminApp />} />
</Routes></HashRouter></React.StrictMode>)
