import { useState, useEffect, useRef } from 'react';
import { ref, onValue } from 'firebase/database';
import { rtdb } from '../firebase/config';

const FALLBACK_VITALS = {
  bpm: 72,
  spo2: 98,
  temperature: 98.6,
  hydration: 64,
  x: 0,
  y: 0,
  z: 0,
  fallDetected: false,
  timestamp: Date.now() / 1000
};

export function useRealtimeVitals() {
  const [vitals, setVitals] = useState(FALLBACK_VITALS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  
  const lastUpdateRef = useRef(null);

  useEffect(() => {
    let unsubscribe = () => {};
    
    try {
      const vitalsRef = ref(rtdb, '/jatayu/live');
      
      unsubscribe = onValue(vitalsRef, (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          
          const formattedData = {
            bpm: data.bpm !== undefined ? Number(data.bpm) : FALLBACK_VITALS.bpm,
            spo2: data.spo2 !== undefined ? Number(data.spo2) : FALLBACK_VITALS.spo2,
            temperature: data.temperature !== undefined ? Number(data.temperature) : FALLBACK_VITALS.temperature,
            hydration: data.hydration !== undefined ? Number(data.hydration) : FALLBACK_VITALS.hydration,
            x: data.x !== undefined ? Number(data.x) : FALLBACK_VITALS.x,
            y: data.y !== undefined ? Number(data.y) : FALLBACK_VITALS.y,
            z: data.z !== undefined ? Number(data.z) : FALLBACK_VITALS.z,
            fallDetected: !!data.fallDetected,
            timestamp: data.timestamp !== undefined ? Number(data.timestamp) : (Date.now() / 1000)
          };

          setVitals(formattedData);
          lastUpdateRef.current = Date.now();
          setIsOnline(true);
          setError(null);
        } else {
          console.warn("No data available at /jatayu/live path in Firebase RTDB. Using fallback values.");
          setVitals(FALLBACK_VITALS);
        }
        setLoading(false);
      }, (err) => {
        console.error("Firebase Realtime Database listener error:", err);
        setError(err);
        setLoading(false);
        setIsOnline(false);
      });
    } catch (err) {
      console.error("Failed to initialize Firebase Realtime Database subscription:", err);
      setError(err);
      setLoading(false);
      setIsOnline(false);
    }

    // Check connection status every 1 second
    const interval = setInterval(() => {
      if (lastUpdateRef.current) {
        const timeDiff = Date.now() - lastUpdateRef.current;
        if (timeDiff > 5000) {
          setIsOnline(false);
        } else {
          setIsOnline(true);
        }
      } else {
        setIsOnline(false);
      }
    }, 1000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  return { vitals, loading, error, isOnline };
}
