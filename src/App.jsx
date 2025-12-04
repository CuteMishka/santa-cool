import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot, 
  updateDoc, 
  addDoc, 
  serverTimestamp 
} from "firebase/firestore";
import { 
  Gift, 
  Users, 
  Copy, 
  LogOut, 
  Sparkles,
  CalendarCheck,
  ArrowRight,
  CheckCircle,
  XCircle
} from 'lucide-react';

// --- КОНФИГУРАЦИЯ FIREBASE (PRODUCTION) ---
const firebaseConfig = {
  apiKey: "AIzaSyC7Yo9jOuY2hM3eeIpEIWCkQnDp1OP9WpQ",
  authDomain: "secret-santa-3a37d.firebaseapp.com",
  projectId: "secret-santa-3a37d",
  storageBucket: "secret-santa-3a37d.firebasestorage.app",
  messagingSenderId: "451544315426",
  appId: "1:451544315426:web:8a46a92eef771217a8fc7b",
  measurementId: "G-4VVSZKGRLL"
};

// Инициализация
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- КОМПОНЕНТЫ ДИЗАЙНА ---

const BackgroundEffects = () => (
  <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
    <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[120px] animate-pulse" style={{ animationDuration: '8s' }} />
    <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[60%] bg-blue-600/20 rounded-full blur-[120px] animate-pulse" style={{ animationDuration: '10s', animationDelay: '1s' }} />
    <div className="absolute top-[40%] left-[30%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[100px]" />
  </div>
);

