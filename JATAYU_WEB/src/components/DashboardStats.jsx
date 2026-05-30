import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Heart, Droplets, Thermometer, Wind, ShieldAlert } from 'lucide-react';
import { useRealtimeVitals } from '../hooks/useRealtimeVitals';
import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

// Custom hook to observe parent width for robust responsiveness without name-mangling ResponsiveContainer crashes
const useParentWidth = (targetRef) => {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (!targetRef.current) return;
    
    // Set initial width
    setWidth(targetRef.current.getBoundingClientRect().width);

    const observer = new ResizeObserver((entries) => {
      if (!Array.isArray(entries) || !entries.length) return;
      setWidth(entries[0].contentRect.width);
    });

    observer.observe(targetRef.current);
    return () => observer.disconnect();
  }, [targetRef]);

  return width;
};

const colorClasses = {
  red: {
    glow: "bg-red-500",
    text: "text-red-400",
    bar: "bg-red-500/50"
  },
  green: {
    glow: "bg-green-500",
    text: "text-green-400",
    bar: "bg-green-500/50"
  },
  yellow: {
    glow: "bg-yellow-500",
    text: "text-yellow-400",
    bar: "bg-yellow-500/50"
  },
  primary: {
    glow: "bg-primary-500",
    text: "text-primary-400",
    bar: "bg-primary-500/50"
  },
  orange: {
    glow: "bg-orange-500",
    text: "text-orange-400",
    bar: "bg-orange-500/50"
  },
  blue: {
    glow: "bg-blue-500",
    text: "text-blue-400",
    bar: "bg-blue-500/50"
  }
};

const StatCard = ({ title, value, unit, icon: Icon, color, delay }) => {
  const classes = colorClasses[color] || colorClasses.primary;
  const isHeart = title === "Heart Rate";
  const numericVal = Number(value);
  const pulseDuration = isHeart && numericVal > 0 ? (60 / numericVal) : 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="glass-panel p-6 relative overflow-hidden group"
    >
      {/* Dynamic pulsing background glow */}
      <motion.div
        animate={isHeart ? {
          scale: [1, 1.15, 0.95, 1.1, 1],
          opacity: [0.1, 0.22, 0.08, 0.2, 0.1]
        } : {}}
        transition={isHeart ? {
          duration: pulseDuration,
          repeat: Infinity,
          ease: "easeInOut"
        } : {}}
        className={`absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-10 blur-xl ${classes.glow} group-hover:scale-150 transition-transform duration-500`}
      />
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-gray-400 text-sm font-medium mb-1">{title}</p>
          <div className="flex items-baseline gap-1">
            <h3 className="text-3xl font-bold text-white">
              {typeof value === 'number' ? value.toFixed(1).replace(/\.0$/, '') : value}
            </h3>
            <span className="text-sm text-gray-500">{unit}</span>
          </div>
        </div>
        <div className={`p-3 rounded-xl bg-white/5 ${classes.text}`}>
          {isHeart ? (
            <motion.div
              animate={{
                scale: [1, 1.25, 0.95, 1.2, 1],
              }}
              transition={{
                duration: pulseDuration,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <Icon className="w-6 h-6" />
            </motion.div>
          ) : (
            <Icon className="w-6 h-6" />
          )}
        </div>
      </div>
      
      {/* Animated Mini Chart Line */}
      <div className="h-10 w-full mt-4 flex items-end gap-1">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className={`w-full rounded-t-sm ${classes.bar}`}
            initial={{ height: "10%" }}
            animate={{ height: `${20 + Math.random() * 80}%` }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              repeatType: "reverse",
              delay: i * 0.1
            }}
          />
        ))}
      </div>
    </motion.div>
  );
};

