import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { HiOutlineSparkles } from 'react-icons/hi2';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import MessageBubble from './messageBubble';

const suggestedPrompts = [
  { icon: '💻', text: 'Write a Python function', description: 'Code generation' },
  { icon: '🔍', text: 'Search latest tech news', description: 'Web search' },
  { icon: '📊', text: 'Create a presentation', description: 'PPT generation' },
  { icon: '📄', text: 'Summarize a document', description: 'PDF analysis' },
];

const MessagesList = ({ isLoading = false, userData, onPromptSelect }) => {
  const { selectedConversation } = useSelector((state) => state.conversation);
  const { messages = [] } = useSelector((state) => state.message);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex min-h-full w-full flex-col">
      {messages.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-12">
          <div className="relative mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#19c37d]">
              <HiOutlineSparkles size={32} className="text-white" />
            </div>
          </div>
          <h3 className="mb-2 text-3xl font-semibold text-[#ececf1]">
            {selectedConversation ? 'Continue your conversation' : 'How can I help you today?'}
          </h3>
          <div className="mt-10 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2">
            {suggestedPrompts.map((prompt) => (
              <button
                key={prompt.text}
                type="button"
                onClick={() => onPromptSelect?.(prompt.text)}
                className="group flex flex-col gap-2 rounded-2xl border border-[#3f3f3f] bg-[#2f2f2f] px-4 py-4 text-left transition-all hover:bg-[#3f3f3f]"
              >
                <span className="flex items-center gap-3">
                  <span className="text-xl">{prompt.icon}</span>
                  <span className="text-sm font-medium text-[#ececf1]">
                    {prompt.text}
                  </span>
                </span>
                <span className="pl-8 text-xs text-[#c5c5d2]">{prompt.description}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="w-full">
          {messages.map((message, index) => (
            <MessageBubble
              key={message._id || `${message.createdAt || 'message'}-${index}`}
              role={message.role}
              content={message.content}
              userData={userData}
              images={message.images}
            />
          ))}
        </div>
      )}

      {isLoading && (
        <div className="w-full border-b border-[#3f3f3f] bg-[#212121]">
          <div className="mx-auto max-w-3xl px-4 py-6">
            <div className="flex gap-4" role="status" aria-label="AgentX is thinking">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-sm bg-[#19c37d]">
                <HiOutlineSparkles size={18} className="text-white" />
              </div>
              <div className="flex items-center gap-3">
                <AiOutlineLoading3Quarters size={16} className="animate-spin text-[#ececf1]" />
                <span className="text-sm text-[#ececf1]">Thinking...</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessagesList;