const Snowfall = () => {
  const snowflakes = useMemo(() => {
    return Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      animationDuration: `${Math.random() * 8 + 10}s`,
      animationDelay: `${Math.random() * 5}s`,
      opacity: Math.random() * 0.4 + 0.1,
      size: Math.random() * 6 + 2
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      {snowflakes.map((flake) => (
        <div
          key={flake.id}
          className="absolute bg-white rounded-full"
          style={{
            left: flake.left,
            top: -10,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animation: `fall ${flake.animationDuration} linear infinite`,
            animationDelay: flake.animationDelay,
            boxShadow: `0 0 ${flake.size * 2}px rgba(255,255,255,0.8)`
          }}
        />
      ))}
      <style>{`
        @keyframes fall {
          0% { transform: translateY(-20px) translateX(0px); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(110vh) translateX(${Math.random() * 50 - 25}px); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

const GlassCard = ({ children, className = "" }) => (
  <div className={`bg-slate-900/40 backdrop-blur-xl border border-white/10 shadow-2xl rounded-3xl ${className}`}>
    {children}
  </div>
);

const Button = ({ children, onClick, variant = 'primary', disabled, className = "" }) => {
  const baseStyle = "px-6 py-3 rounded-xl font-medium transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2";
  const variants = {
    primary: "bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 border border-indigo-400/20",
    secondary: "bg-white/5 hover:bg-white/10 text-white border border-white/10 backdrop-blur-md",
    accent: "bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-400 hover:to-orange-400 text-white shadow-lg shadow-rose-500/25 border border-rose-400/20",
    ghost: "bg-transparent hover:bg-white/5 text-slate-300 hover:text-white"
  };
  
  return (
    <button onClick={onClick} disabled={disabled} className={`${baseStyle} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

const Input = ({ value, onChange, placeholder, className = "" }) => (
  <div className="relative group">
    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition duration-500" />
    <input 
      type="text" 
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`relative w-full bg-slate-950/50 border border-white/10 rounded-xl p-4 text-white placeholder-slate-500 focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 outline-none transition-all backdrop-blur-sm ${className}`}
    />
  </div>
);

// --- КОМПОНЕНТ УВЕДОМЛЕНИЙ ---
const Notification = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-4 duration-300">
      <div className={`px-6 py-3 rounded-xl shadow-2xl backdrop-blur-md border flex items-center gap-3 ${
        type === 'error' 
          ? 'bg-rose-500/20 border-rose-500/50 text-rose-200' 
          : 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200'
      }`}>
        {type === 'error' ? <XCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
        <span className="font-medium">{message}</span>
      </div>
    </div>
  );
};

// --- ОСНОВНОЙ КОМПОНЕНТ ---
export default function SecretSantaApp() {
  const [user, setUser] = useState(null);
  // Инициализируем имя сразу из localStorage, чтобы оно не моргало
  const [name, setName] = useState(() => localStorage.getItem('santa_name') || '');
  const [roomId, setRoomId] = useState('');
  const [currentRoom, setCurrentRoom] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [view, setView] = useState('login'); 
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState('');
  const [notification, setNotification] = useState(null);

  const showNotification = (msg, type = 'success') => {
    setNotification({ message: msg, type });
  };

  // 1. Инициализация и Восстановление
  useEffect(() => {
    const initAuth = async () => {
      try {
        const currentUser = auth.currentUser;
        if (!currentUser) {
            await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Auth error:", err);
        showNotification("Ошибка подключения к серверу", 'error');
        setLoading(false);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      
      // Логика восстановления комнаты
      const savedRoomId = localStorage.getItem('santa_roomId');
      
      if (u && savedRoomId) {
        try {
          const roomRef = doc(db, 'rooms', savedRoomId);
          const roomSnap = await getDoc(roomRef);
          
          if (roomSnap.exists()) {
            setCurrentRoom({ id: roomSnap.id, ...roomSnap.data() });
            setView('lobby');
          } else {
            localStorage.removeItem('santa_roomId');
            setView('login');
          }
        } catch (err) {
          console.error("Error restoring room:", err);
          // Не показываем ошибку пользователю, просто кидаем на логин
          setView('login');
        }
      } else {
        setView('login');
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Слушаем изменения комнаты
  useEffect(() => {
    if (!user || !currentRoom) return;

    const roomRef = doc(db, 'rooms', currentRoom.id);
    
    const unsubRoom = onSnapshot(roomRef, (docSnap) => {
      if (docSnap.exists()) {
        setCurrentRoom({ id: docSnap.id, ...docSnap.data() });
      } else {
        showNotification("Комната была удалена", 'error');
        handleLogout();
      }
    }, (err) => {
      console.error("Room snapshot error:", err);
    });

    const participantsRef = collection(db, 'rooms', currentRoom.id, 'participants');
    const unsubParts = onSnapshot(participantsRef, (snapshot) => {
      const parts = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setParticipants(parts);
      
      const me = parts.find(p => p.id === user.uid);
      if (me && me.wishlist) {
        setWishlist(me.wishlist);
      }
    }, (err) => {
      console.error("Participants snapshot error:", err);
    });

    return () => {
      unsubRoom();
      unsubParts();
    };
  }, [user, currentRoom?.id]);

  // --- ЛОГИКА ---
  const handleLogout = () => {
    setView('login');
    setCurrentRoom(null);
    localStorage.removeItem('santa_roomId');
    // Имя не удаляем, чтобы пользователю не вводить его снова
  };

  const handleCreateRoom = async () => {
    if (!name.trim()) return showNotification("Пожалуйста, введите ваше имя", 'error');
    setLoading(true);
    
    try {
      localStorage.setItem('santa_name', name);
      
      const roomRef = await addDoc(collection(db, 'rooms'), {
        adminId: user.uid,
        createdAt: serverTimestamp(),
        status: 'waiting',
        name: `Тайная комната ${name}`
      });

      await setDoc(doc(db, 'rooms', roomRef.id, 'participants', user.uid), {
        name: name,
        wishlist: '',
        targetId: null
      });

      localStorage.setItem('santa_roomId', roomRef.id);

      setCurrentRoom({ id: roomRef.id, adminId: user.uid, name: `Тайная комната ${name}`, status: 'waiting' });
      setView('lobby');
      showNotification("Комната успешно создана!");
    } catch (err) {
      console.error(err);
      showNotification("Ошибка создания комнаты", 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!name.trim() || !roomId.trim()) return showNotification("Введите имя и ID комнаты", 'error');
    setLoading(true);
    
    try {
      localStorage.setItem('santa_name', name);
      const cleanRoomId = roomId.trim();
      const roomRef = doc(db, 'rooms', cleanRoomId);
      const roomSnap = await getDoc(roomRef);

      if (!roomSnap.exists()) {
        throw new Error("Комната с таким ID не найдена");
      }

      await setDoc(doc(db, 'rooms', cleanRoomId, 'participants', user.uid), {
        name: name,
        wishlist: '',
        targetId: null
      }, { merge: true });

      localStorage.setItem('santa_roomId', cleanRoomId);

      setCurrentRoom({ id: cleanRoomId, ...roomSnap.data() });
      setView('lobby');
      showNotification("Вы вошли в комнату!");
    } catch (err) {
      console.error(err);
      showNotification(err.message || "Ошибка при входе", 'error');
    } finally {
      setLoading(false);
    }
  };

  const updateMyWishlist = async () => {
    if (!currentRoom) return;
    try {
      await updateDoc(doc(db, 'rooms', currentRoom.id, 'participants', user.uid), {
        wishlist: wishlist
      });
      showNotification("Вишлист сохранен!");
    } catch (err) {
      console.error(err);
      showNotification("Не удалось сохранить", 'error');
    }
  };

  const startDraw = async () => {
    if (participants.length < 2) return showNotification("Нужно минимум 2 участника!", 'error');
    setLoading(true);
    
    try {
      let pool = [...participants];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }

      const updates = [];
      for (let i = 0; i < pool.length; i++) {
        const giver = pool[i];
        const receiver = pool[(i + 1) % pool.length];
        
        const ref = doc(db, 'rooms', currentRoom.id, 'participants', giver.id);
        updates.push(updateDoc(ref, {
          targetId: receiver.id,
          targetName: receiver.name
        }));
      }

      await Promise.all(updates);
      await updateDoc(doc(db, 'rooms', currentRoom.id), {
        status: 'drawn'
      });
      showNotification("Жребий брошен! Пары созданы.");
    } catch (err) {
      console.error(err);
      showNotification("Ошибка при распределении", 'error');
    } finally {
      setLoading(false);
    }
  };

  const myTarget = useMemo(() => {
    if (!participants || !user) return null;
    const me = participants.find(p => p.id === user.uid);
    if (!me || !me.targetId) return null;
    return participants.find(p => p.id === me.targetId);
  }, [participants, user]);

  const copyRoomId = () => {
    if (currentRoom?.id) {
      navigator.clipboard.writeText(currentRoom.id);
      showNotification("ID комнаты скопирован!");
    }
  };

  const Header = () => (
    <div className="w-full p-6 flex justify-between items-center z-20 relative">
      <div className="flex items-center gap-3">
        <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 p-2 rounded-xl shadow-lg shadow-purple-500/20">
          <Gift className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-xl text-white tracking-tight hidden sm:block">Secret Santa</span>
      </div>
      {user && view !== 'login' && (
        <div className="flex items-center gap-4 bg-slate-900/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/5">
          <div className="flex items-center gap-2">
             <div className="w-6 h-6 rounded-full bg-gradient-to-r from-indigo-400 to-cyan-400 flex items-center justify-center text-[10px] font-bold text-white">
                {name.charAt(0)}
             </div>
             <span className="text-sm text-slate-200 font-medium hidden sm:inline">{name}</span>
          </div>
          <button 
            onClick={handleLogout}
            className="text-slate-400 hover:text-white transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );

  // --- APP RENDER ---

  if (loading && !currentRoom && view === 'login') return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center text-white relative overflow-hidden">
      <BackgroundEffects />
      <Snowfall />
      <div className="z-10 animate-pulse font-light tracking-widest text-lg">ЗАГРУЗКА МАГИИ...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 font-sans selection:bg-indigo-500/30 overflow-x-hidden relative flex flex-col">
      <BackgroundEffects />
      <Snowfall />
      {notification && <Notification message={notification.message} type={notification.type} onClose={() => setNotification(null)} />}
      <Header />

      <main className="relative z-10 flex-grow container mx-auto px-4 py-8 max-w-4xl flex flex-col items-center justify-center min-h-[80vh]">
        
        {/* LOGIN SCREEN */}
        {view === 'login' && (
          <div className="w-full max-w-md animate-in fade-in zoom-in duration-700">
            <div className="text-center mb-10 space-y-4">
              <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60 drop-shadow-sm tracking-tight">
                Secret Santa
              </h1>
              <p className="text-slate-400 text-lg font-light">Магия обмена подарками начинается здесь</p>
            </div>

            <GlassCard className="p-8 space-y-8">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Ваше имя</label>
                <Input 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Как вас называть?"
                />
              </div>

              <div className="space-y-4 pt-2">
                <Button onClick={handleCreateRoom} className="w-full text-lg">
                  <Sparkles className="w-5 h-5" />
                  Создать новую комнату
                </Button>

                <div className="relative flex items-center gap-2 py-2">
                  <div className="h-px bg-white/10 flex-grow"></div>
                  <span className="text-slate-500 text-xs font-medium uppercase">ИЛИ</span>
                  <div className="h-px bg-white/10 flex-grow"></div>
                </div>

                <div className="flex gap-3">
                  <div className="flex-grow">
                    <Input 
                      value={roomId}
                      onChange={(e) => setRoomId(e.target.value)}
                      placeholder="ID Комнаты"
                      className="text-center font-mono"
                    />
                  </div>
                  <Button onClick={handleJoinRoom} variant="secondary">
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </GlassCard>
          </div>
        )}

        {/* LOBBY SCREEN */}
        {view === 'lobby' && currentRoom && (
          <div className="w-full animate-in slide-in-from-bottom-8 duration-700 space-y-6">
            
            {/* ROOM HEADER CARD */}
            <GlassCard className="p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none group-hover:bg-indigo-500/20 transition duration-1000"></div>
              
              <div className="z-10 text-center md:text-left">
                <h2 className="text-3xl font-bold text-white mb-2">{currentRoom.name}</h2>
                <div onClick={copyRoomId} className="inline-flex items-center gap-2 text-indigo-300 bg-indigo-500/10 px-4 py-1.5 rounded-full text-sm cursor-pointer hover:bg-indigo-500/20 hover:text-white transition border border-indigo-500/20">
                  <span className="font-mono">{currentRoom.id}</span>
                  <Copy className="w-3 h-3" />
                </div>
              </div>

              <div className="z-10 flex gap-3">
                 {currentRoom.status === 'waiting' && currentRoom.adminId === user.uid && (
                   <Button onClick={startDraw} disabled={loading || participants.length < 2} variant="accent">
                     {loading ? 'Магия...' : 'Разыграть'}
                     <Sparkles className="w-4 h-4" />
                   </Button>
                 )}
                 {currentRoom.status === 'drawn' && (
                   <div className="px-5 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl font-medium text-emerald-400 flex items-center gap-2 backdrop-blur-md">
                     <CalendarCheck className="w-5 h-5" />
                     Пары созданы
                   </div>
                 )}
              </div>
            </GlassCard>

            {/* MY TARGET CARD (REVEAL) */}
            {currentRoom.status === 'drawn' && myTarget && (
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-3xl blur opacity-30 animate-pulse"></div>
                <GlassCard className="p-8 md:p-12 text-center relative border-indigo-500/30">
                  <div className="mb-2 text-indigo-300 uppercase tracking-widest text-xs font-bold">Вы тайный санта для</div>
                  <h3 className="text-4xl md:text-6xl font-black text-white mb-8 drop-shadow-xl">{myTarget.name}</h3>
                  
                  <div className="bg-slate-950/40 rounded-2xl p-6 border border-white/5 max-w-xl mx-auto text-left">
                     <div className="flex items-center gap-2 mb-4 text-slate-400 text-sm uppercase tracking-wider font-semibold">
                       <Gift className="w-4 h-4" /> Пожелания
                     </div>
                     <p className="text-lg text-slate-200 leading-relaxed italic">
                       {myTarget.wishlist || "Этот пользователь доверился вашей интуиции..."}
                     </p>
                  </div>
                </GlassCard>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* WISHLIST */}
              <GlassCard className="p-6 flex flex-col h-full">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-200">
                  <Sparkles className="w-4 h-4 text-amber-400" /> Ваши пожелания
                </h3>
                <div className="flex-grow relative">
                   <textarea
                    value={wishlist}
                    onChange={(e) => setWishlist(e.target.value)}
                    placeholder="Напишите, о чем мечтаете..."
                    className="w-full h-40 bg-slate-950/30 border border-white/10 rounded-xl p-4 text-white placeholder-slate-600 focus:border-indigo-500/50 outline-none resize-none transition-all text-sm leading-relaxed"
                  />
                </div>
                <Button onClick={updateMyWishlist} variant="secondary" className="mt-4 w-full">
                  Сохранить
                </Button>
              </GlassCard>

              {/* PARTICIPANTS */}
              <GlassCard className="p-6 flex flex-col h-full">
                 <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-200">
                  <Users className="w-4 h-4 text-blue-400" /> Участники <span className="text-slate-500 text-sm font-normal">({participants.length})</span>
                </h3>
                <div className="space-y-3 max-h-[250px] overflow-y-auto custom-scrollbar pr-2">
                  {participants.map((p) => (
                    <div key={p.id} className="group flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition border border-transparent hover:border-white/5">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shadow-lg ${p.id === user.uid ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
                          {p.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex flex-col">
                          <span className={`${p.id === user.uid ? 'text-white font-medium' : 'text-slate-300'}`}>
                            {p.name}
                          </span>
                          {p.id === user.uid && <span className="text-[10px] text-indigo-400 font-medium">Это вы</span>}
                        </div>
                      </div>
                      {p.wishlist ? (
                        <div className="bg-emerald-500/20 p-1.5 rounded-lg">
                           <Gift className="w-3.5 h-3.5 text-emerald-400" />
                        </div>
                      ) : (
                        <div className="w-2 h-2 rounded-full bg-slate-700 mx-2" />
                      )}
                    </div>
                  ))}
                  {participants.length === 0 && (
                     <div className="text-center py-8 text-slate-500 text-sm">Пока никого нет...</div>
                  )}
                </div>
                <div className="mt-auto pt-4 text-center">
                   <p className="text-xs text-slate-500">Поделитесь ID комнаты с друзьями</p>
                </div>
              </GlassCard>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}