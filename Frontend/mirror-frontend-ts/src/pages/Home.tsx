import React, { useRef, useState, useEffect } from 'react';
import axios from 'axios';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import type { ThreeElements } from '@react-three/fiber';
import { OrbitControls, Stars, Html, Line } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { motion, AnimatePresence } from 'framer-motion';

// Extend the JSX IntrinsicElements interface globally for all JSX environments
declare global {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
  namespace React {
    namespace JSX {
      interface IntrinsicElements extends ThreeElements {}
    }
  }
}

// Props Interface for EmotionStar
interface EmotionStarProps {
  position: [number, number, number];
  nickname: string;
  emotion: string;
  essence: string;
  intensity: number;
  timestamp: number;
  resonance: number;
  currentRoom: string;
  onResonate: () => void;
}

// Reusable EmotionStar component
export function EmotionStar({ 
  position, 
  nickname, 
  emotion, 
  essence, 
  intensity, 
  timestamp, 
  resonance,
  currentRoom,
  onResonate
}: EmotionStarProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Breathing speeds map based on emotion intensity
  const getBreathingSpeed = (emotionStr: string) => {
    const e = emotionStr.toLowerCase();
    if (e.includes("anxiety") || e.includes("fear")) return 3.0;
    if (e.includes("joy")) return 2.0;
    if (e.includes("calm")) return 0.5;
    if (e.includes("melancholy") || e.includes("sad")) return 1.0;
    return 1.0;
  };

  // Physics animation loop: floating oscillation, axial rotation, and breathing scale + visual aging
  useFrame((state) => {
    if (meshRef.current) {
      if (!isHovered) {
        // Floating oscillation
        meshRef.current.position.y = position[1] + Math.sin(state.clock.getElapsedTime() + position[0]) * 0.15;
        
        // Axial rotation
        meshRef.current.rotation.y += 0.01;

        // Breathing animation scaling (increased by resonance count)
        const breathingSpeed = getBreathingSpeed(emotion);
        const baseScale = 0.35 + (intensity * 0.25) + (resonance * 0.05);
        const pulse = Math.sin(state.clock.getElapsedTime() * breathingSpeed) * 0.05;
        const currentScale = baseScale + pulse;
        meshRef.current.scale.set(currentScale, currentScale, currentScale);
      }

      // Visual Aging: opacity decays from 1.0 down to 0.15 over 24 hours (86400s)
      if (meshRef.current.material) {
        const ageSeconds = (Date.now() / 1000) - timestamp;
        const opacity = Math.max(0.15, 1.0 - (ageSeconds / 86400) * 0.85);
        const material = meshRef.current.material as THREE.MeshStandardMaterial;
        material.opacity = opacity;
      }
    }

    // Pulse the resonance ring if it exists
    if (ringRef.current && !isHovered) {
      ringRef.current.rotation.z += 0.005;
      const ringPulse = 1.0 + Math.sin(state.clock.getElapsedTime() * 4) * 0.15;
      ringRef.current.scale.set(ringPulse, ringPulse, ringPulse);
    }
  });

  // Base hex color map based on core emotion category
  const getStellarColor = (emotionStr: string) => {
    const e = emotionStr.toLowerCase();
    if (e.includes("joy")) return "#FFD700";
    if (e.includes("anxiety") || e.includes("fear")) return "#A020F0";
    if (e.includes("melancholy") || e.includes("sad")) return "#1E90FF";
    if (e.includes("calm")) return "#00FA9A";
    return "#FFFFFF";
  };

  // Axios post handler to trigger anonymous resonance
  const handleResonate = async () => {
    try {
      await axios.post(`http://localhost:8000/resonate/${currentRoom}/${nickname}`);
      onResonate();
    } catch (err) {
      console.error("Resonance error:", err);
    }
  };

  const starColor = getStellarColor(emotion);

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerOver={(e: any) => {
        e.stopPropagation();
        setIsHovered(true);
      }}
      onPointerOut={() => {
        setIsHovered(false);
      }}
    >
      <sphereGeometry args={[1, 32, 32]} />
      {/* Enable transparency for Visual Aging decay, bypass tone mapping for Bloom */}
      <meshStandardMaterial
        color={starColor}
        emissive={isHovered || resonance > 0 ? starColor : "#000000"}
        emissiveIntensity={isHovered ? 2.5 : (resonance > 0 ? Math.min(1.5, resonance * 0.3) : 0)}
        toneMapped={false}
        transparent={true}
      />
      {/* Faint pulsing ring for resonated stars */}
      {resonance > 0 && (
        <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.3, 1.4, 64]} />
          <meshBasicMaterial 
            color={starColor} 
            side={THREE.DoubleSide} 
            transparent={true} 
            opacity={0.4} 
            toneMapped={false}
          />
        </mesh>
      )}
      {/* High-Contrast Interactive Tooltip overlay with pointer events active */}
      {isHovered && (
        <Html distanceFactor={6} position={[0, 0.8, 0]} center zIndexRange={[100, 0]}>
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            style={{
              background: 'rgba(15, 15, 15, 0.85)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              padding: '12px',
              borderRadius: '12px',
              color: 'white',
              pointerEvents: 'auto',
              fontFamily: 'system-ui, sans-serif',
              boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
              whiteSpace: 'nowrap',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              textShadow: '0px 2px 4px rgba(0, 0, 0, 1)'
            }}
          >
            <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{nickname}</div>
            <div style={{ fontWeight: 'bold', color: starColor, fontSize: '12px' }}>{emotion}</div>
            <div style={{ fontStyle: 'italic', fontSize: '11px', opacity: 0.8 }}>"{essence}"</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
              <button
                onClick={handleResonate}
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '11px',
                  padding: '4px 8px',
                  cursor: 'pointer',
                  fontFamily: 'system-ui, sans-serif',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                }}
              >
                Resonate 🌌
              </button>
              <span style={{ fontSize: '12px', fontWeight: 'bold', color: starColor }}>
                {resonance}
              </span>
            </div>
          </motion.div>
        </Html>
      )}
    </mesh>
  );
}

