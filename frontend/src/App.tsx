import './App.css'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { Landing } from './screens/Landing'
import { Game } from './screens/Game'

function App() {

  return (
    <div className='min-h-screen bg-paper font-sans text-ink antialiased'>
      <BrowserRouter>
        <nav className='mx-auto flex h-20 max-w-7xl items-center px-6'>
          <Link to='/' className='rounded font-serif text-2xl font-medium tracking-[-0.01em]'>
            Chess King
          </Link>
        </nav>
        <Routes>
          <Route path='/' element={<Landing/>}/> 
          <Route path='/game' element={<Game/>}/> 
        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App
