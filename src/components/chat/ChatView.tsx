import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Paperclip, 
  AlertCircle, 
  Headphones, 
  Lock, 
  CheckCheck,
  X,
  Mic,
  Trash2
} from 'lucide-react';
import { VoiceMessage } from './VoiceMessage';
import {
  WavRecorder,
  VOICE_MAX_MS,
  formatVoiceDuration,
  isVoiceAttachment,
  voiceDurationFromPath,
} from '../../lib/voice';
import { ChatMessage, Conversation } from '../../types/database';
import { useI18n } from '../../lib/i18n';
import { useAuth } from '../../context/AuthContext';
import { 
  getOrCreateMyConversation, 
  fetchChatMessages, 
  sendChatMessage,
  sendVoiceMessage,
  markMyAdminMessagesRead,
  supabase 
} from '../../lib/supabase';
import { PhoneAuthForm } from '../common/PhoneAuthForm';

export const ChatView: React.FC = () => {
  const { t } = useI18n();
  const { isAuthenticated, clientProfile } = useAuth();
  
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Голосовые: запись с микрофона в WAV (как в мобильных приложениях и админке)
  const recorderRef = useRef<WavRecorder | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordMs, setRecordMs] = useState(0);
  const [recordLevel, setRecordLevel] = useState(0);
  const canRecord = typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia);

  useEffect(() => () => recorderRef.current?.cancel(), []);

  const startRecording = async () => {
    if (!canRecord) {
      setChatError(t.voiceUnsupported);
      return;
    }
    setChatError(null);
    const rec = new WavRecorder((ms, level) => {
      setRecordMs(ms);
      setRecordLevel(level);
    });
    try {
      await rec.start();
      recorderRef.current = rec;
      setRecordMs(0);
      setIsRecording(true);
    } catch (err: any) {
      rec.cancel();
      setChatError(err?.name === 'NotAllowedError' || err?.name === 'SecurityError' ? t.voiceMicDenied : t.voiceUnsupported);
    }
  };

  const cancelRecording = () => {
    recorderRef.current?.cancel();
    recorderRef.current = null;
    setIsRecording(false);
  };

  const finishRecording = async () => {
    const rec = recorderRef.current;
    recorderRef.current = null;
    setIsRecording(false);
    if (!rec || !conversation || !clientProfile) return;
    const result = await rec.stop();
    if (!result) {
      setChatError(t.voiceTooShort);
      return;
    }
    setIsSending(true);
    const res = await sendVoiceMessage({
      conversationId: conversation.id,
      clientId: clientProfile.id,
      blob: result.blob,
      durationMs: result.durationMs,
    });
    setIsSending(false);
    if (res.success && res.message) {
      const sent = res.message;
      sent.signed_attachment_url = URL.createObjectURL(result.blob);
      setMessages((prev) => (prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]));
    } else {
      setChatError(res.error || t.voiceSendFailed);
    }
  };

  // Лимит длины записи — отправляем автоматически
  useEffect(() => {
    if (isRecording && recordMs >= VOICE_MAX_MS) finishRecording();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRecording, recordMs]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!isAuthenticated || !clientProfile) return;

    let isMounted = true;
    let channel: any = null;

    async function initChat() {
      setIsLoading(true);
      setChatError(null);

      const convRes = await getOrCreateMyConversation();
      if (!isMounted) return;

      if (convRes.error || !convRes.conversation) {
        setChatError(convRes.error || 'Не удалось открыть диалог');
        setIsLoading(false);
        return;
      }

      const conv = convRes.conversation;
      setConversation(conv);

      // Load existing messages
      const msgs = await fetchChatMessages(conv.id);
      if (!isMounted) return;
      setMessages(msgs);
      setIsLoading(false);
      scrollToBottom();

      // Mark admin messages read
      markMyAdminMessagesRead(conv.id);

      // Realtime subscription
      channel = supabase
        .channel(`chat-conversation-${conv.id}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'chat_messages',
            filter: `conversation_id=eq.${conv.id}`,
          },
          async (payload) => {
            const newMsg = payload.new as ChatMessage;
            if (newMsg && !newMsg.deleted_at) {
              if (newMsg.attachment_url) {
                const { data: signed } = await supabase.storage
                  .from('chat-attachments')
                  .createSignedUrls([newMsg.attachment_url], 3600);
                if (signed && signed[0]?.signedUrl) {
                  newMsg.signed_attachment_url = signed[0].signedUrl;
                }
              }

              setMessages((prev) => {
                if (prev.some((m) => m.id === newMsg.id)) return prev;
                return [...prev, newMsg];
              });
              scrollToBottom();

              if (newMsg.sender_type === 'ADMIN') {
                markMyAdminMessagesRead(conv.id);
              }
            }
          }
        )
        .subscribe();
    }

    initChat();

    return () => {
      isMounted = false;
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [isAuthenticated, clientProfile]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setChatError('Поддерживаются только изображения JPEG, PNG, WebP');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setChatError('Максимальный размер фото — 10 МБ');
      return;
    }

    setSelectedFile(file);
    setFilePreview(URL.createObjectURL(file));
    setChatError(null);
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);
    if (filePreview) {
      URL.revokeObjectURL(filePreview);
      setFilePreview(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    if (!conversation || !clientProfile) return;
    const text = (textToSend !== undefined ? textToSend : inputMessage).trim();
    if (!text && !selectedFile) return;

    setIsSending(true);
    setChatError(null);

    const result = await sendChatMessage({
      conversationId: conversation.id,
      clientId: clientProfile.id,
      message: text,
      file: selectedFile || undefined,
    });

    setIsSending(false);

    if (result.success && result.message) {
      const sentMsg = result.message;
      if (filePreview && !sentMsg.signed_attachment_url) {
        sentMsg.signed_attachment_url = filePreview;
      }
      setMessages((prev) => {
        if (prev.some((m) => m.id === sentMsg.id)) return prev;
        return [...prev, sentMsg];
      });
      setInputMessage('');
      clearSelectedFile();
      scrollToBottom();
    } else {
      setChatError(result.error || 'Не удалось отправить сообщение');
    }
  };

  if (!isAuthenticated || !clientProfile) {
    return (
      <div className="py-12 max-w-md mx-auto px-4">
        <div className="p-6 rounded-3xl glass text-center mb-6">
          <Lock className="w-8 h-8 text-[var(--accent)] mx-auto mb-2" />
          <h2 className="font-['Unbounded'] text-lg font-bold text-[var(--text)] mb-1">
            Онлайн-чат со студией
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Войдите по номеру телефона, чтобы задать вопрос администратору или отправить референс
          </p>
        </div>
        <PhoneAuthForm />
      </div>
    );
  }

  return (
    <div className="py-6 max-w-4xl xl:max-w-5xl 2xl:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Container */}
      <div className="flex flex-col h-[78vh] rounded-3xl glass overflow-hidden shadow-2xl border border-[var(--glass-edge-top)]">
        
        {/* Chat Header */}
        <div className="p-4 sm:p-5 bg-[var(--glass-top)] border-b border-[var(--glass-edge-bottom)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full neon flex items-center justify-center text-white shadow-md">
                <Headphones className="w-5 h-5" />
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[var(--bg)]" />
            </div>

            <div>
              <h3 className="font-['Unbounded'] text-sm sm:text-base font-bold text-[var(--text)]">
                {t.chatTitle}
              </h3>
              <p className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                <span>{t.adminStatusOnline}</span>
              </p>
            </div>
          </div>

          <div className="text-right hidden sm:block">
            <span className="text-[10px] uppercase text-[var(--text-muted)] block font-semibold">Studio Concierge</span>
            <span className="text-xs text-[var(--text)] font-mono">NailArtistry Studio</span>
          </div>
        </div>

        {/* Error notice if any */}
        {chatError && (
          <div className="p-3 bg-rose-950/80 border-b border-rose-900 text-xs text-rose-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{chatError}</span>
          </div>
        )}

        {/* Quick Question Chips */}
        <div className="p-3 bg-[var(--glass-bottom)] border-b border-[var(--glass-edge-bottom)] flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] shrink-0 font-bold pl-1">
            Быстрые вопросы:
          </span>
          {t.quickQuestions.map((q, idx) => (
            <button
              key={idx}
              disabled={isSending}
              onClick={() => handleSendMessage(q)}
              className="px-3.5 py-1 rounded-full glass hover:neon text-[11px] text-[var(--text)] hover:text-white whitespace-nowrap transition-all cursor-pointer disabled:opacity-40"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Message Stream */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
          {isLoading ? (
            <div className="py-12 text-center text-xs text-[var(--text-muted)] animate-pulse">
              Загрузка сообщений...
            </div>
          ) : messages.length === 0 ? (
            <div className="py-16 text-center text-xs text-[var(--text-muted)] max-w-xs mx-auto">
              Напишите нам любой вопрос по процедурам, записи или прикрепите фото желаемого дизайна.
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.sender_type === 'CLIENT';
              const isSystem = msg.sender_type === 'SYSTEM';

              if (isSystem) {
                return (
                  <div key={msg.id} className="flex justify-center my-2">
                    <div className="px-4 py-1.5 rounded-full glass text-[11px] text-[var(--text-muted)] text-center max-w-md">
                      {msg.message}
                    </div>
                  </div>
                );
              }

              const isVoice = isVoiceAttachment(msg.attachment_type) && Boolean(msg.attachment_url);
              const displayPhotoUrl = isVoice ? undefined : msg.signed_attachment_url;
              // Служебные подписи («📷 Фото», «🎤 Голосовое…») под вложением не показываем
              const showText = Boolean(msg.message) && !isVoice && !(displayPhotoUrl && msg.message === '📷 Фото');

              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2.5 ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  {!isMe && (
                    <div className="w-8 h-8 rounded-full neon flex items-center justify-center text-white text-xs shrink-0 font-['Unbounded'] font-bold">
                      N
                    </div>
                  )}

                  <div
                    className={`max-w-[80%] sm:max-w-md rounded-2xl p-3.5 shadow-md ${
                      isMe
                        ? 'neon text-white rounded-br-xs'
                        : 'glass text-[var(--text)] rounded-bl-xs'
                    }`}
                  >
                    {/* Attachment image if present */}
                    {displayPhotoUrl && (
                      <div className="mb-2 rounded-xl overflow-hidden border border-white/10 max-h-60 bg-black/20">
                        <img
                          src={displayPhotoUrl}
                          alt="Вложение"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    {isVoice && (
                      <VoiceMessage
                        src={msg.signed_attachment_url}
                        durationMs={voiceDurationFromPath(msg.attachment_url) ?? 0}
                        onAccent={isMe}
                        seed={msg.id}
                      />
                    )}

                    {showText && (
                      <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-normal">
                        {msg.message}
                      </p>
                    )}

                    <div
                      className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                        isMe ? 'text-white/80' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      <span>
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {isMe && <CheckCheck className="w-3 h-3" />}
                    </div>
                  </div>

                  {isMe && (
                    <div className="w-8 h-8 rounded-full glass border border-[var(--glass-edge-top)] flex items-center justify-center text-[var(--accent)] text-xs shrink-0 font-bold">
                      {clientProfile.first_name ? clientProfile.first_name[0].toUpperCase() : 'U'}
                    </div>
                  )}
                </div>
              );
            })
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Selected file preview pill */}
        {selectedFile && filePreview && (
          <div className="p-3 bg-[var(--glass-top)] border-t border-[var(--glass-edge-bottom)] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={filePreview}
                alt="Preview"
                className="w-10 h-10 rounded-lg object-cover border border-white/10"
              />
              <span className="text-xs text-[var(--text)] truncate max-w-xs">{selectedFile.name}</span>
            </div>
            <button
              onClick={clearSelectedFile}
              className="p-1 rounded-full glass hover:neon text-[var(--text-muted)] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Recording Bar */}
        {isRecording && (
          <div className="p-3 sm:p-4 bg-[var(--glass-top)] border-t border-[var(--glass-edge-bottom)] flex items-center gap-2.5">
            <button
              type="button"
              onClick={cancelRecording}
              title={t.voiceCancel}
              className="p-2.5 rounded-full glass text-rose-400 hover:text-rose-300 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <div className="flex-1 glass rounded-full py-2.5 px-4 flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse shrink-0" />
              <span className="text-xs sm:text-sm font-semibold text-[var(--text)] tabular-nums">
                {formatVoiceDuration(recordMs)}
              </span>
              <div className="flex-1 h-1.5 rounded-full bg-[var(--accent)]/15 overflow-hidden">
                <div
                  className="h-full bg-[var(--accent)] transition-[width] duration-100"
                  style={{ width: `${Math.min(100, 8 + recordLevel * 160)}%` }}
                />
              </div>
              <span className="text-[10px] text-[var(--text-muted)] hidden sm:inline">
                / {formatVoiceDuration(VOICE_MAX_MS)}
              </span>
            </div>
            <button
              type="button"
              onClick={finishRecording}
              title={t.voiceSend}
              className="p-2.5 sm:p-3 rounded-full neon text-white shadow-md cursor-pointer active:scale-95 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Input Bar */}
        <div className={`p-3 sm:p-4 bg-[var(--glass-top)] border-t border-[var(--glass-edge-bottom)] items-center gap-2.5 ${isRecording ? 'hidden' : 'flex'}`}>

          <button
            type="button"
            disabled={isSending}
            onClick={() => fileInputRef.current?.click()}
            title={t.attachPhoto}
            className="p-2.5 rounded-full glass hover:border-[var(--glass-edge-top)] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer disabled:opacity-40"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={inputMessage}
            disabled={isSending}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendMessage();
            }}
            placeholder={t.typeMessagePlaceholder}
            className="flex-1 glass rounded-full py-2.5 px-4 text-xs sm:text-sm text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors disabled:opacity-50"
          />

          {/* Пустое поле — микрофон (голосовое), иначе — «Отправить» */}
          {!inputMessage.trim() && !selectedFile ? (
            <button
              type="button"
              onClick={startRecording}
              disabled={isSending}
              title={t.voiceRecord}
              className="p-2.5 sm:p-3 rounded-full neon disabled:opacity-40 disabled:pointer-events-none text-white shadow-md transition-all cursor-pointer active:scale-95 shrink-0"
            >
              <Mic className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => handleSendMessage()}
              disabled={isSending}
              className="p-2.5 sm:p-3 rounded-full neon disabled:opacity-40 disabled:pointer-events-none text-white shadow-md transition-all cursor-pointer active:scale-95 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          )}

        </div>

      </div>
    </div>
  );
};
