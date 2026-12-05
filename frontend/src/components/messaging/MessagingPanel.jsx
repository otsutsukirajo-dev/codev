import { useEffect, useRef, useState } from 'react';
import { MessageCircle, RefreshCw, Send } from 'lucide-react';
import { useAuthContext } from '../../contexts/AuthContext.jsx';
import { apiRequest } from '../../services/api.js';

const categoryLabels = {
  transport: 'Transport adapté',
  security: 'Accompagnement',
  interpretation: 'Interprétation',
};

function formatMessageDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date inconnue';
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(date);
}

function MessagingPanel() {
  const { user } = useAuthContext();
  const [conversations, setConversations] = useState([]);
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const [messageRefresh, setMessageRefresh] = useState(0);
  const messageEndRef = useRef(null);

  async function loadConversations() {
    try {
      const conversationList = await apiRequest('/conversations');
      setConversations(conversationList);
      setSelectedConversationId((current) => (
        conversationList.some((conversation) => String(conversation.id) === String(current))
          ? current
          : conversationList[0]?.id || null
      ));
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (!selectedConversationId) {
      setMessages([]);
      return undefined;
    }

    let active = true;
    async function loadMessages() {
      setIsLoadingMessages(true);
      try {
        const messageList = await apiRequest(`/conversations/${selectedConversationId}/messages`);
        if (active) {
          setMessages(messageList);
          setError('');
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setIsLoadingMessages(false);
      }
    }

    loadMessages();
    const intervalId = window.setInterval(loadMessages, 10_000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [selectedConversationId, messageRefresh]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages]);

  const selectedConversation = conversations.find(
    (conversation) => String(conversation.id) === String(selectedConversationId),
  );

  function retryLoading() {
    loadConversations();
    setMessageRefresh((value) => value + 1);
  }

  async function sendMessage(event) {
    event.preventDefault();
    const body = draft.trim();
    if (!selectedConversationId || !body || isSending) return;

    setIsSending(true);
    setError('');
    try {
      const sentMessage = await apiRequest(`/conversations/${selectedConversationId}/messages`, {
        method: 'POST',
        body: { body },
      });
      setMessages((current) => [...current, sentMessage]);
      setConversations((current) => current.map((conversation) => (
        String(conversation.id) === String(selectedConversationId)
          ? { ...conversation, latest_message: sentMessage.body, latest_message_at: sentMessage.created_at }
          : conversation
      )));
      setDraft('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <section className="messaging-panel" aria-label="Messagerie privée">
      <aside className="messaging-sidebar">
        <div className="messaging-sidebar-heading">
          <div><span className="section-kicker">ÉCHANGES PRIVÉS</span><h2>Conversations</h2></div>
          <button className="messaging-refresh" onClick={retryLoading} type="button" aria-label="Actualiser les conversations">
            <RefreshCw size={16} />
          </button>
        </div>
        {error && <p className="auth-error messaging-error" role="alert">{error}<button className="text-button" onClick={retryLoading} type="button">Réessayer</button></p>}
        {isLoading ? <p className="messaging-state" role="status">Chargement des conversations…</p> : conversations.length ? (
          <div className="messaging-conversation-list">
            {conversations.map((conversation) => (
              <button
                aria-current={String(selectedConversationId) === String(conversation.id) ? 'true' : undefined}
                className={`messaging-conversation${String(selectedConversationId) === String(conversation.id) ? ' messaging-conversation-active' : ''}`}
                key={conversation.id}
                onClick={() => { setMessages([]); setSelectedConversationId(conversation.id); }}
                type="button"
              >
                <span className="messaging-avatar">{conversation.participant_name?.split(' ').map((part) => part[0]).join('').slice(0, 2) || 'OU'}</span>
                <span className="messaging-conversation-copy">
                  <strong>{conversation.participant_name}</strong>
                  <small>{categoryLabels[conversation.category] ?? conversation.category}</small>
                  <span>{conversation.latest_message || 'Démarrer la conversation'}</span>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="messaging-empty">
            <MessageCircle size={22} />
            <p>Aucune conversation pour le moment.</p>
            <small>{user?.role === 'worker'
              ? 'Les échanges avec le client s’ouvrent après l’acceptation d’une invitation. Seuls les participants à la demande peuvent y accéder.'
              : 'Une conversation privée s’ouvre quand une invitation de service est acceptée.'}</small>
          </div>
        )}
      </aside>

      <div className="messaging-thread">
        {selectedConversation ? (
          <>
            <header className="messaging-thread-heading">
              <div><strong>{selectedConversation.participant_name}</strong><span>{categoryLabels[selectedConversation.category] ?? selectedConversation.category}</span></div>
              <small>Demande du {formatMessageDate(selectedConversation.requested_at)}</small>
            </header>
            <div className="messaging-message-list" aria-live="polite">
              {isLoadingMessages && !messages.length ? <p className="messaging-state" role="status">Chargement des messages…</p> : messages.length ? messages.map((message) => {
                const ownMessage = String(message.sender_id) === String(user?.id);
                return (
                  <article className={`messaging-message${ownMessage ? ' messaging-message-own' : ''}`} key={message.id}>
                    <p>{message.body}</p>
                    <time dateTime={message.created_at}>{formatMessageDate(message.created_at)}</time>
                  </article>
                );
              }) : <p className="messaging-state">Aucun message. Vous pouvez commencer la conversation.</p>}
              <span ref={messageEndRef} />
            </div>
            <form className="messaging-composer" onSubmit={sendMessage}>
              <label className="sr-only" htmlFor="private-message">Votre message</label>
              <textarea id="private-message" maxLength="4000" onChange={(event) => setDraft(event.target.value)} placeholder="Écrivez votre message…" required rows="2" value={draft} />
              <button disabled={!draft.trim() || isSending} type="submit" aria-label="Envoyer le message">
                <Send size={17} />{isSending ? 'Envoi…' : 'Envoyer'}
              </button>
            </form>
          </>
        ) : (
          <div className="messaging-empty messaging-thread-empty">
            <MessageCircle size={26} />
            <p>Sélectionnez une conversation pour afficher les messages.</p>
          </div>
        )}
      </div>
    </section>
  );
}

export default MessagingPanel;
