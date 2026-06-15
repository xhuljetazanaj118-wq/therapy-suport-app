import { Home } from 'lucide-react'
import React from 'react'
import { Link } from 'react-router-dom'
const Registerpage = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 text-white gap-4">
      <h1>Register</h1>
      
      <Link to="/login">
        <button className="px-6 py-2.5 bg-emerald-500 text-slate-950 font-semibold rounded-xl hover:bg-emerald-600 transition-all cursor-pointer">
          Login
        </button>
      </Link>
    </div>
  )
}

export default Registerpage