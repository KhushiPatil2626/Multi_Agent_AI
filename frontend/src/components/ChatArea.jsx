import { useEffect, useState, useRef } from 'react';
import { RiSendPlane2Fill, RiAttachment2, RiMicLine, RiStopCircleLine, RiSearchLine } from 'react-icons/ri';
import {
  HiOutlineSparkles,
  HiOutlineChatBubbleLeftRight,
  HiOutlineCodeBracket,
  HiOutlineDocumentText,
  HiOutlinePresentationChartBar,
  HiOutlinePhoto
} from 'react-icons/hi2';
import MessagesList from './MessagesList';

const agents = [
  { id: 'auto', name: 'Auto', icon: HiOutlineSparkles, color: '#19c37d', description: 'Smart mode' },
  { id: 'chat', name: 'Chat', icon: HiOutlineChatBubbleLeftRight, color: '#3b82f6', description: 'General chat' },
  { id: 'search', name: 'Search', icon: RiSearchLine, color: '#06b6d4', description: 'Web search' },
  { id: 'coding', name: 'Code', icon: HiOutlineCodeBracket, color: '#8b5cf6', description: 'Coding assistant' },
  { id: 'pdf', name: 'PDF', icon: HiOutlineDocumentText, color: '#ef4444', description: 'PDF analysis' },
  { id: 'ppt', name: 'PPT', icon: HiOutlinePresentationChartBar, color: '#f59e0b', description: 'Presentations' },
  { id: 'vision', name: 'Image', icon: HiOutlinePhoto, color: '#ec4899', description: 'Image generation' },
];

const ChatArea = ({ onSendMessage, isLoading = false, userData }) => {
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('auto');
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (!textareaRef.current) return;

    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
  }, [input]);

  useEffect(() => () => {
    recognitionRef.current?.abort();
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    const message = input.trim();

    if (message && !isLoading) {
      onSendMessage(message, selectedAgent);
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
  };

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      console.log('File selected:', file.name);
      // You can add file processing logic here
    }
  };

  const handleVoiceInput = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError('Voice input is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    setVoiceError('');
    const recognition = new SpeechRecognition();
    const startingText = input.trim();
    let finalTranscript = '';

    recognition.lang = navigator.language || 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let interimTranscript = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const transcript = result[0]?.transcript || '';
        if (result.isFinal) {
          finalTranscript += `${transcript} `;
        } else {
          interimTranscript += transcript;
        }
      }

      setInput([startingText, finalTranscript.trim(), interimTranscript.trim()]
        .filter(Boolean)
        .join(' '));
    };
    recognition.onerror = (event) => {
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        const errorMessage = event.error === 'not-allowed' || event.error === 'service-not-allowed'
          ? 'Microphone access was blocked. Allow microphone access and try again.'
          : `Voice input failed (${event.error}). Please try again.`;
        setVoiceError(errorMessage);
      }
      setIsRecording(false);
      recognitionRef.current = null;
    };
    recognition.onend = () => {
      setIsRecording(false);
      recognitionRef.current = null;
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
      setIsRecording(true);
    } catch (error) {
      setVoiceError(error.message || 'Could not start voice input.');
      setIsRecording(false);
    }
  };

  const selectedAgentData = agents.find(a => a.id === selectedAgent);

  return (
    <div className="flex h-full flex-col bg-[#212121]">
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <MessagesList
          isLoading={isLoading}
          userData={userData}
          onPromptSelect={setInput}
        />
      </div>

      <div className="border-t border-[#2f2f2f] bg-[#212121]">
        <div className="mx-auto max-w-3xl px-4 py-4">
          {/* Agent Selector - Horizontal scrollable row */}
          <div className="mb-3 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-[#4a5568] scrollbar-track-transparent">
            {agents.map((agent) => {
              const AgentIcon = agent.icon;
              return (
                <button
                  key={agent.id}
                  onClick={() => setSelectedAgent(agent.id)}
                  className={`flex flex-shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-all ${
                    selectedAgent === agent.id
                      ? 'border-[#565869] bg-[#3f3f3f] text-[#ececf1] shadow-sm'
                      : 'border-[#3f3f3f] bg-[#2f2f2f] text-[#8e8ea0] hover:border-[#565869] hover:bg-[#3f3f3f] hover:text-[#ececf1]'
                  }`}
                  title={agent.description}
                >
                  <AgentIcon
                    size={18}
                    style={{ color: selectedAgent === agent.id ? agent.color : '#8e8ea0' }}
                  />
                  <span>{agent.name}</span>
                  {selectedAgent === agent.id && (
                    <div className="ml-1 h-1.5 w-1.5 rounded-full" style={{ backgroundColor: agent.color }} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Input Form */}
          <form onSubmit={handleSubmit} className="relative">
            <div className="flex items-end gap-2 rounded-3xl border border-[#3f3f3f] bg-[#2f2f2f] p-2 shadow-lg transition-all focus-within:border-[#565869]">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
              />

              <button
                type="button"
                onClick={handleFileUpload}
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-[#ececf1] transition-all hover:bg-[#3f3f3f]"
                aria-label="Attach file"
                title="Upload file"
              >
                <RiAttachment2 size={20} />
              </button>

              <textarea
                ref={textareaRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder={isRecording ? 'Listening... Speak now' : `Message AgentX (${selectedAgentData.name})`}
                aria-label="Message AgentX"
                rows={1}
                className="flex-1 resize-none bg-transparent px-2 py-2.5 text-[15px] text-[#ececf1] placeholder-[#8e8ea0] outline-none"
                style={{ maxHeight: '200px' }}
              />

              <button
                type="button"
                onClick={handleVoiceInput}
                className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl transition-all ${
                  isRecording
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'text-[#ececf1] hover:bg-[#3f3f3f]'
                }`}
                aria-label={isRecording ? 'Stop recording' : 'Voice input'}
                title={isRecording ? 'Stop recording' : 'Voice input'}
                aria-pressed={isRecording}
              >
                {isRecording ? <RiStopCircleLine size={20} /> : <RiMicLine size={20} />}
              </button>

              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#ececf1] text-[#2f2f2f] shadow-md transition-all hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Send message"
              >
                {isLoading ? <RiStopCircleLine size={20} /> : <RiSendPlane2Fill size={18} />}
              </button>
            </div>

            {voiceError && (
              <p role="alert" className="mt-2 text-center text-xs text-red-300">
                {voiceError}
              </p>
            )}
            <p className="mt-2 text-center text-xs text-[#8e8ea0]">
              AgentX can make mistakes. Consider checking important information.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatArea;
