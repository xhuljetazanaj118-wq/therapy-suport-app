import React from 'react'
import { Link } from 'react-router-dom' // <-- Importo Link për të bërë lëvizjen mes faqeve

const Homepage = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 text-white gap-6">
      <h1 className="text-3xl font-bold">Home Page</h1>
      
      <div className="flex gap-4">

        <Link to="/login">
          <button className="px-6 py-2.5 bg-emerald-500 text-slate-950 font-semibold rounded-xl hover:bg-emerald-600 transition-all cursor-pointer">
            Shko te Login
          </button>
        </Link>

        <Link to="/register">
          <button className="px-6 py-2.5 bg-slate-800 text-emerald-400 border border-slate-700 font-semibold rounded-xl hover:bg-slate-750 transition-all cursor-pointer">
            Shko te Register
          </button>
        </Link>
      </div>
    </div>
  )
}

export default Homepage