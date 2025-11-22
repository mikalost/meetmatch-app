import React, { useState, useEffect } from 'react';
import { Heart, X, MessageCircle, User, Settings, Home, Flame, Send, LogOut, Crown, Zap } from 'lucide-react';

// IMPORTANT: Storage API pour persister les données
const STORAGE_PREFIX = 'meetmatch_';

// Helper functions pour le storage
const storage = {
  get: async (key) => {
    try {
      const result = await window.storage.get(`${STORAGE_PREFIX}${key}`);
      return result ? JSON.parse(result.value) : null;
    } catch (error) {
      console.log('Key not found:', key);
      return null;
    }
  },
  set: async (key, value) => {
    try {
      await window.storage.set(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
    } catch (error) {
      console.error('Storage error:', error);
    }
  },
  list: async (prefix) => {
    try {
      const result = await window.storage.list(`${STORAGE_PREFIX}${prefix}`);
      return result?.keys || [];
    } catch (error) {
      return [];
    }
  }
};

// Données utilisateurs de démonstration
const demoUsers = [
  {
    id: 'user_1',
    name: "Sophie",
    age: 22,
    location: "Montréal",
    bio: "Amoureuse de café et de musique indie 🎵",
    interests: ["Musique", "Café", "Voyage"],
    photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400",
    distance: "2 km"
  },
  {
    id: 'user_2',
    name: "Emma",
    age: 24,
    location: "Laval",
    bio: "Artiste et aventurière. Toujours partante pour de nouvelles expériences ✨",
    interests: ["Art", "Randonnée", "Photographie"],
    photo: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400",
    distance: "5 km"
  },
  {
    id: 'user_3',
    name: "Amélie",
    age: 21,
    location: "Montréal",
    bio: "Étudiante en design. J'adore les animaux et le yoga 🧘‍♀️",
    interests: ["Design", "Yoga", "Animaux"],
    photo: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400",
    distance: "3 km"
  },
  {
    id: 'user_4',
    name: "Chloé",
    age: 23,
    location: "Longueuil",
    bio: "Passionnée de fitness et de cuisine healthy 💪🥗",
    interests: ["Fitness", "Cuisine", "Santé"],
    photo: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=400",
    distance: "7 km"
  },
  {
    id: 'user_5',
    name: "Léa",
    age: 25,
    location: "Brossard",
    bio: "Développeuse le jour, gameuse la nuit 🎮",
    interests: ["Tech", "Gaming", "Anime"],
    photo: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400",
    distance: "8 km"
  },
  {
    id: 'user_6',
    name: "Jade",
    age: 23,
    location: "Montréal",
    bio: "Photographe freelance. Toujours à la recherche de la lumière parfaite 📸",
    interests: ["Photographie", "Nature", "Café"],
    photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400",
    distance: "4 km"
  }
];

export default function DatingApp() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [currentView, setCurrentView] = useState('discover');
  const [availableUsers, setAvailableUsers] = useState([]);
  const [currentUserIndex, setCurrentUserIndex] = useState(0);
  const [matches, setMatches] = useState([]);
  const [likes, setLikes] = useState(0);
  const [showMatch, setShowMatch] = useState(false);
  const [matchedUser, setMatchedUser] = useState(null);
  const [swipeDirection, setSwipeDirection] = useState(null);
  const [isPremium, setIsPremium] = useState(false);
  const [dailyLikesRemaining, setDailyLikesRemaining] = useState(10);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  
  // Formulaire d'inscription/connexion
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({
    email: '',
    password: '',
    name: '',
    age: '',
    location: '',
    bio: ''
  });

  // Charger les données au démarrage
  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const userId = await storage.get('current_user_id');
    if (userId) {
      setCurrentUserId(userId);
      setIsLoggedIn(true);
      
      // Charger les stats de l'utilisateur
      const userStats = await storage.get(`user_stats_${userId}`);
      if (userStats) {
        setLikes(userStats.likes || 0);
        setDailyLikesRemaining(userStats.dailyLikes || 10);
        setIsPremium(userStats.isPremium || false);
      }
      
      // Charger les matchs
      const userMatches = await storage.get(`matches_${userId}`);
      if (userMatches) {
        setMatches(userMatches);
      }
      
      // Charger les utilisateurs disponibles
      loadAvailableUsers(userId);
    }
  };

  const loadAvailableUsers = async (userId) => {
    // Charger les utilisateurs déjà swipés
    const swipedUsers = await storage.get(`swiped_${userId}`) || [];
    
    // Filtrer les utilisateurs non swipés
    const available = demoUsers.filter(user => 
      user.id !== userId && !swipedUsers.includes(user.id)
    );
    
    setAvailableUsers(available);
    setCurrentUserIndex(0);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    
    if (authMode === 'signup') {
      // Créer un nouvel utilisateur
      const newUserId = `user_${Date.now()}`;
      const newUser = {
        id: newUserId,
        email: authForm.email,
        name: authForm.name,
        age: parseInt(authForm.age),
        location: authForm.location,
        bio: authForm.bio,
        interests: [],
        photo: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400",
        distance: "0 km"
      };
      
      await storage.set(`user_${newUserId}`, newUser);
      await storage.set('current_user_id', newUserId);
      await storage.set(`user_stats_${newUserId}`, {
        likes: 0,
        dailyLikes: 10,
        isPremium: false
      });
      
      setCurrentUserId(newUserId);
      setIsLoggedIn(true);
      loadAvailableUsers(newUserId);
    } else {
      // Connexion (démo - accepte n'importe quel email/mdp)
      const demoUserId = 'demo_user';
      await storage.set('current_user_id', demoUserId);
      setCurrentUserId(demoUserId);
      setIsLoggedIn(true);
      loadAvailableUsers(demoUserId);
    }
  };

  const handleLogout = async () => {
    await storage.set('current_user_id', null);
    setIsLoggedIn(false);
    setCurrentUserId(null);
    setMatches([]);
    setLikes(0);
    setDailyLikesRemaining(10);
  };

  const handleSwipe = async (direction) => {
    if (!isPremium && dailyLikesRemaining <= 0 && direction === 'right') {
      alert('Tu as atteint ta limite de likes quotidiens! Passe à Premium pour des likes illimités.');
      return;
    }

    setSwipeDirection(direction);
    const currentUser = availableUsers[currentUserIndex];
    
    setTimeout(async () => {
      // Sauvegarder le swipe
      const swipedUsers = await storage.get(`swiped_${currentUserId}`) || [];
      swipedUsers.push(currentUser.id);
      await storage.set(`swiped_${currentUserId}`, swipedUsers);
      
      if (direction === 'right') {
        const newLikes = likes + 1;
        setLikes(newLikes);
        
        if (!isPremium) {
          setDailyLikesRemaining(prev => prev - 1);
        }
        
        // Sauvegarder les stats
        await storage.set(`user_stats_${currentUserId}`, {
          likes: newLikes,
          dailyLikes: isPremium ? 999 : dailyLikesRemaining - 1,
          isPremium
        });
        
        // Simuler un match (40% de chance)
        if (Math.random() > 0.6) {
          const newMatches = [...matches, currentUser];
          setMatches(newMatches);
          await storage.set(`matches_${currentUserId}`, newMatches);
          
          setMatchedUser(currentUser);
          setShowMatch(true);
          setTimeout(() => setShowMatch(false), 2500);
        }
      }
      
      // Passer au prochain utilisateur
      if (currentUserIndex < availableUsers.length - 1) {
        setCurrentUserIndex(prev => prev + 1);
      } else {
        // Recharger les utilisateurs
        loadAvailableUsers(currentUserId);
      }
      setSwipeDirection(null);
    }, 300);
  };

  const handleUpgradeToPremium = () => {
    // Simuler l'upgrade à Premium
    setIsPremium(true);
    setDailyLikesRemaining(999);
    alert('🎉 Bienvenue à Premium! Tu as maintenant des likes illimités et toutes les fonctionnalités premium!');
    storage.set(`user_stats_${currentUserId}`, {
      likes,
      dailyLikes: 999,
      isPremium: true
    });
  };

  const openChat = async (match) => {
    setSelectedMatch(match);
    // Charger les messages
    const chatMessages = await storage.get(`chat_${currentUserId}_${match.id}`) || [];
    setMessages(chatMessages);
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    
    const message = {
      id: Date.now(),
      text: newMessage,
      sender: currentUserId,
      timestamp: new Date().toISOString()
    };
    
    const updatedMessages = [...messages, message];
    setMessages(updatedMessages);
    await storage.set(`chat_${currentUserId}_${selectedMatch.id}`, updatedMessages);
    setNewMessage('');
    
    // Simuler une réponse après 2 secondes
    setTimeout(async () => {
      const reply = {
        id: Date.now() + 1,
        text: getRandomReply(),
        sender: selectedMatch.id,
        timestamp: new Date().toISOString()
      };
      const withReply = [...updatedMessages, reply];
      setMessages(withReply);
      await storage.set(`chat_${currentUserId}_${selectedMatch.id}`, withReply);
    }, 2000);
  };

  const getRandomReply = () => {
    const replies = [
      "Salut! Comment ça va? 😊",
      "Super! Et toi?",
      "J'adore ton profil!",
      "On pourrait se rencontrer autour d'un café? ☕",
      "Haha c'est drôle! 😄",
      "Raconte-moi plus sur toi!"
    ];
    return replies[Math.floor(Math.random() * replies.length)];
  };

  const currentUser = availableUsers[currentUserIndex];

  // Auth Screen
  if (!isLoggedIn) {
    return (
      <div className="h-screen bg-gradient-to-br from-pink-500 via-purple-500 to-blue-500 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
              💜 MeetMatch
            </h1>
            <p className="text-gray-600 mt-2">Trouve ton match parfait</p>
          </div>

          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setAuthMode('login')}
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                authMode === 'login'
                  ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              Connexion
            </button>
            <button
              onClick={() => setAuthMode('signup')}
              className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                authMode === 'signup'
                  ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              Inscription
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            <input
              type="email"
              placeholder="Email"
              value={authForm.email}
              onChange={(e) => setAuthForm({...authForm, email: e.target.value})}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-pink-500"
              required
            />
            <input
              type="password"
              placeholder="Mot de passe"
              value={authForm.password}
              onChange={(e) => setAuthForm({...authForm, password: e.target.value})}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-pink-500"
              required
            />
            
            {authMode === 'signup' && (
              <>
                <input
                  type="text"
                  placeholder="Prénom"
                  value={authForm.name}
                  onChange={(e) => setAuthForm({...authForm, name: e.target.value})}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-pink-500"
                  required
                />
                <input
                  type="number"
                  placeholder="Âge"
                  value={authForm.age}
                  onChange={(e) => setAuthForm({...authForm, age: e.target.value})}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-pink-500"
                  required
                />
                <input
                  type="text"
                  placeholder="Ville"
                  value={authForm.location}
                  onChange={(e) => setAuthForm({...authForm, location: e.target.value})}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-pink-500"
                  required
                />
                <textarea
                  placeholder="Bio (décris-toi en quelques mots)"
                  value={authForm.bio}
                  onChange={(e) => setAuthForm({...authForm, bio: e.target.value})}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-pink-500 h-24 resize-none"
                  required
                />
              </>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-lg font-medium hover:shadow-lg transition-shadow"
            >
              {authMode === 'login' ? 'Se connecter' : "S'inscrire"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            Demo: Accepte n'importe quel email/mot de passe
          </p>
        </div>
      </div>
    );
  }

  // Chat View
  if (selectedMatch) {
    return (
      <div className="h-screen flex flex-col bg-white">
        <div className="bg-gradient-to-r from-pink-500 to-purple-500 text-white p-4 shadow-lg flex items-center gap-3">
          <button onClick={() => setSelectedMatch(null)} className="hover:bg-white/20 p-2 rounded-lg">
            ←
          </button>
          <img src={selectedMatch.photo} alt={selectedMatch.name} className="w-10 h-10 rounded-full" />
          <div>
            <h2 className="font-semibold">{selectedMatch.name}</h2>
            <p className="text-xs opacity-90">En ligne</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
          {messages.length === 0 ? (
            <div className="text-center py-20 text-gray-500">
              <MessageCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>Aucun message. Dis bonjour! 👋</p>
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === currentUserId ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs px-4 py-2 rounded-2xl ${
                      msg.sender === currentUserId
                        ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                        : 'bg-white text-gray-800 shadow'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border-t p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Écris un message..."
              className="flex-1 px-4 py-3 rounded-full border border-gray-300 focus:outline-none focus:border-pink-500"
            />
            <button
              onClick={sendMessage}
              className="bg-gradient-to-r from-pink-500 to-purple-500 text-white p-3 rounded-full hover:shadow-lg transition-shadow"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Discovery View
  const DiscoveryView = () => (
    <div className="flex-1 flex flex-col items-center justify-center p-4 bg-gradient-to-br from-pink-50 to-purple-50">
      {currentUser ? (
        <div className={`relative w-full max-w-md transition-all duration-300 ${
          swipeDirection === 'left' ? '-translate-x-full opacity-0' : 
          swipeDirection === 'right' ? 'translate-x-full opacity-0' : ''
        }`}>
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
            <div className="relative h-96">
              <img 
                src={currentUser.photo} 
                alt={currentUser.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6 text-white">
                <h2 className="text-3xl font-bold">{currentUser.name}, {currentUser.age}</h2>
                <p className="text-sm opacity-90 flex items-center gap-1 mt-1">
                  📍 {currentUser.location} • {currentUser.distance}
                </p>
                <p className="mt-2 text-sm">{currentUser.bio}</p>
                <div className="flex gap-2 mt-3 flex-wrap">
                  {currentUser.interests.map((interest, i) => (
                    <span key={i} className="px-3 py-1 bg-white/20 backdrop-blur rounded-full text-xs">
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-6 mt-8">
            <button
              onClick={() => handleSwipe('left')}
              className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform active:scale-95"
            >
              <X className="w-8 h-8 text-red-500" />
            </button>
            <button
              onClick={() => handleSwipe('right')}
              disabled={!isPremium && dailyLikesRemaining <= 0}
              className="w-20 h-20 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform active:scale-95 disabled:opacity-50"
            >
              <Heart className="w-10 h-10 text-white" fill="white" />
            </button>
          </div>

          <div className="text-center mt-4 text-gray-600 text-sm">
            {availableUsers.length - currentUserIndex - 1} profils restants
          </div>
        </div>
      ) : (
        <div className="text-center">
          <p className="text-xl text-gray-600">Plus de profils disponibles!</p>
          <button 
            onClick={() => loadAvailableUsers(currentUserId)}
            className="mt-4 px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-full"
          >
            Recharger
          </button>
        </div>
      )}
    </div>
  );

  // Matches View
  const MatchesView = () => (
    <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">Tes Matchs ({matches.length})</h2>
      {matches.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <Heart className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p>Aucun match pour le moment</p>
          <p className="text-sm mt-2">Continue de swiper pour trouver ton match!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {matches.map((match) => (
            <div 
              key={match.id} 
              onClick={() => openChat(match)}
              className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow cursor-pointer"
            >
              <img src={match.photo} alt={match.name} className="w-full h-48 object-cover" />
              <div className="p-3">
                <h3 className="font-semibold text-lg">{match.name}, {match.age}</h3>
                <p className="text-sm text-gray-600 flex items-center gap-1">
                  <MessageCircle className="w-3 h-3" />
                  Envoyer un message
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // Profile View
  const ProfileView = () => (
    <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
      <div className="max-w-md mx-auto">
        {!isPremium && (
          <div className="bg-gradient-to-r from-amber-400 to-orange-500 rounded-2xl p-6 mb-4 text-white shadow-lg">
            <div className="flex items-center gap-3 mb-3">
              <Crown className="w-8 h-8" />
              <h3 className="text-xl font-bold">Passe à Premium</h3>
            </div>
            <ul className="space-y-2 text-sm mb-4">
              <li>✓ Likes illimités</li>
              <li>✓ Voir qui t'a liké</li>
              <li>✓ 5 Super Likes par jour</li>
              <li>✓ Boost mensuel gratuit</li>
              <li>✓ Pas de publicités</li>
            </ul>
            <button
              onClick={handleUpgradeToPremium}
              className="w-full bg-white text-orange-500 font-bold py-3 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Essayer Premium - 14,99$/mois
            </button>
          </div>
        )}

        {isPremium && (
          <div className="bg-gradient-to-r from-amber-400 to-orange-500 rounded-2xl p-4 mb-4 text-white shadow-lg text-center">
            <Crown className="w-8 h-8 mx-auto mb-2" />
            <p className="font-bold">Tu es Premium! 🎉</p>
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-lg overflow-hidden mb-4">
          <div className="h-64 bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center">
            <User className="w-32 h-32 text-white" />
          </div>
          <div className="p-6">
            <h2 className="text-2xl font-bold">Mon Profil</h2>
            <p className="text-gray-600 mt-2">Complète ton profil pour augmenter tes chances!</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-6 mb-4">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-500" />
            Statistiques
          </h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-3xl font-bold text-pink-500">{likes}</div>
              <div className="text-sm text-gray-600">Likes donnés</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-500">{matches.length}</div>
              <div className="text-sm text-gray-600">Matchs</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-500">{isPremium ? '∞' : dailyLikesRemaining}</div>
              <div className="text-sm text-gray-600">Likes restants</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Paramètres
          </h3>
          <div className="space-y-3">
            <button className="w-full text-left py-3 px-4 hover:bg-gray-50 rounded-lg transition-colors">
              Modifier mon profil
            </button>
            <button className="w-full text-left py-3 px-4 hover:bg-gray-50 rounded-lg transition-colors">
              Préférences de match
            </button>
            <button className="w-full text-left py-3 px-4 hover:bg-gray-50 rounded-lg transition-colors">
              Confidentialité et sécurité
            </button>
            <button 
              onClick={handleLogout}
              className="w-full text-left py-3 px-4 hover:bg-gray-50 rounded-lg transition-colors text-red-500 flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Match Popup
  const MatchPopup = () => (
    <div className="fixed inset-0 bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center z-50 animate-fadeIn">
      <div className="text-center text-white p-8">
        <div className="text-6xl mb-4 animate-bounce">💜</div>
        <h2 className="text-4xl font-bold mb-2">C'est un Match!</h2>
        <p className="text-xl mb-6">Tu as matché avec {matchedUser?.name}!</p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => setShowMatch(false)}
            className="px-6 py-3 bg-white/20 backdrop-blur rounded-full hover:bg-white/30 transition-colors"
          >
            Continuer
          </button>
          <button
            onClick={() => {
              setShowMatch(false);
              openChat(matchedUser);
            }}
            className="px-6 py-3 bg-white text-purple-600 font-semibold rounded-full hover:bg-gray-100 transition-colors"
          >
            Envoyer un message
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-500 to-purple-500 text-white p-4 shadow-lg">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            💜 MeetMatch
          </h1>
          <div className="flex items-center gap-4">
            {isPremium ? (
              <span className="text-sm bg-amber-400 text-amber-900 px-3 py-1 rounded-full font-semibold flex items-center gap-1">
                <Crown className="w-4 h-4" />
                Premium
              </span>
            ) : (
              <span className="text-sm bg-white/20 px-3 py-1 rounded-full">
                {dailyLikesRemaining} likes restants
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      {currentView === 'discover' && <DiscoveryView />}
      {currentView === 'matches' && <MatchesView />}
      {currentView === 'profile' && <ProfileView />}

      {/* Bottom Navigation */}
      <div className="bg-white border-t border-gray-200 p-2 shadow-lg">
        <div className="max-w-md mx-auto flex justify-around">
          <button
            onClick={() => setCurrentView('discover')}
            className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-colors ${
              currentView === 'discover' 
                ? 'text-pink-500 bg-pink-50' 
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Flame className="w-6 h-6" />
            <span className="text-xs font-medium">Découvrir</span>
          </button>
          <button
            onClick={() => setCurrentView('matches')}
            className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-colors relative ${
              currentView === 'matches' 
                ? 'text-pink-500 bg-pink-50' 
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Heart className="w-6 h-6" />
            <span className="text-xs font-medium">Matchs</span>
            {matches.length > 0 && (
              <span className="absolute top-1 right-4 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {matches.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setCurrentView('profile')}
            className={`flex flex-col items-center gap-1 px-6 py-2 rounded-xl transition-colors ${
              currentView === 'profile' 
                ? 'text-pink-500 bg-pink-50' 
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <User className="w-6 h-6" />
            <span className="text-xs font-medium">Profil</span>
          </button>
        </div>
      </div>

      {/* Match Popup */}
      {showMatch && <MatchPopup />}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-in;
        }
      `}</style>
    </div>
  );
}