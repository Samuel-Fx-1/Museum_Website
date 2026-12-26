import { useEffect, useRef, useState } from 'react';
import { useMatch } from 'react-router-dom';
import { MessageCircle, Send, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { getArtwork, streamCuratorChat } from '../lib/api';

const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY = 10;

const ARTWORK_SUGGESTIONS = [
  'curator.suggestArtHistory',
  'curator.suggestArtFamous',
  'curator.suggestArtLook',
];

const HOME_SUGGESTIONS = [
  'curator.suggestHomeCollection',
  'curator.suggestHomeImigongo',
  'curator.suggestHomeValue',
];

function makeId() {
  return `curator-msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function AiCuratorChat() {
  const { t, pick, language } = useLanguage();
  const match = useMatch('/artwork/:slug');
  const slug = match ? match.params.slug : null;

  // The artwork open on the page, so the curator knows what the visitor sees.
  const [artwork, setArtwork] = useState(null);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const fabRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    if (!slug) {
      setArtwork(null);
      return undefined;
    }

    const controller = new AbortController();
    getArtwork(slug, { signal: controller.signal })
      .then((payload) => {
        if (payload && payload.data) {
          setArtwork({ slug: payload.data.slug, title: payload.data.title });
        } else {
          setArtwork(null);
        }
      })
      .catch(() => setArtwork(null));

    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    if (!open) return undefined;
    inputRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        window.setTimeout(() => fabRef.current?.focus(), 0);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  // Keep the newest message in view while tokens arrive.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [items, open]);

  useEffect(
    () => () => {
      if (abortRef.current) abortRef.current.abort();
    },
    [],
  );

  const closePanel = () => {
    setOpen(false);
    window.setTimeout(() => fabRef.current?.focus(), 0);
  };

  const sendText = async (rawText) => {
    const text = String(rawText || '')
      .trim()
      .slice(0, MAX_MESSAGE_LENGTH);
    if (!text || sending) return;

    const userItem = { id: makeId(), role: 'user', content: text };
    const replyId = makeId();

    // History sent to the server: last 10 real messages, each at most 500 chars.
    // A cut window can start with an assistant reply, so drop that reply to keep
    // the conversation starting with a user turn.
    const recent = [...items, userItem]
      .filter(
        (item) =>
          (item.role === 'user' || item.role === 'assistant') && !item.offline && item.content,
      )
      .slice(-MAX_HISTORY);
    if (recent.length > 0 && recent[0].role === 'assistant') recent.shift();
    const history = recent.map((item) => ({
      role: item.role,
      content: item.content.slice(0, MAX_MESSAGE_LENGTH),
    }));

    setItems((previous) => [
      ...previous,
      userItem,
      { id: replyId, role: 'assistant', content: '', streaming: true, offline: false },
    ]);
    setSending(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamCuratorChat(
        { messages: history, language, artworkSlug: artwork ? artwork.slug : undefined },
        {
          signal: controller.signal,
          onEvent: (eventData) => {
            if (!eventData || typeof eventData !== 'object') return;

            if (eventData.type === 'token' && typeof eventData.token === 'string') {
              const token = eventData.token;
              setItems((previous) =>
                previous.map((item) =>
                  item.id === replyId ? { ...item, content: item.content + token } : item,
                ),
              );
            } else if (
              eventData.type === 'offline' &&
              typeof eventData.message === 'string'
            ) {
              const message = eventData.message;
              setItems((previous) =>
                previous.map((item) =>
                  item.id === replyId
                    ? { ...item, content: message, offline: true, streaming: false }
                    : item,
                ),
              );
            }
          },
        },
      );

      setItems((previous) =>
        previous.map((item) => {
          if (item.id !== replyId) return item;
          if (!item.content) {
            return { ...item, content: t('curator.empty'), offline: true, streaming: false };
          }
          return { ...item, streaming: false };
        }),
      );
    } catch (error) {
      if (error && error.name === 'AbortError') {
        setItems((previous) =>
          previous.map((item) => (item.id === replyId ? { ...item, streaming: false } : item)),
        );
      } else {
        setItems((previous) =>
          previous.map((item) =>
            item.id === replyId
              ? { ...item, content: t('curator.errorBody'), offline: true, streaming: false }
              : item,
          ),
        );
      }
    } finally {
      abortRef.current = null;
      setSending(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const text = input.trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!text || sending) return;
    setInput('');
    sendText(text);
  };

  const suggestions = artwork ? ARTWORK_SUGGESTIONS : HOME_SUGGESTIONS;

  return (
    <>
      {!open && (
        <button
          ref={fabRef}
          type="button"
          aria-label={t('curator.open')}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls="curator-panel"
          onClick={() => setOpen(true)}
          style={{ bottom: 'calc(var(--museum-audio-bar, 0px) + 1rem)' }}
          className="fixed right-4 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full border border-gold/60 bg-gold text-background shadow-lg transition-colors hover:bg-amber sm:right-6"
        >
          <MessageCircle className="h-6 w-6" aria-hidden="true" />
        </button>
      )}

      {open && (
        <section
          id="curator-panel"
          role="dialog"
          aria-labelledby="curator-title"
          style={{
            bottom: 'calc(var(--museum-audio-bar, 0px) + 1rem)',
          }}
          className="curator-panel-size fixed inset-x-4 z-50 flex flex-col overflow-hidden rounded-sm border border-gold/40 bg-surface shadow-2xl sm:inset-x-auto sm:right-6 sm:w-[380px]"
        >
          <header className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
            <div className="min-w-0">
              <h2 id="curator-title" className="font-serif text-xl leading-tight text-text">
                {t('curator.title')}
              </h2>
              <p className="mt-0.5 text-xs text-muted">{t('curator.subtitle')}</p>
              {artwork && (
                <p className="mt-1 truncate text-xs text-gold">
                  {t('curator.about')}: {pick(artwork.title)}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={closePanel}
              aria-label={t('curator.close')}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-gold/60 hover:text-text"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {items.length === 0 && (
              <div className="space-y-3">
                <div className="rounded-sm border border-border bg-elevated/60 p-3 text-sm leading-relaxed text-muted">
                  {t('curator.welcome')}
                </div>
                <div role="group" aria-label={t('curator.suggestionsLabel')}>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
                    {t('curator.suggestionsLabel')}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {suggestions.map((key) => (
                      <button
                        key={key}
                        type="button"
                        disabled={sending}
                        onClick={() => sendText(t(key))}
                        className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1.5 text-left text-xs leading-snug text-text transition-colors hover:border-gold hover:bg-gold/20 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {t(key)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {items.map((item) => {
              const isUser = item.role === 'user';
              return (
                <div
                  key={item.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap break-words rounded-sm border px-3 py-2 text-sm leading-relaxed ${
                      isUser
                        ? 'border-gold/30 bg-gold/15 text-text'
                        : item.offline
                          ? 'border-amber/40 bg-amber/10 text-amber'
                          : 'border-border bg-elevated text-text'
                    }`}
                  >
                    <span className="sr-only">
                      {isUser ? t('curator.you') : t('curator.assistant')}:{' '}
                    </span>
                    {item.content}
                    {item.streaming && !item.content && (
                      <span
                        role="status"
                        aria-label={t('curator.thinking')}
                        className="inline-flex items-center gap-1"
                      >
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold"
                        />
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold [animation-delay:120ms]"
                        />
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold [animation-delay:240ms]"
                        />
                      </span>
                    )}
                    {item.streaming && item.content && (
                      <span
                        aria-hidden="true"
                        className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse bg-gold"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="border-t border-border bg-background/60 px-4 py-3">
            <label htmlFor="curator-input" className="sr-only">
              {t('curator.inputLabel')}
            </label>
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                id="curator-input"
                type="text"
                autoComplete="off"
                maxLength={MAX_MESSAGE_LENGTH}
                value={input}
                onChange={(event) => setInput(event.target.value.slice(0, MAX_MESSAGE_LENGTH))}
                placeholder={t('curator.placeholder')}
                className="h-10 min-w-0 flex-1 rounded-sm border border-border bg-surface px-3 text-sm text-text placeholder:text-muted transition-colors focus:border-gold/60"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label={t('curator.send')}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold text-background transition-colors hover:bg-amber disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-1.5 text-right text-[11px] text-muted">
              {input.length}/{MAX_MESSAGE_LENGTH}
            </p>
          </form>
        </section>
      )}
    </>
  );
}
