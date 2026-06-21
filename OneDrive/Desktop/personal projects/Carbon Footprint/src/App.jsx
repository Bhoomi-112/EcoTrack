import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Leaf, 
  Car, 
  Utensils, 
  Home, 
  ShoppingBag, 
  Trash2,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Plus,
  X,
  Share2,
  History,
  Calendar,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { calculateImpact, formatCO2, getTangibleComparison } from './utils/calculations';
import { EMISSION_FACTORS } from './constants/emissionFactors';
import './App.css';

// Molecule Cursor Component
const CarbonMoleculeCursor = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    const handleMouseOver = (e) => {
      if (['A', 'BUTTON', 'SELECT', 'INPUT'].includes(e.target.tagName)) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, []);

  return (
    <div 
      className="molecule-cursor hidden md:block"
      style={{ left: mousePos.x, top: mousePos.y }}
    >
      <motion.div 
        animate={{ 
          scale: isHovering ? 2.5 : 1,
          rotate: 360 
        }}
        transition={{ 
          rotate: { duration: 10, repeat: Infinity, ease: "linear" },
          scale: { type: "spring", stiffness: 300, damping: 20 }
        }}
        className="relative w-12 h-12"
      >
        <div className="atom-core" />
        {[0, 120, 240].map((angle, i) => (
          <motion.div
            key={i}
            className="atom-electron"
            style={{ 
              transform: `rotate(${angle}deg) translate(20px)` 
            }}
          />
        ))}
      </motion.div>
    </div>
  );
};

