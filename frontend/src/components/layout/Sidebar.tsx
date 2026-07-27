import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { resetComplaint } from '../../store/complaintSlice';
import { clearChat } from '../../store/chatSlice';
import {
  LayoutDashboard, ClipboardList, PlusCircle, ShieldCheck, LogOut
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { to: '/complaints', label: 'All Complaints', icon: <ClipboardList className="w-4 h-4" /> },
  { to: '/complaints/new', label: 'New Complaint', icon: <PlusCircle className="w-4 h-4" /> },
];

export const Sidebar: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const complaintId = useSelector((state: RootState) => state.complaint.complaintId);

  const handleNewSession = () => {
    if (complaintId) {
      if (!confirm('Start a new complaint session? The current draft will remain saved.')) return;
    }
    dispatch(resetComplaint());
    dispatch(clearChat());
    localStorage.removeItem('aivoa_session_id');
    navigate('/complaints/new');
  };

  return (
    <aside className="w-56 h-full bg-white border-r border-gray-200 flex flex-col justify-between shrink-0 z-20">
      {/* Brand */}
      <div>
        <div className="px-5 py-5 border-b border-gray-100">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center text-white font-extrabold text-base shadow">
              A
            </div>
            <div>
              <div className="font-extrabold text-gray-900 text-sm leading-tight">AIVOA</div>
              <div className="text-[10px] text-gray-400 font-medium leading-tight">Co-Pilot QMS</div>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 bg-brand-50 border border-brand-100 rounded-lg px-2.5 py-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-600 shrink-0" />
            <span className="text-[10px] font-bold text-brand-700">21 CFR Part 211</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="px-3 py-4 space-y-1">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/complaints'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all
                ${isActive
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-gray-100">
        <button onClick={handleNewSession}
          className="w-full flex items-center gap-2 px-3 py-2.5 text-xs font-semibold text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition">
          <LogOut className="w-4 h-4" />
          New Session
        </button>
        <div className="mt-3 px-3 py-2 bg-gray-50 rounded-xl">
          <p className="text-[9px] text-gray-400 font-medium">Pharma QMS v1.0 — BETA</p>
          <p className="text-[9px] text-gray-400">Powered by LangGraph + Groq</p>
        </div>
      </div>
    </aside>
  );
};
