import { useEffect, useRef, useState } from 'react';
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

const MessagesList = ({ isLoading = false, thinkingSince, thinkingTask, userData, onPromptSelect, onArtifactSelect }) => {
  const { selectedConversation } = useSelector((state) => state.conversation);
  const { messages = [] } = useSelector((state) => state.message);
  const messagesEndRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(Date.now);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (!thinkingSince) return undefined;

    const timer = window.setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [thinkingSince]);

  const elapsedSeconds = thinkingSince
    ? Math.max(0, Math.floor((currentTime - thinkingSince) / 1000))
    : 0;
  const elapsedLabel = elapsedSeconds >= 60
    ? `${Math.floor(elapsedSeconds / 60)}m ${elapsedSeconds % 60}s`
    : `${elapsedSeconds}s`;
  const buildMatch = /\b(?:create|build|make|implement|generate|write)\s+(?:(?:a|an|the)\s+)?(.+)/i.exec(thinkingTask || '');
  const buildSubject = buildMatch?.[1] || thinkingTask;
  const isCodeBuild = Boolean(buildMatch && /\b(code|app|website|web\s?page|html|css|javascript|script|component|calculator|converter|project|program)\b/i.test(thinkingTask));
  const taskStatus = elapsedSeconds >= 15 && buildMatch
    ? `Building: ${buildSubject}`
    : thinkingTask ? `Working on: ${thinkingTask}` : 'Working on your request';
  const currentActivity = isCodeBuild
    ? 'Generating code and files'
    : buildMatch ? 'Creating the requested output' : 'Preparing your response';
  const activityStatus = elapsedSeconds >= 15
    ? `Currently: ${currentActivity} · ${elapsedLabel}`
    : `Still working · ${elapsedLabel}`;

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
              key={message._id || message.id || `${message.createdAt || 'message'}-${index}`}
              role={message.role}
              content={message.content}
              userData={userData}
              images={message.images}
              attachments={message.attachments}
              artifacts={message.artifacts}
              animateTyping={message.animateTyping}
              onArtifactSelect={onArtifactSelect}
            />
          ))}
        </div>
      )}

      {isLoading && (
        <div className="w-full bg-[#212121] py-6">
          <div className="mx-auto max-w-3xl px-4">
            <div
              className="flex max-w-md items-center gap-3 rounded-2xl border border-[#3f3f3f] bg-[#2a2a2a] px-4 py-3 shadow-lg shadow-black/10"
              role="status"
              aria-label="Thinking"
            >
              <div className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-[#19c37d]/20 bg-[#19c37d]/10">
                <span className="absolute inset-0 animate-ping rounded-xl bg-[#19c37d]/10" />
                <HiOutlineSparkles size={19} className="relative text-[#19c37d]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold text-[#ececf1]">
                    Thinking...
                  </span>
                  <AiOutlineLoading3Quarters size={13} className="flex-shrink-0 animate-spin text-[#19c37d]" />
                </div>
                <p className="mt-0.5 truncate text-xs text-[#8e8ea0]" title={thinkingTask || undefined}>
                  {taskStatus}
                </p>
                {elapsedSeconds >= 10 && (
                  <p className="mt-1 text-[11px] text-[#8e8ea0]">
                    {activityStatus}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1" aria-hidden="true">
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#19c37d]"
                    style={{ animationDelay: `${dot * 150}ms` }}
                  />
                ))}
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