export default function Home() {
  // Foundational state parameters
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);
  const [userNickname, setUserNickname] = useState<string | null>(null);
  const [sessionUID, setSessionUID] = useState<string>("");

  // Input states
  const [nicknameInput, setNicknameInput] = useState("");
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [isJoin, setIsJoin] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Journal ingestion states
  const [journalText, setJournalText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  // Invite HUD states
  const [copied, setCopied] = useState(false);

  // Live Star state database
  const [liveStars, setLiveStars] = useState<Record<string, any>>({});

  // Constellation Oracle states
  const [oracleForecast, setOracleForecast] = useState<string | null>(null);
  const [loadingOracle, setLoadingOracle] = useState(false);

  // Daily introspective journaling prompt
  const [dailyPrompt, setDailyPrompt] = useState("What is on your mind today?");

  // Compute total active star count for the room
  const currentStarCount = Object.keys(liveStars).length;

  // Load session UID and check query parameters on mount
  useEffect(() => {
    console.log("React initialized:", React.version);
    
    // Manage local anonymous browser-generated UUID
    let uuid = localStorage.getItem("mirror_uuid");
    if (!uuid) {
      uuid = Math.random().toString(36).substring(2, 11);
      localStorage.setItem("mirror_uuid", uuid);
    }
    setSessionUID(uuid);

    // Read room invite code from URL search param
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get("room");
    if (roomParam && roomParam.length === 5) {
      setRoomCodeInput(roomParam.toUpperCase());
      setIsJoin(true);
    }

    // Fetch the daily introspective prompt
    axios.get("http://localhost:8000/daily-prompt")
      .then(res => {
        if (res.data && res.data.prompt) {
          setDailyPrompt(res.data.prompt);
        }
      })
      .catch(err => {
        console.error("Failed to fetch daily prompt:", err);
      });
  }, []);

  // Fetch active stars for current room
  const fetchStars = async (roomCode: string) => {
    try {
      const res = await axios.get(`http://localhost:8000/room/${roomCode}/stars`);
      setLiveStars(res.data);
    } catch (err) {
      console.error("Failed to fetch constellation stars:", err);
    }
  };

  // Consult the constellation oracle
  const fetchOracle = async () => {
    if (!currentRoom) return;
    setLoadingOracle(true);
    try {
      const res = await axios.get(`http://localhost:8000/oracle/${currentRoom}`);
      setOracleForecast(res.data.forecast);
    } catch (err) {
      console.error("Failed to consult oracle:", err);
      setOracleForecast("A cosmic disturbance blocks the oracle's sight.");
    } finally {
      setLoadingOracle(false);
    }
  };

  // Polling Hook for live star updates
  useEffect(() => {
    if (!currentRoom) return;

    // Fetch immediately
    fetchStars(currentRoom);

    // Start 5-second polling interval
    const interval = setInterval(() => {
      fetchStars(currentRoom);
    }, 5000);

    // Cleanup interval on unmount or room change
    return () => clearInterval(interval);
  }, [currentRoom]);

  // Reset oracle when leaving room
  useEffect(() => {
    if (!currentRoom) {
      setOracleForecast(null);
    }
  }, [currentRoom]);

  // Mathematical pseudo-random position generator based on nickname string
  const getDeterministicPosition = (name: string): [number, number, number] => {
    let hash1 = 0;
    let hash2 = 0;
    let hash3 = 0;
    
    for (let i = 0; i < name.length; i++) {
      const MathChar = name.charCodeAt(i);
      hash1 = (hash1 * 31 + MathChar) % 1000;
      hash2 = (hash2 * 37 + MathChar) % 1000;
      hash3 = (hash3 * 41 + MathChar) % 1000;
    }
    
    // Distribute X, Z within [-8, 8] and Y within [-4, 4]
    const x = (hash1 / 1000) * 16 - 8;
    const y = (hash2 / 1000) * 8 - 4;
    const z = (hash3 / 1000) * 16 - 8;
    
    return [x, y, z];
  };

  // Axios: Create New Constellation
  const handleCreate = async () => {
    setErrorMessage("");
    try {
      const res = await axios.post("http://localhost:8000/create-room");
      const code = res.data.room_code;
      
      // Auto-assign host identity in Redis room database
      await axios.post("http://localhost:8000/join-room", {
        room_code: code,
        nickname: "Host",
        user_id: sessionUID
      });

      setCurrentRoom(code);
      setUserNickname("Host");
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Could not spawn new constellation. Server error.");
    }
  };

  // Axios: Join Existing Room
  const handleJoin = async () => {
    setErrorMessage("");
    const cleanNickname = nicknameInput.trim();
    const cleanRoomCode = roomCodeInput.trim().toUpperCase();

    if (!cleanNickname) {
      setErrorMessage("Nickname is required.");
      return;
    }
    if (!cleanRoomCode || cleanRoomCode.length !== 5) {
      setErrorMessage("Please enter a valid 5-letter Room Code.");
      return;
    }

    try {
      await axios.post("http://localhost:8000/join-room", {
        room_code: cleanRoomCode,
        nickname: cleanNickname,
        user_id: sessionUID
      });

      setCurrentRoom(cleanRoomCode);
      setUserNickname(cleanNickname);
    } catch (err: any) {
      if (err.response && err.response.status === 404) {
        setErrorMessage("This constellation has dissolved or never existed.");
      } else if (err.response && err.response.status === 403) {
        setErrorMessage(err.response.data?.detail || "Nickname already taken in this constellation.");
      } else {
        setErrorMessage("Failed to join. Please check your credentials.");
      }
    }
  };

  // Axios: Analyze and ingest journal text
  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = journalText.trim();
    if (!text || text.length > 500 || !currentRoom) return;

    setIsSubmitting(true);
    setErrorToast(null);
    try {
      await axios.post("http://localhost:8000/analyze", {
        text: text,
        nickname: userNickname || "Guest",
        room_code: currentRoom,
        user_id: sessionUID
      });

      setJournalText("");
      // Immediately fetch stars after analysis success to show the new star instantly
      await fetchStars(currentRoom);
    } catch (err: any) {
      console.error("Star generation error:", err);
      const msg = err.response?.data?.detail || "A disturbance in the void prevented your entry. Please try again.";
      setErrorToast(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Clipboard invite handler
  const handleInvite = () => {
    const inviteLink = `${window.location.origin}?room=${currentRoom}`;
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Capture WebGL Canvas snapshot and download as PNG
  const takeSnapshot = () => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      try {
        const imageURL = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = 'My_Constellation.png';
        link.href = imageURL;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (err) {
        console.error("Failed to capture snapshot:", err);
      }
    }
  };

  // Procedural mapping of live star values to coordinate configurations
  const starsList = Object.values(liveStars).map((star: any) => {
    const pos = getDeterministicPosition(star.nickname);
    return {
      position: pos,
      nickname: star.nickname,
      emotion: star.emotion,
      essence: star.essence,
      intensity: 0.75, // Default visibility scale
      timestamp: star.timestamp,
      resonance: star.resonance || 0
    };
  });

  // Coordinates array for paths linking live stars
  const points: [number, number, number][] = starsList.map(star => star.position);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden', background: '#030303' }}>
      
      {/* Floating Error Toast Banner */}
      {errorToast !== null && (
        <div style={{
          position: 'absolute',
          top: '16px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 50,
          background: 'rgba(20, 10, 10, 0.85)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 100, 100, 0.3)',
          borderRadius: '12px',
          padding: '12px 20px',
          color: 'white',
          fontFamily: 'system-ui, sans-serif',
          fontSize: '13px',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          maxWidth: '90%',
          width: 'max-content'
        }}>
          <span>{errorToast}</span>
          <button
            onClick={() => setErrorToast(null)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'rgba(255, 255, 255, 0.6)',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 'bold',
              padding: '0 4px',
              outline: 'none',
              transition: 'color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'white'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)'}
          >
            &#x2715;
          </button>
        </div>
      )}

      {/* 3D WebGL Canvas Layer (Always running in the background) */}
      <Canvas 
        camera={{ position: [0, 5, 20], fov: 60 }} 
        style={{ width: '100%', height: '100%', touchAction: 'none' }}
        dpr={[1, 1.5]}
        gl={{ preserveDrawingBuffer: true }}
      >
        {/* Soft Ambient Light */}
        <ambientLight intensity={0.4} />
        
        {/* Depth point lighting */}
        <pointLight position={[10, 15, 10]} intensity={1.5} castShadow />
        
        {/* Rich Starfield environment - reduced count to 3000 for graphics optimization */}
        <Stars 
          radius={120} 
          depth={60} 
          count={3000} 
          factor={5} 
          saturation={0.5} 
          fade={true} 
          speed={1.5} 
        />
        
        {/* Constellation Nodes Mapping */}
        {starsList.map((star) => (
          <EmotionStar 
            key={star.nickname} 
            {...star} 
            currentRoom={currentRoom || ""}
            onResonate={() => fetchStars(currentRoom || "")}
          />
        ))}

        {/* Vector Line Paths - Only render if we have at least 2 points to link */}
        {points.length >= 2 && (
          <Line 
            points={points} 
            color="rgba(255, 255, 255, 0.25)" 
            lineWidth={1} 
            dashed={true} 
            dashScale={2} 
          />
        )}

        {/* Fluid touch controls optimized with damping */}
        <OrbitControls 
          enableZoom={true} 
          enablePan={true} 
          enableRotate={true} 
          zoomSpeed={0.5} 
          minDistance={5} 
          maxDistance={40} 
          enableDamping={true}
          {...({ touchAction: "none" } as any)}
        />

        {/* Celestial Glow Post-Processing pipeline - disabled multisampling for performance boost */}
        <EffectComposer enableNormalPass={false} multisampling={0}>
          <Bloom 
            luminanceThreshold={0.2} 
            mipmapBlur 
            intensity={1.5} 
            luminanceSmoothing={0.9} 
          />
        </EffectComposer>
      </Canvas>

      {/* Responsive Landing Form Overlay with Framer Motion transitions */}
      <AnimatePresence>
        {currentRoom === null && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, x: "-50%", y: "-40%" }}
            animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
            exit={{ opacity: 0, scale: 1.05, x: "-50%", y: "-50%", filter: "blur(10px)" }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              zIndex: 10,
              background: 'linear-gradient(135deg, rgba(15, 15, 25, 0.7) 0%, rgba(5, 5, 10, 0.8) 100%)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '24px',
              padding: '40px',
              color: 'white',
              fontFamily: 'system-ui, sans-serif',
              boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
              width: '90%',
              maxWidth: '360px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              boxSizing: 'border-box'
            }}
          >
            {/* Header */}
            <div style={{ textAlign: 'center' }}>
              <h1 style={{ margin: 0, fontSize: '32px', fontWeight: 800, letterSpacing: '0.1em' }}>Mirror</h1>
              <p style={{ margin: '8px 0 0 0', fontSize: '13px', opacity: 0.6 }}>Reflect anonymously. Connect ephemerally.</p>
            </div>

            {/* Action Tabs */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => { setIsJoin(false); setErrorMessage(""); }}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '12px',
                  background: !isJoin ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: 'white',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                Create Sky
              </button>
              <button
                onClick={() => { setIsJoin(true); setErrorMessage(""); }}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '12px',
                  background: isJoin ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: 'white',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                Join Sky
              </button>
            </div>

            {/* Inputs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, opacity: 0.8 }}>NICKNAME</label>
                <input
                  type="text"
                  maxLength={20}
                  value={nicknameInput}
                  onChange={(e) => setNicknameInput(e.target.value)}
                  placeholder="Choose a nickname"
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    borderRadius: '8px',
                    padding: '10px 14px',
                    color: 'white',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
              </div>

              {isJoin && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 600, opacity: 0.8 }}>ROOM CODE</label>
                  <input
                    type="text"
                    maxLength={5}
                    value={roomCodeInput}
                    onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                    placeholder="5-LETTER CODE"
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      borderRadius: '8px',
                      padding: '10px 14px',
                      color: 'white',
                      fontSize: '14px',
                      outline: 'none',
                      textTransform: 'uppercase',
                      letterSpacing: '0.1em'
                    }}
                  />
                </div>
              )}
            </div>

            {/* Error Notice */}
            {errorMessage && (
              <div style={{ color: '#FF6B6B', fontSize: '12px', textAlign: 'center', lineHeight: '1.4' }}>
                {errorMessage}
              </div>
            )}

            {/* Action Button */}
            <button
              onClick={isJoin ? handleJoin : handleCreate}
              style={{
                background: 'white',
                border: 'none',
                color: 'black',
                padding: '12px',
                borderRadius: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                fontSize: '14px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.02)';
                e.currentTarget.style.boxShadow = '0 0 15px rgba(255,255,255,0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              {isJoin ? "Enter Constellation" : "Ignite Sky"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Constellation HUD & Submit Overlays */}
      {currentRoom !== null && (
        <>
          {/* Top-Left Sharing Dashboard Room HUD Card */}
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            background: 'rgba(10, 10, 15, 0.5)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '16px',
            padding: '16px 20px',
            color: 'white',
            fontFamily: 'system-ui, sans-serif',
            zIndex: 20,
            boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.4)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            width: '90%',
            maxWidth: '220px',
            boxSizing: 'border-box'
          }}>
            <div style={{ fontSize: '12px', opacity: 0.5, letterSpacing: '0.05em' }}>CONSTELLATION</div>
            <div style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '0.1em' }}>{currentRoom}</div>
            <div style={{ fontSize: '12px', opacity: 0.7 }}>Nickname: <strong>{userNickname}</strong></div>
            
            {/* Active Stars capacity display with warning colors */}
            <div style={{ 
              fontSize: '12px', 
              color: currentStarCount >= 15 ? '#FF6B6B' : 'rgba(255, 255, 255, 0.8)',
              fontWeight: currentStarCount >= 15 ? 700 : 400
            }}>
              Stars: {currentStarCount} / 15
            </div>

            <button
              onClick={handleInvite}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#00FA9A',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 'bold',
                padding: '4px 0',
                textAlign: 'left',
                outline: 'none',
                textDecoration: 'underline'
              }}
            >
              {copied ? "Copied Link!" : "Invite Friends"}
            </button>
            
            {/* Consult Oracle Button if there are >= 3 stars */}
            {currentStarCount >= 3 && (
              <button
                onClick={fetchOracle}
                disabled={loadingOracle}
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  color: 'white',
                  padding: '8px 12px',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  fontSize: '11px',
                  fontWeight: 'bold',
                  fontFamily: 'system-ui, sans-serif',
                  textAlign: 'center',
                  marginTop: '4px',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
              >
                {loadingOracle ? "Consulting..." : "Consult Oracle 👁️"}
              </button>
            )}

            {/* Microscopic void dissolution explanation */}
            <div style={{ fontSize: '9px', opacity: 0.4, marginTop: '4px', maxWidth: '180px', lineHeight: '1.3' }}>
              All stars naturally dissolve into the void after 24 hours.
            </div>

            {/* Framer Motion drop-down oracle block */}
            <AnimatePresence>
              {oracleForecast && (
                <motion.div
                  initial={{ opacity: 0, height: 0, marginTop: 0 }}
                  animate={{ opacity: 1, height: 'auto', marginTop: 10 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  transition={{ duration: 0.3 }}
                  style={{
                    fontSize: '12px',
                    fontStyle: 'italic',
                    color: '#00FA9A',
                    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                    paddingTop: '8px',
                    overflow: 'hidden',
                    lineHeight: '1.4'
                  }}
                >
                  "{oracleForecast}"
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom-Center Layout-Anchored Journal Ingestion Sheet (Mobile Friendly) */}
          <form 
            onSubmit={handleAnalyze}
            style={{
              position: 'absolute',
              bottom: '16px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '90%',
              maxWidth: '480px',
              background: 'rgba(10, 10, 15, 0.55)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '20px',
              padding: '20px',
              color: 'white',
              fontFamily: 'system-ui, sans-serif',
              zIndex: 10,
              boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.5)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              boxSizing: 'border-box'
            }}
          >
            <div style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.05em' }}>ADD YOUR STAR</div>
            <textarea
              maxLength={500}
              value={journalText}
              onChange={(e) => setJournalText(e.target.value)}
              placeholder={dailyPrompt}
              style={{
                width: '100%',
                height: '80px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '10px',
                padding: '10px',
                color: 'white',
                fontSize: '13px',
                outline: 'none',
                resize: 'none',
                boxSizing: 'border-box'
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', opacity: 0.5 }}>{journalText.length}/500</span>
              <button
                type="submit"
                disabled={isSubmitting || !journalText.trim()}
                style={{
                  background: isSubmitting || !journalText.trim() ? 'rgba(255, 255, 255, 0.2)' : 'white',
                  border: 'none',
                  color: 'black',
                  padding: '8px 16px',
                  borderRadius: '16px',
                  fontWeight: 700,
                  fontSize: '12px',
                  cursor: isSubmitting || !journalText.trim() ? 'default' : 'pointer',
                  transition: 'all 0.2s',
                  opacity: isSubmitting ? 0.6 : 1
                }}
              >
                {isSubmitting ? "Aligning Stars..." : "Release Star"}
              </button>
            </div>
          </form>

          {/* Top-Right Control Buttons Group (Responsive Flow) */}
          <div style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            display: 'flex',
            gap: '10px',
            zIndex: 20,
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'flex-end',
            maxWidth: '280px',
          }}>
            <button
              onClick={takeSnapshot}
              style={{
                background: 'rgba(10, 10, 15, 0.5)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: 'white',
                padding: '8px 16px',
                borderRadius: '16px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
                whiteSpace: 'nowrap'
              }}
            >
              📸 Capture Cosmos
            </button>
            <button
              onClick={() => {
                setCurrentRoom(null);
                setUserNickname(null);
                setLiveStars({});
              }}
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: 'white',
                padding: '8px 16px',
                borderRadius: '16px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              Leave Sky
            </button>
          </div>
        </>
      )}

    </div>
  );
}