function App() {
  const [view, setView] = useState('dashboard');
  const [logs, setLogs] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('transportation');
  const [formData, setFormData] = useState({ value: '', subCategory: '' });
  
  // Weekly summary state
  const totalThisWeek = logs.reduce((acc, log) => acc + log.impact, 0);
  const nationalAvg = 125;
  const target15C = 48;

  const lastWeekTotal = 110; 
  const delta = lastWeekTotal === 0 ? 0 : ((totalThisWeek - lastWeekTotal) / lastWeekTotal) * 100;

  const categoryTotals = logs.reduce((acc, log) => {
    acc[log.category] = (acc[log.category] || 0) + log.impact;
    return acc;
  }, {});
  
  const hotspots = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const topSource = hotspots[0];

  const getActionSteps = () => {
    if (logs.length === 0) return [];
    
    const topCat = topSource[0];
    const actions = {
      transportation: [
        { action: "Switch to public transport once a week", saving: 450, difficulty: "easy", cost: "saves money" },
        { action: "Carpool with colleagues", saving: 800, difficulty: "moderate", cost: "saves money" },
        { action: "Switch to an Electric Vehicle", saving: 2500, difficulty: "significant", cost: "requires investment" }
      ],
      food: [
        { action: "Meatless Mondays", saving: 350, difficulty: "easy", cost: "saves money" },
        { action: "Swap beef for chicken or lentils", saving: 600, difficulty: "moderate", cost: "saves money" },
        { action: "Transition to plant-based diet", saving: 1200, difficulty: "significant", cost: "cost-neutral" }
      ],
      energy: [
        { action: "Switch to LED bulbs", saving: 150, difficulty: "easy", cost: "requires investment" },
        { action: "Install a smart thermostat", saving: 300, difficulty: "moderate", cost: "requires investment" },
        { action: "Install solar panels", saving: 2200, difficulty: "significant", cost: "requires investment" }
      ]
    };

    return (actions[topCat] || actions['transportation']).slice(0, 3);
  };

  const handleLogSubmit = (e) => {
    e.preventDefault();
    if (!formData.value || !formData.subCategory) return;

    const impact = calculateImpact(activeCategory, parseFloat(formData.value), formData.subCategory);
    const newLog = {
      id: Date.now(),
      category: activeCategory,
      subCategory: formData.subCategory,
      value: formData.value,
      impact,
      date: new Date().toISOString()
    };

    setLogs([newLog, ...logs]);
    setIsModalOpen(false);
    setFormData({ value: '', subCategory: '' });
  };

  const domainConfig = {
    transportation: { 
      icon: Car, 
      label: 'Travel', 
      color: 'bg-blue-500/10 text-blue-400', 
      unit: 'km', 
      subs: Object.keys(EMISSION_FACTORS.transportation),
      image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&q=80&w=800'
    },
    food: { 
      icon: Utensils, 
      label: 'Diet', 
      color: 'bg-orange-500/10 text-orange-400', 
      unit: 'kg/meals', 
      subs: Object.keys(EMISSION_FACTORS.food),
      image: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&q=80&w=800'
    },
    energy: { 
      icon: Home, 
      label: 'Energy', 
      color: 'bg-yellow-500/10 text-yellow-400', 
      unit: 'kWh', 
      subs: Object.keys(EMISSION_FACTORS.energy),
      image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&q=80&w=800'
    },
    shopping: { 
      icon: ShoppingBag, 
      label: 'Shopping', 
      color: 'bg-purple-500/10 text-purple-400', 
      unit: 'items', 
      subs: Object.keys(EMISSION_FACTORS.shopping),
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=800'
    },
    waste: { 
      icon: Trash2, 
      label: 'Waste', 
      color: 'bg-gray-500/10 text-gray-400', 
      unit: 'kg', 
      subs: Object.keys(EMISSION_FACTORS.waste),
      image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=800'
    },
  };

  return (
    <div className="min-h-screen bg-[#08060d] text-white selection:bg-[#aa3bff]">
      <CarbonMoleculeCursor />
      
      <header className="fixed top-0 left-0 w-full z-40 bg-[#08060d]/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-black">
              <Leaf size={18} strokeWidth={3} />
            </div>
            <h1 className="text-sm font-black uppercase tracking-[0.2em]">EcoTrack</h1>
          </motion.div>

          <nav className="flex gap-10">
            {['dashboard', 'insights', 'history'].map((item) => (
              <button 
                key={item}
                onClick={() => setView(item)}
                className={`nav-link ${view === item ? 'active' : ''}`}
                style={{ cursor: 'none' }}
              >
                {item}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 pt-32 pb-20">
        <AnimatePresence mode="wait">
          {view === 'dashboard' && (
            <motion.div 
              key="dash"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-12 gap-8"
            >
              {/* Hero Section */}
              <div className="md:col-span-12 mb-10">
                <motion.h2 
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-6xl md:text-8xl font-black leading-tight tracking-tighter text-gradient"
                >
                  TRACK THE <br /> UNSEEN IMPACT.
                </motion.h2>
              </div>

              {/* Weekly Summary */}
              <div className="md:col-span-8 glass-card p-12">
                <div className="flex justify-between items-start mb-12">
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white/30 mb-4">Weekly Output</h3>
                    <div className="flex items-baseline gap-4">
                      <span className="text-7xl font-black">{formatCO2(totalThisWeek).split(' ')[0]}</span>
                      <span className="text-2xl font-bold text-white/40">{formatCO2(totalThisWeek).split(' ')[1]}</span>
                    </div>
                  </div>
                  <div className={`px-4 py-2 rounded-full text-[10px] font-black tracking-widest uppercase border ${totalThisWeek < nationalAvg ? 'border-green-500/50 text-green-400' : 'border-[#aa3bff]/50 text-[#aa3bff]'}`}>
                    {totalThisWeek < nationalAvg ? 'Optimal' : 'Above Target'}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-12 pt-12 border-t border-white/5">
                  <div>
                    <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-3">vs Global Avg</p>
                    <p className="text-2xl font-bold">
                      {totalThisWeek === 0 ? '0' : Math.abs(((totalThisWeek / nationalAvg) - 1) * 100).toFixed(0)}% 
                      <span className="text-sm font-medium text-white/40 ml-2">{totalThisWeek < nationalAvg ? 'Lower' : 'Higher'}</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-3">Top Impact</p>
                    <p className="text-2xl font-bold text-gradient capitalize">{topSource ? domainConfig[topSource[0]].label : 'None'}</p>
                  </div>
                  <div className="hidden md:block">
                    <button 
                      onClick={() => {
                        const text = `I've tracked ${formatCO2(totalThisWeek)} CO2e this week on EcoTrack! 🌍 #EcoTrack`;
                        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
                      }}
                      className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/30 hover:text-white transition-colors"
                    >
                      <Share2 size={12} /> Share Signal
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Card */}
              <div className="md:col-span-4 bg-[#aa3bff] rounded-[40px] p-12 flex flex-col justify-between relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-12 opacity-20 transform group-hover:rotate-12 transition-transform duration-700">
                  <Leaf size={120} />
                </div>
                <div>
                  <h3 className="text-2xl font-black leading-tight mb-4">TAKE <br /> ACTION.</h3>
                  <p className="text-white/80 text-sm leading-relaxed max-w-[200px]">
                    {totalThisWeek > 0 
                      ? getTangibleComparison(totalThisWeek).driving 
                      : "Start capturing your data to reveal actionable environmental insights."}
                  </p>
                </div>
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="w-full bg-white text-black py-5 rounded-2xl font-black text-xs uppercase tracking-widest mt-12 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  Log Reality
                  <ChevronRight size={14} />
                </button>
              </div>

              {/* Categories Navigation */}
              <div className="md:col-span-12 grid grid-cols-1 md:grid-cols-5 gap-6 mt-12">
                {Object.entries(domainConfig).map(([key, item]) => (
                  <motion.button 
                    key={key} 
                    whileHover={{ y: -10 }}
                    onClick={() => { setActiveCategory(key); setIsModalOpen(true); }}
                    className="glass-card relative h-[300px] overflow-hidden group border-white/5"
                  >
                    {/* Background Image with Overlay */}
                    <div className="absolute inset-0 z-0">
                      <img 
                        src={item.image} 
                        alt={item.label}
                        className="w-full h-full object-cover grayscale opacity-30 group-hover:scale-110 group-hover:grayscale-0 group-hover:opacity-60 transition-all duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent z-10" />
                    </div>

                    {/* Content */}
                    <div className="relative z-20 h-full flex flex-col items-center justify-center p-6 gap-6">
                      <div className={`w-16 h-16 rounded-3xl flex items-center justify-center ${item.color} group-hover:scale-110 group-hover:bg-white group-hover:text-black transition-all duration-500`}>
                        <item.icon size={32} />
                      </div>
                      <div className="text-center">
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white group-hover:tracking-[0.5em] transition-all duration-500">{item.label}</span>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {view === 'insights' && (
            <motion.div 
              key="insights"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              <div className="glass-card p-12">
                <h2 className="text-xs font-black uppercase tracking-[0.4em] text-white/20 mb-12">Hotspot Analysis</h2>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-20">
                  <div className="md:col-span-5">
                    <div className="flex items-baseline gap-4 mb-4">
                      <span className="text-8xl font-black">{formatCO2(totalThisWeek).split(' ')[0]}</span>
                      <span className="text-2xl font-black text-white/30 uppercase tracking-widest">{formatCO2(totalThisWeek).split(' ')[1]}</span>
                    </div>
                    <p className={`text-sm font-black uppercase tracking-widest ${delta <= 0 ? 'text-green-400' : 'text-[#aa3bff]'}`}>
                      {delta <= 0 ? '↓' : '↑'} {Math.abs(delta).toFixed(1)}% vs baseline
                    </p>
                  </div>
                  <div className="md:col-span-7 space-y-10">
                    {hotspots.length > 0 ? hotspots.map(([cat, val]) => (
                      <div key={cat}>
                        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-3">
                          <span>{domainConfig[cat].label}</span>
                          <span className="text-white/40">{formatCO2(val)}</span>
                        </div>
                        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${(val / totalThisWeek) * 100}%` }}
                            transition={{ duration: 1.5, ease: "circOut" }}
                            className={`h-full ${domainConfig[cat].color.replace('text', 'bg').replace('/10', '')}`}
                          />
                        </div>
                      </div>
                    )) : (
                      <div className="p-12 border border-dashed border-white/10 rounded-3xl text-center">
                        <p className="text-xs font-black uppercase tracking-widest text-white/20">Awaiting data for spectral analysis</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {getActionSteps().map((step, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="glass-card p-10 flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-10 h-10 border border-white/10 rounded-xl flex items-center justify-center mb-8 text-[#aa3bff]">
                        <CheckCircle size={20} />
                      </div>
                      <h4 className="text-xl font-bold mb-3 leading-tight tracking-tight">{step.action}</h4>
                      <p className="text-xs font-medium text-white/40 uppercase tracking-widest mb-8">Saving: ~{step.saving} kg/y</p>
                    </div>
                    <div className="flex gap-2 pt-8 border-t border-white/5">
                      <span className="px-3 py-1 bg-white/5 rounded text-[8px] font-black uppercase tracking-widest">{step.difficulty}</span>
                      <span className="px-3 py-1 bg-white/5 rounded text-[8px] font-black uppercase tracking-widest">{step.cost}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {view === 'history' && (
            <motion.div 
              key="history"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="flex justify-between items-baseline mb-12">
                <h2 className="text-4xl font-black tracking-tighter uppercase">Chronicle</h2>
                <button className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 hover:text-white transition-colors">Export .CSV</button>
              </div>

              {logs.length > 0 ? (
                <div className="glass-card overflow-hidden">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/5">
                        <th className="p-10 text-[10px] font-black uppercase tracking-widest text-white/20">Timeline</th>
                        <th className="p-10 text-[10px] font-black uppercase tracking-widest text-white/20">Vector</th>
                        <th className="p-10 text-[10px] font-black uppercase tracking-widest text-white/20">Quantum</th>
                        <th className="p-10 text-[10px] font-black uppercase tracking-widest text-white/20 text-right">Impact</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {logs.map(log => (
                        <tr key={log.id} className="hover:bg-white/5 transition-colors">
                          <td className="p-10 text-xs font-bold uppercase tracking-widest">
                            {new Date(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </td>
                          <td className="p-10 capitalize">
                            <div className="flex items-center gap-4">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${domainConfig[log.category].color}`}>
                                {React.createElement(domainConfig[log.category].icon, { size: 16 })}
                              </div>
                              <span className="text-xs font-black uppercase tracking-widest">{log.category}</span>
                            </div>
                          </td>
                          <td className="p-10 text-xs font-medium text-white/40 tracking-widest uppercase">
                            {log.value} {domainConfig[log.category].unit} • {log.subCategory}
                          </td>
                          <td className="p-10 text-right font-black text-sm">
                            +{formatCO2(log.impact)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="glass-card p-32 text-center">
                  <p className="text-xs font-black uppercase tracking-[0.4em] text-white/20 mb-8">No historical data recorded</p>
                  <button onClick={() => setIsModalOpen(true)} className="nav-link text-white/100 border-b border-white">Initiate Sequence</button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modern Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#15121c] w-full max-w-xl rounded-[40px] p-12 relative z-10 border border-white/5"
            >
              <div className="flex justify-between items-center mb-12">
                <h2 className="text-3xl font-black uppercase tracking-tighter italic">Log {domainConfig[activeCategory].label}</h2>
                <button onClick={() => setIsModalOpen(false)} className="w-12 h-12 flex items-center justify-center rounded-full hover:bg-white/5 transition-colors">
                  <X />
                </button>
              </div>

              <form onSubmit={handleLogSubmit} className="space-y-10">
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Sub-Category</label>
                  <select 
                    className="w-full bg-white/5 border border-white/5 p-5 rounded-2xl focus:outline-none focus:border-[#aa3bff] appearance-none uppercase text-xs font-black tracking-widest cursor-none grayscale"
                    value={formData.subCategory}
                    onChange={(e) => setFormData({...formData, subCategory: e.target.value})}
                    required
                  >
                    <option value="" className="bg-black">Select Vector</option>
                    {domainConfig[activeCategory].subs.map(sub => (
                      <option key={sub} value={sub} className="bg-black tracking-widest">{sub.toUpperCase()}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Magnitude ({domainConfig[activeCategory].unit})</label>
                  <input 
                    type="number" 
                    step="0.01"
                    className="w-full bg-white/5 border border-white/5 p-5 rounded-2xl focus:outline-none focus:border-[#aa3bff] text-2xl font-black cursor-none"
                    placeholder="0.00"
                    value={formData.value}
                    onChange={(e) => setFormData({...formData, value: e.target.value})}
                    required
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-white text-black py-6 rounded-2xl font-black uppercase tracking-[0.3em] text-xs hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl shadow-white/5 mt-6"
                >
                  Record Impact
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;

