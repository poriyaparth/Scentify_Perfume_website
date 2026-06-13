import { useState, useRef, useEffect } from 'react';
import { FiMessageSquare, FiX, FiSend, FiCpu } from 'react-icons/fi';
import { chatWithAi } from '../api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import './Chatbot.css';

export default function Chatbot() {
    const { user, isAdmin, loading: authLoading } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'model', text: 'Hi! I am Kira AI, your luxury fragrance advisor. How can I help you today?' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    // Auto-scroll to bottom of chat
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isOpen]);

    // Only render for signed-in non-admin users
    if (authLoading || isAdmin || !user) return null;

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const userMsg = input.trim();
        setInput('');
        
        // Add user message to UI immediately
        const newMessages = [...messages, { role: 'user', text: userMsg }];
        setMessages(newMessages);
        setLoading(true);

        try {
            // Format history for backend (excluding the very first welcome message because Gemini requires user role first)
            const history = newMessages.slice(1, -1).map(msg => ({
                role: msg.role === 'model' ? 'model' : 'user',
                parts: [{ text: msg.text }]
            }));

            const res = await chatWithAi({ message: userMsg, history });
            
            if (res.data.success) {
                setMessages(prev => [...prev, { role: 'model', text: res.data.reply }]);
            } else {
                setMessages(prev => [...prev, { role: 'model', text: 'I encountered an error. Please try again.' }]);
            }
        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'model', text: 'Our servers are a bit busy right now. Could you type that again?' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="kira-chatbot-wrapper">
            {!isOpen ? (
                <button 
                    className="kira-fab" 
                    onClick={() => setIsOpen(true)}
                    title="Chat with Kira AI"
                    id="kira-open-btn"
                >
                    <FiMessageSquare />
                </button>
            ) : (
                <div className="kira-chat-window">
                    <div className="kira-header">
                        <div className="kira-header-info">
                            <div className="kira-avatar"><FiCpu /></div>
                            <div>
                                <h3>Kira AI</h3>
                                <span>Support & Scent Expert</span>
                            </div>
                        </div>
                        <button className="kira-close-btn" onClick={() => setIsOpen(false)} id="kira-close-btn">
                            <FiX />
                        </button>
                    </div>

                    <div className="kira-messages">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`kira-message ${msg.role}`}>
                                {msg.text}
                            </div>
                        ))}
                        
                        {loading && (
                            <div className="kira-typing">
                                <span className="kira-dot"></span>
                                <span className="kira-dot"></span>
                                <span className="kira-dot"></span>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form className="kira-input-area" onSubmit={handleSend}>
                        <div className="kira-input-wrapper">
                            <input 
                                type="text"
                                placeholder="Ask Kira anything..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                disabled={loading}
                                id="kira-input"
                            />
                            <button 
                                type="submit" 
                                className="kira-send-btn" 
                                disabled={!input.trim() || loading}
                                id="kira-send-btn"
                            >
                                <FiSend />
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
