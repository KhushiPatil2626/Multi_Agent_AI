import { useState, useRef } from 'react';
import { RiSendPlane2Fill, RiAttachment2, RiMicLine, RiStopCircleLine } from 'react-icons/ri';
import MessagesList from './MessagesList';

const ChatArea = ({ onSendMessage, isLoading = false, userData }) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    const message = input.trim();

    if (message && !isLoading) {
      onSendMessage(message);
      setInput('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSubmit(event);
    }
  };

  const handleInputChange = (event) => {
    setInput(event.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  };

  return (
    <div className="flex h-full flex-col bg-[#07080D]">
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <MessagesList
          isLoading={isLoading}
          userData={userData}
          onPromptSelect={setInput}
        />
      </div>

      <div className="border-t border-white/10 bg-[#0A0B10]/95 backdrop-blur-xl">
        <div className="mx-auto max-w-4xl px-4 py-4">
          <form onSubmit={handleSubmit} className="relative">
            <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-[#0F1015] p-2.5 shadow-2xl transition-all focus-within:border-purple-500/50 focus-within:ring-2 focus-within:ring-purple-500/20">
              <button
                type="button"
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-gray-400 transition-all hover:bg-white/10 hover:text-white"
                aria-label="Attach file"
              >
                <RiAttachment2 size={20} />
              </button>

              <textarea
                ref={textareaRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Message AgentX..."
                aria-label="Message AgentX"
                rows={1}
                className="flex-1 resize-none bg-transparent px-2 py-2.5 text-[15px] text-white placeholder-gray-500 outline-none"
                style={{ maxHeight: '200px' }}
              />

              <button
                type="button"
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-gray-400 transition-all hover:bg-white/10 hover:text-white"
                aria-label="Voice input"
              >
                <RiMicLine size={20} />
              </button>

              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg transition-all hover:shadow-purple-500/50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:shadow-none"
                aria-label="Send message"
              >
                {isLoading ? <RiStopCircleLine size={20} /> : <RiSendPlane2Fill size={20} />}
              </button>
            </div>

            <p className="mt-2 text-center text-xs text-gray-500">
              AgentX can make mistakes. Consider checking important information.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatArea;
