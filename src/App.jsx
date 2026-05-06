import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  User, 
  MessageCircle, 
  Plus, 
  Trash2, 
  Menu, 
  X, 
  Sparkles,
  Layout,
  ShieldCheck,
  Heart
} from 'lucide-react';

const ErshadApp = () => {
  const [chats, setChats] = useState(() => {
    const saved = localStorage.getItem('ershad_chats_v3');
    return saved ? JSON.parse(saved) : [{
      id: 'default',
      title: 'محادثة ترحيبية',
      messages: [{ id: 1, text: "مرحباً بك في منصة إرشاد. نحن هنا لنسمعك ونقدم لك الدعم التربوي والأسري الذي تحتاجه. كيف يمكننا مساعدتك اليوم؟", sender: 'bot' }]
    }];
  });
  
  const [activeChatId, setActiveChatId] = useState('default');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const chatEndRef = useRef(null);

  // مصفوفة البطاقات المقترحة
  const quickActions = [
    { text: "زوجي بارد عاطفياً، كيف أتعامل معه؟", icon: <Heart size={18} /> },
    { text: "كيف أشعر بالأمان والاستقرار في بيتي؟", icon: <ShieldCheck size={18} /> },
    { text: "كيف أعلم طفلي الاعتماد على نفسه؟", icon: <Sparkles size={18} /> },
  ];

  useEffect(() => {
    localStorage.setItem('ershad_chats_v3', JSON.stringify(chats));
  }, [chats]);

  const activeChat = chats.find(c => c.id === activeChatId) || chats[0];

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeChat.messages, loading]);

  const startNewChat = () => {
    const newId = Date.now().toString();
    const newChat = {
      id: newId,
      title: 'محادثة جديدة',
      messages: [{ id: 1, text: "جلسة جديدة بدأت. تفضل بطرح تساؤلك التربوي أو الأسري.", sender: 'bot' }]
    };
    setChats([newChat, ...chats]);
    setActiveChatId(newId);
    setSidebarOpen(false);
  };

  const deleteChat = (e, id) => {
    e.stopPropagation();
    const updatedChats = chats.filter(c => c.id !== id);
    if (updatedChats.length === 0) {
      const reset = [{
        id: 'default',
        title: 'محادثة جديدة',
        messages: [{ id: 1, text: "مرحباً بك مجدداً. كيف يمكنني مساعدتك؟", sender: 'bot' }]
      }];
      setChats(reset);
      setActiveChatId('default');
    } else {
      setChats(updatedChats);
      if (activeChatId === id) setActiveChatId(updatedChats[0].id);
    }
  };

  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { id: Date.now(), text: input, sender: 'user' };
    
    const updatedChats = chats.map(chat => {
      if (chat.id === activeChatId) {
        const newTitle = chat.messages.length <= 1 ? input.substring(0, 30).trim() + '...' : chat.title;
        return { ...chat, title: newTitle, messages: [...chat.messages, userMsg] };
      }
      return chat;
    });
    
    setChats(updatedChats);
    const currentInput = input;
    setInput('');
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          question: currentInput
        }),
      });

      const data = await response.json();
      
      let botText = data.output || data.text || "أعتذر، حدث خطأ في الحصول على الرد.";
      
      if (typeof botText === 'string' && botText.includes('"output"')) {
        try {
          const parsed = JSON.parse(botText);
          botText = parsed.output || botText;
        } catch(err) {}
      }
      
      setChats(prev => prev.map(chat => 
        chat.id === activeChatId 
        ? { ...chat, messages: [...chat.messages, { id: Date.now(), text: botText, sender: 'bot' }] }
        : chat
      ));
    } catch (error) {
      console.error("Error:", error);
      setChats(prev => prev.map(chat => 
        chat.id === activeChatId 
        ? { ...chat, messages: [...chat.messages, { id: Date.now(), text: "عذراً، واجهت مشكلة في الاتصال بالسيرفر.", sender: 'bot' }] }
        : chat
      ));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#E5E7EB] font-sans text-right text-slate-800" dir="rtl">
      
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 right-0 z-50 w-72 bg-[#1F2937] text-slate-100 transition-transform duration-300 lg:static lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          <div className="p-6 flex items-center justify-between border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white shadow-lg">
                <Layout size={22} />
              </div>
              <span className="font-bold text-xl tracking-wide">إرشاد</span>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 hover:bg-white/10 rounded-lg">
              <X size={24} />
            </button>
          </div>

          <div className="p-4">
            <button 
              onClick={startNewChat}
              className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg font-bold text-sm"
            >
              <Plus size={20} />
              <span>جلسة جديدة</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 space-y-1 custom-scrollbar mt-2">
            <div className="px-3 py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest opacity-80">سجل الاستشارات</div>
            {chats.map((chat) => (
              <div 
                key={chat.id}
                onClick={() => { setActiveChatId(chat.id); setSidebarOpen(false); }}
                className={`
                  group flex items-center justify-between p-3.5 rounded-2xl cursor-pointer transition-all mb-1
                  ${activeChatId === chat.id ? 'bg-indigo-500 text-white shadow-md' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}
                `}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <MessageCircle size={18} className={activeChatId === chat.id ? 'text-white' : 'text-slate-500'} />
                  <span className="truncate text-[13.5px] font-medium">{chat.title}</span>
                </div>
                <button 
                  onClick={(e) => deleteChat(e, chat.id)}
                  className={`p-1.5 rounded-lg transition-all ${activeChatId === chat.id ? 'hover:bg-indigo-600 text-white' : 'opacity-0 group-hover:opacity-100 hover:bg-red-500/20 hover:text-red-300'}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
          
          <div className="p-5 border-t border-white/5 text-[11px] text-slate-500 text-center font-medium bg-[#111827]">
            منصة إرشاد التربوية • 2026
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full relative overflow-hidden bg-[#F3F4F6]">
        
        {/* Header */}
        <header className="h-20 bg-[#1F2937] border-b border-indigo-500/20 flex items-center justify-between px-6 lg:px-16 shrink-0 z-20 shadow-md">
          <div className="flex items-center gap-6">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-white hover:bg-white/10 rounded-xl transition-colors">
              <Menu size={28} />
            </button>
            <div className="flex flex-col">
              <h1 className="text-lg md:text-2xl font-black text-white tracking-tight">المستشار التربوي الذكي</h1>
              <div className="flex items-center gap-2">
                 <ShieldCheck size={12} className="text-emerald-400" />
                 <span className="text-[11px] text-emerald-400 font-bold tracking-widest uppercase">بيئة استشارية آمنة</span>
              </div>
            </div>
          </div>
          <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/40 shadow-inner">
            <User size={24} />
          </div>
        </header>

        {/* Conversation Area */}
        <div className="flex-1 overflow-y-auto p-4 lg:px-20 lg:py-10 space-y-8 scroll-smooth bg-[#E5E7EB]">
          <div className="max-w-full mx-auto">
            {activeChat.messages.map((m) => (
              <div 
                key={m.id} 
                className={`flex mb-8 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex gap-4 max-w-[95%] md:max-w-[75%] ${m.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg border ${
                    m.sender === 'user' ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-white text-indigo-600 border-slate-200'
                  }`}>
                    {m.sender === 'user' ? <User size={22} /> : <Sparkles size={22} />}
                  </div>
                  
                  <div className={`p-5 rounded-[1.75rem] text-[16px] leading-relaxed shadow-md transition-all ${
                    m.sender === 'user' 
                    ? 'bg-indigo-600 text-white rounded-tr-none' 
                    : 'bg-white text-slate-800 border border-slate-300 rounded-tl-none'
                  }`}>
                    {m.text}
                    <div className={`text-[10px] mt-3 font-medium opacity-50 ${m.sender === 'user' ? 'text-left' : 'text-right'}`}>
                      {m.sender === 'user' ? 'تم الإرسال' : 'إرشاد'}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* البطاقات المقترحة - تظهر فقط في بداية المحادثة */}
            {activeChat.messages.length <= 1 && !loading && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 animate-pulse-once">
                {quickActions.map((action, index) => (
                  <button
                    key={index}
                    onClick={() => setInput(action.text)}
                    className="flex flex-col items-center gap-3 p-6 bg-white border border-slate-200 rounded-[2rem] text-center transition-all hover:shadow-xl hover:border-indigo-400 group active:scale-95"
                  >
                    <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                      {action.icon}
                    </div>
                    <span className="text-[14px] font-bold text-slate-700 leading-relaxed">
                      {action.text}
                    </span>
                  </button>
                ))}
              </div>
            )}
            
            {loading && (
              <div className="flex justify-start items-start gap-4">
                <div className="shrink-0 w-11 h-11 rounded-2xl bg-white text-indigo-500 border border-slate-200 flex items-center justify-center shadow-md">
                  <Sparkles size={22} className="animate-spin text-indigo-400" style={{ animationDuration: '3s' }} />
                </div>
                <div className="bg-white border border-slate-300 p-5 rounded-3xl rounded-tl-none flex gap-2 items-center shadow-md">
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-.3s]"></div>
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-.5s]"></div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-white border-t border-slate-300 lg:pb-10 shadow-2xl z-10">
          <div className="max-w-6xl mx-auto relative">
            <form onSubmit={handleSendMessage} className="relative flex items-center gap-3">
              <div className="relative flex-1">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="كيف يمكننا مساعدتك اليوم؟"
                  className="w-full pr-6 pl-16 py-5 bg-slate-50 border-2 border-slate-200 rounded-[2rem] focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none text-[17px] shadow-inner placeholder:text-slate-400"
                />
                <button 
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-14 h-14 bg-indigo-600 text-white rounded-full flex items-center justify-center hover:bg-indigo-700 disabled:opacity-30 transition-all shadow-lg active:scale-95"
                >
                  <Send size={24} className="rotate-180" />
                </button>
              </div>
            </form>
            <div className="flex justify-center gap-12 mt-5">
               <span className="text-[12px] text-slate-400 font-bold flex items-center gap-2 uppercase tracking-wide">
                 <Heart size={14} className="text-indigo-400" />
                 دعم تربوي متخصص
               </span>
               <span className="text-[12px] text-slate-400 font-bold flex items-center gap-2 uppercase tracking-wide">
                 <ShieldCheck size={14} className="text-indigo-400" />
                 خصوصية وأمان
               </span>
            </div>
          </div>
        </div>

        {/* Mobile Backdrop */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </main>
      
      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #4B5563; border-radius: 20px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #6B7280; }
        input::placeholder { font-weight: 500; }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-pulse-once { animation: fadeIn 0.5s ease-out forwards; }
      `}} />
    </div>
  );
};

export default ErshadApp;