import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Sprout, Mic, MicOff, Send, ImagePlus, CloudSun, TrendingUp, Landmark,
  Leaf, Menu, X, Volume2, Languages, MessageCircle, ArrowUpRight, ShieldCheck,
  MapPin, Search, Sun, CloudRain, ThermometerSun, ChevronRight, CircleHelp,
  Camera, CheckCircle2, AlertTriangle, ExternalLink, PanelLeftClose
} from "lucide-react";

const LANGUAGES = [
  { code: "en-IN", name: "English", label: "English" },
  { code: "te-IN", name: "Telugu", label: "తెలుగు" },
  { code: "mr-IN", name: "Marathi", label: "मराठी" },
  { code: "hi-IN", name: "Hindi", label: "हिन्दी" },
  { code: "kn-IN", name: "Kannada", label: "ಕನ್ನಡ" },
  { code: "ta-IN", name: "Tamil", label: "தமிழ்" },
];

const starterQuestions = [
  "My tomato leaves are turning yellow. What should I check?",
  "How can I prepare my field before planting onions?",
  "What should I ask before choosing a nearby mandi?",
];

function App() {
  const [active, setActive] = useState("assistant");
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Namaste! I’m KisanMitra, your farming companion. Ask me about crops, irrigation, pests, weather or market information. You can type or use the microphone.", time: "Now" }
  ]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [location, setLocation] = useState("Nashik, Maharashtra");
  const [crop, setCrop] = useState("Tomato");
  const [photo, setPhoto] = useState(null);
  const [photoName, setPhotoName] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [analysis, setAnalysis] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState("");
  const bottomRef = useRef(null);
  const fileRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const uiText = {
    "en-IN": { assistant: "AI Assistant", crop: "Crop health", weather: "Weather", mandi: "Mandi prices", schemes: "Govt. schemes", workspace: "Workspace", greeting: "Let's grow something", ending: "great.", subtitle: "Practical farming guidance, one conversation at a time.", ask: "Ask about your crops, soil, pests or farming..." },
    "te-IN": { assistant: "AI సహాయకుడు", crop: "పంట ఆరోగ్యం", weather: "వాతావరణం", mandi: "మార్కెట్ ధరలు", schemes: "ప్రభుత్వ పథకాలు", workspace: "వర్క్‌స్పేస్", greeting: "మంచి పంట", ending: "పండిద్దాం.", subtitle: "ప్రతి సంభాషణలో ఉపయోగకరమైన వ్యవసాయ సలహాలు.", ask: "మీ పంటలు, నేల లేదా వ్యవసాయం గురించి అడగండి..." },
    "mr-IN": { assistant: "AI सहाय्यक", crop: "पीक आरोग्य", weather: "हवामान", mandi: "बाजारभाव", schemes: "सरकारी योजना", workspace: "कार्यस्थळ", greeting: "चला काहीतरी", ending: "छान पिकवूया.", subtitle: "प्रत्येक संवादातून उपयुक्त शेती मार्गदर्शन.", ask: "पिके, माती किंवा शेतीबद्दल विचारा..." },
    "hi-IN": { assistant: "AI सहायक", crop: "फसल स्वास्थ्य", weather: "मौसम", mandi: "मंडी भाव", schemes: "सरकारी योजनाएँ", workspace: "कार्यस्थल", greeting: "आइए कुछ", ending: "बेहतरीन उगाएँ।", subtitle: "हर बातचीत में उपयोगी खेती की जानकारी।", ask: "अपनी फसल, मिट्टी या खेती के बारे में पूछें..." },
    "kn-IN": { assistant: "AI ಸಹಾಯಕ", crop: "ಬೆಳೆ ಆರೋಗ್ಯ", weather: "ಹವಾಮಾನ", mandi: "ಮಾರುಕಟ್ಟೆ ಬೆಲೆ", schemes: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು", workspace: "ಕಾರ್ಯಕ್ಷೇತ್ರ", greeting: "ಉತ್ತಮ ಬೆಳೆ", ending: "ಬೆಳೆಯೋಣ.", subtitle: "ಪ್ರತಿ ಸಂಭಾಷಣೆಯಲ್ಲೂ ಉಪಯುಕ್ತ ಕೃಷಿ ಮಾರ್ಗದರ್ಶನ.", ask: "ಬೆಳೆ, ಮಣ್ಣು ಅಥವಾ ಕೃಷಿ ಕುರಿತು ಕೇಳಿ..." },
    "ta-IN": { assistant: "AI உதவியாளர்", crop: "பயிர் ஆரோக்கியம்", weather: "வானிலை", mandi: "சந்தை விலை", schemes: "அரசுத் திட்டங்கள்", workspace: "பணியிடம்", greeting: "சிறந்த பயிரை", ending: "வளர்ப்போம்.", subtitle: "ஒவ்வொரு உரையாடலிலும் பயனுள்ள விவசாய வழிகாட்டுதல்.", ask: "பயிர், மண் அல்லது விவசாயம் பற்றி கேளுங்கள்..." }
  };
  const t = uiText[language.code] || uiText["en-IN"];
  const navItems = [
    { id: "assistant", label: t.assistant, icon: MessageCircle },
    { id: "crop", label: t.crop, icon: Sprout },
    { id: "weather", label: t.weather, icon: CloudSun },
    { id: "mandi", label: t.mandi, icon: TrendingUp },
    { id: "schemes", label: t.schemes, icon: Landmark },
  ];

  async function sendMessage(text = input) {
    const question = text.trim();
    if (!question || busy) return;
    setMessages(prev => [...prev, { role: "user", text: question, time: "Just now" }]);
    setInput("");
    setBusy(true);
    try {
      const history = messages.slice(-8).map(m => ({ role: m.role, content: m.text }));
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question, language: language.name, location, crop, history }),
      });
      const data = await response.json();
      setMessages(prev => [...prev, { role: "assistant", text: data.reply || "I could not prepare an answer. Please try again.", time: "Just now" }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", text: "I’m having trouble reaching the local demo server. Please check that the app is running and try again.", time: "Just now" }]);
    } finally { setBusy(false); }
  }

  function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setToast("Voice input is not supported in this browser. Please type your question.");
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = language.code;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = event => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setListening(false);
      setToast("Speech captured. Tap Send to ask KisanMitra.");
    };
    recognition.onerror = () => { setListening(false); setToast("Microphone could not hear you. Check browser permission or type instead."); };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) {
      setToast("Spoken playback is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language.code;
    window.speechSynthesis.speak(utterance);
  }

  function handlePhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { setToast("Please choose an image file."); return; }
    if (file.size > 5 * 1024 * 1024) { setToast("Please choose an image smaller than 5 MB."); return; }
    setPhoto(URL.createObjectURL(file));
    setPhotoName(file.name);
    setSelectedFile(file);
    setAnalysis("");
  }

  async function analyzePhoto() {
    if (!photoName) return;
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("crop", crop);
      formData.append("image", selectedFile);
      const response = await fetch("/api/crop-advice", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      setAnalysis(data.advice);
    } catch { setAnalysis("The demo service is unavailable. Please try again."); }
    finally { setBusy(false); }
  }

  const greeting = useMemo(() => new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 17 ? "Good afternoon" : "Good evening", []);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Sprout size={23} /></div>
          <div><strong>KisanMitra<span>AI</span></strong><small>FARMING, MADE SIMPLE</small></div>
          <button className="icon-btn mobile-close" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X /></button>
        </div>
        <div className="farm-profile">
          <div className="avatar">🌾</div>
          <div><strong>Farmer workspace</strong><small><MapPin size={12}/> {location}</small></div>
        </div>
        <p className="nav-caption">WORKSPACE</p>
        <nav>
          {navItems.map(item => {
            const Icon = item.icon;
            return <button key={item.id} className={`nav-item ${active === item.id ? "active" : ""}`} onClick={() => { setActive(item.id); setMobileMenu(false); }}>
              <Icon size={18}/><span>{item.label}</span>{active === item.id && <ChevronRight size={16} className="nav-arrow"/>}
            </button>;
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><CircleHelp size={19}/><strong>Need help?</strong><p>Ask KisanMitra in your language, anytime.</p></div>
          <div className="sidebar-foot"><ShieldCheck size={15}/> Built for Indian farming communities</div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-btn menu-toggle" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu/></button>
          <div className="breadcrumb">{t.workspace} <ChevronRight size={14}/> <strong>{navItems.find(n => n.id === active)?.label}</strong></div>
          <div className="top-actions">
            <label className="language-select"><Languages size={16}/><select value={language.code} onChange={e => setLanguage(LANGUAGES.find(l => l.code === e.target.value))}>{LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}</select></label>
            <div className="profile-chip">F</div>
          </div>
        </header>

        <div className="content">
          <section className="welcome-row">
            <div><p className="eyebrow">{greeting.toUpperCase()} · YOUR FARMING COMPANION</p><h1>{t.greeting} <em>{t.ending}</em></h1><p className="subheading">{t.subtitle}</p></div>
            <div className="today-pill"><Sun size={17}/> Your farm, your language</div>
          </section>

          {active === "assistant" && <AssistantView messages={messages} input={input} setInput={setInput} sendMessage={sendMessage} startVoice={startVoice} listening={listening} busy={busy} speak={speak} bottomRef={bottomRef} setActive={setActive} starterQuestions={starterQuestions} t={t}/>}
          {active === "crop" && <CropView crop={crop} setCrop={setCrop} photo={photo} photoName={photoName} fileRef={fileRef} handlePhoto={handlePhoto} analyzePhoto={analyzePhoto} analysis={analysis} busy={busy}/>}
          {active === "weather" && <WeatherView location={location} setLocation={setLocation}/>}
          {active === "mandi" && <MandiView/>}
          {active === "schemes" && <SchemesView/>}

          <footer className="footer"><span>© 2026 KisanMitra AI</span><span>Prototype · Verify important decisions with local experts</span></footer>
        </div>
      </main>
      {mobileMenu && <button className="scrim" onClick={() => setMobileMenu(false)} aria-label="Close navigation"/>}
      {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
    </div>
  );
}

function AssistantView({ messages, input, setInput, sendMessage, startVoice, listening, busy, speak, bottomRef, setActive, starterQuestions,t}) {
  return <div className="assistant-layout">
    <section className="chat-panel">
      <div className="panel-heading"><div><span className="live-dot"/> KISANMITRA ASSISTANT <small>Voice-first support</small></div><span className="secure-label"><ShieldCheck size={14}/> Private session</span></div>
      <div className="chat-messages">
        {messages.map((message, index) => <div key={index} className={`message-row ${message.role}`}>
          {message.role === "assistant" && <div className="bot-avatar"><Sprout size={17}/></div>}
          <div className="message-content"><div className="bubble">{message.text}</div><div className="message-meta">{message.time}{message.role === "assistant" && <button onClick={() => speak(message.text)} title="Read aloud"><Volume2 size={14}/> Listen</button>}</div></div>
          {message.role === "user" && <div className="user-avatar">F</div>}
        </div>)}
        {busy && <div className="message-row assistant"><div className="bot-avatar"><Sprout size={17}/></div><div className="bubble typing">KisanMitra is thinking<span> •••</span></div></div>}
        <div ref={bottomRef}/>
      </div>
      {messages.length === 1 && <div className="suggestions"><p>TRY ASKING</p>{starterQuestions.map(q => <button key={q} onClick={() => sendMessage(q)}>{q}<ArrowUpRight size={14}/></button>)}</div>}
      <div className="composer">
        <button className={`mic-button ${listening ? "recording" : ""}`} onClick={startVoice} title="Speak your question">{listening ? <MicOff size={20}/> : <Mic size={20}/>}</button>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendMessage()} placeholder={t.ask} aria-label="Ask a farming question"/>
        <button className="send-button" onClick={() => sendMessage()} disabled={!input.trim() || busy}><Send size={18}/></button>
      </div>
      <p className="composer-note">Microphone access may be required. Voice input depends on browser support.</p>
    </section>
    <aside className="right-rail">
      <div className="rail-card green-card"><div className="rail-icon"><Sprout size={20}/></div><span className="eyebrow">YOUR FARMING HELPER</span><h3>Good decisions start with good information.</h3><p>Ask in your own words. Get simple guidance you can understand.</p></div>
      <div className="rail-card"><h3>Explore tools</h3><button className="tool-link" onClick={() => setActive("crop")}><Camera size={17}/> Check crop health <ChevronRight size={16}/></button><button className="tool-link" onClick={() => setActive("weather")}><CloudSun size={17}/> Local weather <ChevronRight size={16}/></button><button className="tool-link" onClick={() => setActive("mandi")}><TrendingUp size={17}/> Market prices <ChevronRight size={16}/></button></div>
      <div className="data-note"><AlertTriangle size={16}/><p><strong>Helpful reminder</strong><br/>AI suggestions are informational. Confirm pesticide, fertilizer and disease decisions with a qualified local agriculture expert.</p></div>
    </aside>
  </div>;
}

function CropView({ crop, setCrop, photo, photoName, fileRef, handlePhoto, analyzePhoto, analysis, busy }) {
  return <section className="feature-grid">
    <div className="feature-main">
      <div className="section-title"><div><span className="eyebrow">CROP HEALTH</span><h2>Take a closer look at your crop.</h2><p>Upload a clear photo to receive general observation guidance.</p></div><div className="feature-icon"><Leaf/></div></div>
      <label className="field-label">Select your crop<select value={crop} onChange={e => setCrop(e.target.value)}><option>Tomato</option><option>Onion</option><option>Cotton</option><option>Soybean</option><option>Wheat</option><option>Rice</option><option>Grapes</option></select></label>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={handlePhoto}/>
      <div className="upload-zone" onClick={() => fileRef.current?.click()} role="button" tabIndex="0" onKeyDown={e => e.key === "Enter" && fileRef.current?.click()}>
        {photo ? <img src={photo} alt="Selected crop"/> : <><div className="upload-icon"><ImagePlus size={26}/></div><strong>Upload a crop photograph</strong><span>Tap to choose an image · JPG, PNG up to 5 MB</span></>}
      </div>
      {photoName && <div className="file-row"><CheckCircle2 size={16}/>{photoName}<button onClick={() => { URL.revokeObjectURL(photo); }}>Selected</button></div>}
      <button className="primary-button" disabled={!photoName || busy} onClick={analyzePhoto}>{busy ? "Reviewing..." : "Get crop guidance"} <ArrowUpRight size={17}/></button>
      {analysis && <div className="analysis-result"><div className="result-title"><Leaf size={18}/> General crop guidance</div><p>{analysis}</p></div>}
      <p className="small-disclaimer"><AlertTriangle size={14}/> Demo guidance only. This prototype does not diagnose plant disease from image pixels.</p>
    </div>
    <div className="feature-side"><div className="side-tip"><div className="tip-icon"><Camera/></div><h3>How to take a useful photo</h3><ul><li>Photograph the affected leaf in natural light.</li><li>Keep the plant part in focus.</li><li>Include both healthy and affected areas if possible.</li><li>Avoid filters and heavy shadows.</li></ul></div><div className="side-tip soft"><ShieldCheck size={21}/><h3>Use trusted advice</h3><p>For treatment decisions, consult your local Krishi Vigyan Kendra or agriculture officer.</p></div></div>
  </section>;
}

function WeatherView({ location, setLocation }) {
  const [query, setQuery] = useState(location);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function loadWeather(place = query) {
    setLoading(true); setError("");
    try {
      const response = await fetch(`/api/weather?location=${encodeURIComponent(place)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Weather is unavailable.");
      setWeather(data); setLocation(data.location); setQuery(data.location);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadWeather(location); }, []);
  const current = weather?.current;
  const daily = weather?.daily;
  return <section className="feature-grid weather-grid">
    <div className="feature-main">
      <div className="section-title"><div><span className="eyebrow">LIVE WEATHER · OPEN-METEO</span><h2>Plan around the weather.</h2><p>Current conditions and a five-day forecast for your selected location.</p></div><div className="feature-icon"><CloudSun/></div></div>
      <div className="location-search"><MapPin size={17}/><input value={query} onChange={e => setQuery(e.target.value)} aria-label="Location" placeholder="Enter village, city or district"/><button onClick={() => loadWeather()} disabled={loading}>{loading ? "Loading..." : "Search"}</button></div>
      {error && <div className="data-note" style={{marginTop:12}}><AlertTriangle size={16}/><p>{error}</p></div>}
      {current && <><div className="weather-hero"><div><span>CURRENT CONDITIONS</span><h2>{Math.round(current.temperature_2m)}°<small>C</small></h2><p>Feels like {Math.round(current.apparent_temperature)}°C · {current.relative_humidity_2m}% humidity</p><strong><MapPin size={14}/> {weather.location}</strong></div><Sun size={74}/></div>
      <div className="weather-stats"><div><ThermometerSun/><span>Wind speed</span><strong>{current.wind_speed_10m} km/h</strong></div><div><CloudRain/><span>Precipitation</span><strong>{current.precipitation} mm</strong></div><div><Sun/><span>Rain probability</span><strong>{daily?.precipitation_probability_max?.[0] ?? "—"}%</strong></div></div>
      <h3 style={{marginTop:20,fontSize:13}}>Five-day forecast</h3>
      <div className="forecast-list">{daily?.time?.map((day,i)=><div className="forecast-row" key={day}><span>{new Date(day+"T00:00:00").toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"})}</span><span>{daily.weather_code?.[i] >= 51 ? "🌧️" : "🌤️"}</span><span>{Math.round(daily.temperature_2m_min[i])}° / {Math.round(daily.temperature_2m_max[i])}°C</span><strong>{daily.precipitation_probability_max?.[i] ?? 0}% rain</strong></div>)}</div>
      <p className="small-disclaimer">Weather source: Open-Meteo. Forecasts are estimates; check local advisories before field operations.</p></>}
    </div>
    <div className="feature-side"><div className="side-tip"><h3>Farm planning note</h3><p>Use rainfall forecasts to plan irrigation and harvesting. Avoid spraying during strong winds or expected rain, and follow local crop advisories.</p></div><div className="side-tip soft"><h3>Weather checklist</h3><ul><li>Check rainfall before irrigation.</li><li>Avoid spraying in strong wind.</li><li>Protect harvested produce from rain.</li></ul></div></div>
  </section>;
}

function MandiView() {
  const [selected, setSelected] = useState("Onion");
  const [state, setState] = useState("Maharashtra");
  const [district, setDistrict] = useState("");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("");
  async function loadPrices() {
    setLoading(true); setError("");
    try {
      const params = new URLSearchParams({ state, commodity: selected });
      if (district.trim()) params.set("district", district.trim());
      const response = await fetch(`/api/mandi?${params}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Market prices unavailable.");
      setRows(data.records || []); setMode(data.mode);
    } catch (err) { setRows([]); setError(err.message); setMode(""); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadPrices(); }, []);
  return <section className="feature-main standalone">
    <div className="section-title"><div><span className="eyebrow">AGMARKNET · GOVERNMENT MARKET DATA</span><h2>Know your market options.</h2><p>Search reported wholesale prices by state, crop and district.</p></div><div className="feature-icon"><TrendingUp/></div></div>
    <div className="market-toolbar">
      <label className="field-label">Crop<select value={selected} onChange={e => setSelected(e.target.value)}><option>Onion</option><option>Tomato</option><option>Wheat</option><option>Soybean</option><option>Rice</option><option>Cotton</option><option>Grapes</option></select></label>
      <label className="field-label">State<input value={state} onChange={e => setState(e.target.value)} placeholder="Maharashtra"/></label>
      <label className="field-label">District (optional)<input value={district} onChange={e => setDistrict(e.target.value)} placeholder="Nashik"/></label>
      <button className="primary-button" style={{width:"auto",padding:"0 14px"}} onClick={loadPrices} disabled={loading}>{loading ? "Fetching..." : "Search prices"} <ArrowUpRight size={17}/></button>
    </div>
    {error && <div className="data-note" style={{marginBottom:14}}><AlertTriangle size={16}/><p>{error}</p></div>}
    {mode === "live" && <p className="small-disclaimer"><CheckCircle2 size={14}/> Live response from data.gov.in / AGMARKNET. Check the arrival date and variety before comparing.</p>}
    <div className="market-table"><div className="table-head"><span>Crop / variety</span><span>Market</span><span>Min / max</span><span>Modal price</span></div>
      {rows.length ? rows.map((r,i)=><div className="table-row" key={`${r.market}-${r.date}-${i}`}><strong>{r.commodity}{r.variety ? ` · ${r.variety}` : ""}</strong><span>{r.market}<small style={{display:"block",color:"#8b968e"}}>{r.district} · {r.date}</small></span><span>₹{r.minPrice} / ₹{r.maxPrice}</span><strong>₹{r.modalPrice}</strong></div>) : !error && <div className="table-row"><span style={{gridColumn:"1/-1"}}>{loading ? "Fetching current records..." : "No records found. Try another crop or district."}</span></div>}
    </div>
    <p className="small-disclaimer"><AlertTriangle size={14}/> Market data availability and update times vary. Prices are reported wholesale values, not guaranteed farm-gate offers. Confirm locally before selling.</p>
  </section>;
}

function SchemesView() {
  const schemes = [
    { name: "PM-KISAN", desc: "Income support scheme for eligible landholding farmer families. Check current eligibility and official registration requirements.", link: "https://pmkisan.gov.in/" },
    { name: "Soil Health Card", desc: "Supports farmers with soil nutrient information and fertilizer recommendations based on soil testing.", link: "https://soilhealth.dac.gov.in/" },
    { name: "Pradhan Mantri Fasal Bima Yojana", desc: "Crop insurance programme. Farmers should check notified crops, locations, deadlines and current terms.", link: "https://pmfby.gov.in/" },
  ];
  return <section className="feature-main standalone">
    <div className="section-title"><div><span className="eyebrow">FARMER SUPPORT</span><h2>Explore helpful schemes.</h2><p>Quick introductions with links to official government portals.</p></div><div className="feature-icon"><Landmark/></div></div>
    <div className="scheme-list">{schemes.map(s => <article className="scheme-card" key={s.name}><div className="scheme-icon"><Landmark/></div><div><h3>{s.name}</h3><p>{s.desc}</p><a href={s.link} target="_blank" rel="noreferrer">Visit official portal <ExternalLink size={14}/></a></div></article>)}</div>
    <p className="small-disclaimer"><ShieldCheck size={14}/> Always verify current eligibility, deadlines and documents on the official portal.</p>
  </section>;
}

export default App;
