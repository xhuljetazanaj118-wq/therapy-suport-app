import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 text-white gap-4">
      <h1 className="text-2xl font-bold"> Login</h1>
      
      <button 
        onClick={() => navigate("/home")}
        className="px-6 py-2 bg-emerald-500 text-slate-950 font-semibold rounded-lg"
      >
        Kyçu (Shko te Home)
      </button>

      
      <p className="text-sm text-slate-400">
      <Link to="/register" className="text-emerald-400 underline">Regjistrohu këtu</Link>
      </p>
    </div>
  );
}