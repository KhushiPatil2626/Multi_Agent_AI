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
    <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col justify-end gap-6">
      {messages.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10">
          <div className="relative mb-6">
            <div className="absolute inset-0 rounded-full bg-purple-500/20 blur-2xl" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-white/10 bg-gradient-to-br from-violet-500/20 via-purple-600/20 to-blue-600/20">
              <HiOutlineSparkles size={40} className="text-purple-400" />
            </div>
          </div>
          <h3 className="mb-2 text-2xl font-bold text-white">
            {selectedConversation ? 'Continue your conversation' : 'Start a conversation'}
          </h3>
          <p className="mb-8 max-w-md text-center text-sm text-gray-400">
            Ask AgentX about coding, research, presentations, documents, and more.
          </p>
          <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
            {suggestedPrompts.map((prompt) => (
              <button
                key={prompt.text}
                type="button"
                onClick={() => onPromptSelect?.(prompt.text)}
                className="group flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-4 text-left transition-all hover:border-purple-500/50 hover:bg-white/[0.06] hover:shadow-lg hover:shadow-purple-500/10"
              >
                <span className="flex items-center gap-3">
                  <span className="text-2xl">{prompt.icon}</span>
                  <span className="text-sm font-medium text-gray-300 group-hover:text-white">
                    {prompt.text}
                  </span>
                </span>
                <span className="pl-9 text-xs text-gray-500">{prompt.description}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {messages.map((message, index) => (
            <MessageBubble
              key={message._id || `${message.createdAt || 'message'}-${index}`}
              role={message.role}
              content={message.content}
              userData={userData}
            />
          ))}
        </div>
      )}

      {isLoading && (
        <div className="flex gap-4" role="status" aria-label="AgentX is thinking">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 via-purple-600 to-blue-600 shadow-lg">
            <HiOutlineSparkles size={20} className="text-white" />
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#0F1015] px-5 py-3.5 shadow-xl">
            <AiOutlineLoading3Quarters size={16} className="animate-spin text-purple-400" />
            <span className="text-sm text-gray-400">Thinking...</span>
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessagesList;