const DashboardStats = () => {
  const { vitals, loading, error, isOnline } = useRealtimeVitals();
  const [dismissedFall, setDismissedFall] = useState(false);
  const chartContainerRef = useRef(null);
  const chartWidth = useParentWidth(chartContainerRef);

  const [bpmHistory, setBpmHistory] = useState(() => {
    const history = [];
    const now = Date.now();
    for (let i = 29; i >= 0; i--) {
      const time = new Date(now - i * 2000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const randomOffset = Math.sin(i / 2) * 5 + (Math.random() * 4 - 2);
      history.push({
        time,
        bpm: Math.round(72 + randomOffset)
      });
    }
    return history;
  });

  useEffect(() => {
    if (vitals && vitals.bpm) {
      setBpmHistory(prev => {
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const newHistory = [...prev, {
          time,
          bpm: Number(vitals.bpm.toFixed(1))
        }];
        return newHistory.slice(-30);
      });
    }
  }, [vitals.bpm]);

  useEffect(() => {
    if (vitals && !vitals.fallDetected) {
      setDismissedFall(false);
    }
  }, [vitals?.fallDetected]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 glass-panel border-primary-500/20">
        <Activity className="w-12 h-12 text-primary-500 animate-spin mb-4" />
        <p className="text-gray-400 text-lg font-mono">Initializing Neural Connection Vitals...</p>
        <div className="w-48 h-1 bg-white/10 rounded-full mt-4 overflow-hidden relative">
          <motion.div 
            className="h-full bg-primary-500 absolute top-0 left-0"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </div>
      </div>
    );
  }

  const bpm = vitals ? vitals.bpm : 72;
  const spo2 = vitals ? vitals.spo2 : 98;
  const temp = vitals ? vitals.temperature : 98.6;
  const hydration = vitals ? vitals.hydration : 64;
  const fallDetected = vitals ? vitals.fallDetected : false;

  const getHeartRateColor = (hr) => {
    if (hr < 60) return "yellow";
    if (hr > 100) return "red";
    return "green";
  };

  const hrColor = getHeartRateColor(bpm);

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-200 text-sm flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            <span>Neural connection error. Running in local fallback mode. ({error.message})</span>
          </div>
        </div>
      )}

      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-2xl font-bold mb-1">Real-time Biometrics</h2>
          <p className="text-sm text-gray-400">Live sync from wearable neural-link</p>
        </div>
        
        <div className={`flex items-center gap-2 text-sm ${isOnline ? 'text-primary-500 bg-primary-500/10 border-primary-500/20' : 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20'} px-3 py-1 rounded-full border transition-all duration-300`}>
          <span className="relative flex h-2 w-2">
            {isOnline && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-500 opacity-75"></span>
            )}
            <span className={`relative inline-flex rounded-full h-2 w-2 ${isOnline ? 'bg-primary-500' : 'bg-yellow-500'}`}></span>
          </span>
          {isOnline ? 'Syncing Active' : 'Syncing Offline'}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Heart Rate" value={bpm} unit="bpm" icon={Heart} color={hrColor} delay={0.1} />
        <StatCard title="Blood Oxygen" value={spo2} unit="%" icon={Wind} color="primary" delay={0.2} />
        <StatCard title="Body Temp" value={temp} unit="°F" icon={Thermometer} color="orange" delay={0.3} />
        <StatCard title="Hydration" value={hydration} unit="%" icon={Droplets} color="blue" delay={0.4} />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="glass-panel p-6 mt-6"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold">Neural Activity & Stress Level</h3>
          <select className="bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-sm outline-none">
            <option>Today</option>
            <option>This Week</option>
            <option>This Month</option>
          </select>
        </div>
        
        {/* Dynamic observed container width */}
        <div ref={chartContainerRef} className="h-64 w-full relative">
          <div className="absolute inset-0 flex flex-col justify-between py-6 pointer-events-none opacity-20">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="w-full h-px bg-white/5" />
            ))}
          </div>
          
          {chartWidth > 0 && (
            <AreaChart width={chartWidth} height={256} data={bpmHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorBpm" x1="0" y1="0" x2="0" y2="100%">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" vertical={false} />
              <XAxis 
                dataKey="time" 
                stroke="rgba(255, 255, 255, 0.3)" 
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                domain={['auto', 'auto']} 
                stroke="rgba(255, 255, 255, 0.3)" 
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip 
                contentStyle={{ 
                  background: 'rgba(3, 7, 18, 0.85)', 
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '1rem',
                  backdropFilter: 'blur(12px)',
                  color: 'white'
                }}
                labelStyle={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.8rem' }}
                itemStyle={{ color: '#8b5cf6', fontWeight: 'bold' }}
              />
              <Area 
                type="monotone" 
                dataKey="bpm" 
                stroke="#8b5cf6" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorBpm)" 
                animationDuration={300}
              />
            </AreaChart>
          )}
        </div>
      </motion.div>

      <AnimatePresence>
        {fallDetected && !dismissedFall && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-red-950/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div className="absolute inset-0 border-[20px] border-red-500/10 pointer-events-none animate-pulse" />
            
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="glass-panel border-red-500/50 p-8 max-w-lg w-full text-center relative overflow-hidden bg-black/80 shadow-[0_0_50px_rgba(239,68,68,0.5)]"
            >
              <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full opacity-10 blur-2xl bg-red-500 animate-pulse" />
              
              <div className="flex flex-col items-center mb-6">
                <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center border-2 border-red-500 mb-4 animate-bounce">
                  <ShieldAlert className="w-10 h-10 text-red-500" />
                </div>
                <h2 className="text-3xl font-black text-red-500 uppercase tracking-wide drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]">
                  Fall Detected
                </h2>
                <span className="text-xs text-red-400 font-mono tracking-widest mt-1">EMERGENCY PROTOCOL ACTIVE</span>
              </div>
              
              <p className="text-gray-300 text-sm leading-relaxed mb-6">
                The wearable neural link has detected a sudden deceleration event. Emergency contacts are being notified. Vitals telemetry is streaming to local emergency services.
              </p>
              
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-white/5 border border-red-500/20 rounded-xl p-3">
                  <p className="text-xs text-gray-500 mb-1">Heart Rate</p>
                  <p className="text-lg font-bold text-white">{bpm.toFixed(1).replace(/\.0$/, '')} <span className="text-xs font-normal text-red-400">bpm</span></p>
                </div>
                <div className="bg-white/5 border border-red-500/20 rounded-xl p-3">
                  <p className="text-xs text-gray-500 mb-1">Blood Oxygen</p>
                  <p className="text-lg font-bold text-white">{spo2} <span className="text-xs font-normal text-red-400">%</span></p>
                </div>
                <div className="bg-white/5 border border-red-500/20 rounded-xl p-3">
                  <p className="text-xs text-gray-500 mb-1">Body Temp</p>
                  <p className="text-lg font-bold text-white">{temp.toFixed(1).replace(/\.0$/, '')} <span className="text-xs font-normal text-red-400">°F</span></p>
                </div>
              </div>
              
              <div className="flex gap-4">
                <button
                  onClick={() => setDismissedFall(true)}
                  className="flex-1 py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 font-bold transition-all text-sm uppercase tracking-wider cursor-pointer"
                >
                  Dismiss Alert
                </button>
                <a
                  href="/sos"
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white font-bold transition-all text-sm uppercase tracking-wider shadow-[0_0_15px_rgba(239,68,68,0.4)] hover:scale-[1.02] flex items-center justify-center gap-2"
                >
                  <Activity className="w-4 h-4 animate-pulse" />
                  View SOS
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DashboardStats;
