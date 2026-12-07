import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Coffee, LogOut, MessageCircle, Users,
  Send, Plus, RefreshCw, Languages, Lock, Globe2
} from 'lucide-react';
import { talkBridgeConfigured, talkBridgeSupabase as sb } from './lib/talkbridgeSupabase.js';
import './TalkBridgePage.css';

const LANGUAGES = [
  ['en','English'], ['ar','العربية'], ['id','Bahasa Indonesia'],
  ['ms','Bahasa Melayu'], ['fr','Français'], ['es','Español'],
  ['de','Deutsch'], ['zh','中文'], ['tl','Filipino']
];

const RETENTION = [24,72,168,720];

export default function TalkBridgePage() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [language, setLanguage] = useState('en');
  const [chats, setChats] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [userResults, setUserResults] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searching, setSearching] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [isPrivate, setIsPrivate] = useState(true);
  const [retention, setRetention] = useState(24);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState(false);
  const [authMode, setAuthMode] = useState('signin');
  const [recoveryBusy, setRecoveryBusy] = useState(false);
  const listBusy = useRef(false);
  const messageBusy = useRef(false);
  const selectedRef = useRef(null);
  const bottomRef = useRef(null);

  const inform = (message, isError = false) => {
    setNotice(message);
    setError(isError);
  };

  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);

  useEffect(() => {
    if (!sb) {
      setLoading(false);
      return;
    }
    let active = true;
    sb.auth.getSession().then(({ data, error: e }) => {
      if (!active) return;
      if (e) inform(e.message, true);
      setSession(data?.session || null);
      setLoading(false);
    });
    const { data } = sb.auth.onAuthStateChange((_event, nextSession) => {
      if (active) setSession(nextSession);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const loadMessages = useCallback(async (quiet = false) => {
    const current = selectedRef.current;
    if (!sb || !current || messageBusy.current) return;
    messageBusy.current = true;
    try {
      let query = sb.from('messages')
        .select('id,sender_id,body,created_at')
        .order('created_at', { ascending: true })
        .limit(100);
      query = current.kind === 'room'
        ? query.eq('room_id', current.id)
        : query.eq('conversation_id', current.id);
      const { data, error: e } = await query;
      if (e) throw e;
      setMessages(data || []);
    } catch (e) {
      if (!quiet) inform(`Messages could not load: ${e.message}`, true);
    } finally {
      messageBusy.current = false;
    }
  }, []);

  const loadLists = useCallback(async (quiet = false) => {
    if (!sb || !session?.user || listBusy.current) return;
    listBusy.current = true;
    try {
      const userId = session.user.id;
      const [memberChats, memberRooms] = await Promise.all([
        sb.from('conversation_members').select('conversation_id').eq('user_id', userId),
        sb.from('room_members').select('room_id').eq('user_id', userId)
      ]);
      if (memberChats.error) throw memberChats.error;
      if (memberRooms.error) throw memberRooms.error;

      const chatIds = (memberChats.data || []).map(x => x.conversation_id);
      const roomIds = (memberRooms.data || []).map(x => x.room_id);

      const [chatResult, roomResult] = await Promise.all([
        chatIds.length
          ? sb.from('conversations').select('id,created_at,retention_hours').in('id', chatIds)
          : Promise.resolve({ data: [], error: null }),
        roomIds.length
          ? sb.from('rooms').select('id,name,is_private,retention_hours').in('id', roomIds)
          : Promise.resolve({ data: [], error: null })
      ]);
      if (chatResult.error) throw chatResult.error;
      if (roomResult.error) throw roomResult.error;

      setChats(chatResult.data || []);
      setRooms(roomResult.data || []);
      if (selectedRef.current) await loadMessages(true);
    } catch (e) {
      if (!quiet) inform(`Could not refresh conversations: ${e.message}`, true);
    } finally {
      listBusy.current = false;
    }
  }, [session, loadMessages]);

  useEffect(() => {
    if (!session?.user || !sb) {
      setChats([]);
      setRooms([]);
      setMessages([]);
      setSelected(null);
      selectedRef.current = null;
      return;
    }
    let alive = true;
    (async () => {
      const { error: profileError } = await sb.from('profiles').upsert(
        { id: session.user.id, preferred_language: language },
        { onConflict: 'id' }
      );
      if (profileError && alive) inform(`Profile preference: ${profileError.message}`, true);
      if (alive) await loadLists();
    })();
    const timer = window.setInterval(() => {
      if (alive) loadLists(true);
    }, 15000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [session?.user?.id, loadLists]);

  useEffect(() => {
    if (session?.user) {
      sb.from('profiles').upsert(
        { id: session.user.id, preferred_language: language },
        { onConflict: 'id' }
      ).then(({ error: e }) => {
        if (e) inform(`Language preference could not be saved: ${e.message}`, true);
      });
    }
  }, [language, session?.user?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  async function authenticate(event) {
    event.preventDefault();
    if (!sb || busy) return;
    setBusy(true);
    inform('');
    try {
      const result = authMode === 'signup'
        ? await sb.auth.signUp({ email: email.trim(), password })
        : await sb.auth.signInWithPassword({ email: email.trim(), password });
      if (result.error) throw result.error;
      if (authMode === 'signup' && !result.data.session) {
        inform('Check your email for confirmation, then sign in.');
      } else {
        inform(authMode === 'signup' ? 'Account created.' : 'Signed in successfully.');
      }
    } catch (e) {
      inform(e.message, true);
    } finally {
      setBusy(false);
    }
  }

  async function requestPasswordReset(event) {
    event.preventDefault();
    if (!sb || recoveryBusy) return;

    const targetEmail = email.trim();
    if (!targetEmail) {
      inform('Enter your email address first.', true);
      return;
    }

    setRecoveryBusy(true);
    inform('');

    try {
      const redirectTo = `${window.location.origin}/talkbridge/password`;
      const { error: resetError } = await sb.auth.resetPasswordForEmail(
        targetEmail,
        { redirectTo }
      );

      if (resetError) throw resetError;

      inform('If this email belongs to an account, a password recovery link has been sent. Check your inbox and spam folder.');
    } catch (e) {
      inform(`Recovery request failed: ${e.message}`, true);
    } finally {
      setRecoveryBusy(false);
    }
  }

  async function signOut() {
    if (!sb) return;
    setBusy(true);
    const { error: e } = await sb.auth.signOut();
    setBusy(false);
    if (e) inform(e.message, true);
    else inform('You have signed out.');
  }

  async function openItem(kind, id) {
    const item = { kind, id };
    selectedRef.current = item;
    setSelected(item);
    setMessages([]);
    await loadMessagesFor(item);
  }

  async function loadMessagesFor(item) {
    if (!sb) return;
    let query = sb.from('messages')
      .select('id,sender_id,body,created_at')
      .order('created_at', { ascending: true })
      .limit(100);
    query = item.kind === 'room'
      ? query.eq('room_id', item.id)
      : query.eq('conversation_id', item.id);
    const { data, error: e } = await query;
    if (e) inform(`Messages could not load: ${e.message}`, true);
    else setMessages(data || []);
  }

  async function sendMessage(event) {
    event.preventDefault();
    const text = body.trim();
    if (!text || !selected || !session?.user || busy) return;
    setBusy(true);
    try {
      const row = {
        sender_id: session.user.id,
        body: text,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      };
      if (selected.kind === 'room') row.room_id = selected.id;
      else row.conversation_id = selected.id;
      const { error: e } = await sb.from('messages').insert(row);
      if (e) throw e;
      setBody('');
      inform('Message sent.');
      await loadMessagesFor(selected);
    } catch (e) {
      inform(`Message not sent: ${e.message}`, true);
    } finally {
      setBusy(false);
    }
  }

  async function searchUsers(event) {
    event.preventDefault();

    const query = userSearch.trim();

    if (query.length < 3 || searching || !session?.user) return;

    setSearching(true);
    setSelectedUser(null);
    setUserResults([]);

    try {
      const { data, error: e } = await sb.rpc(
        'search_talkbridge_users',
        { p_query: query }
      );

      if (e) throw e;

      setUserResults(data || []);

      if (!data?.length) {
        inform('No matching users found.');
      } else {
        inform(`${data.length} matching user(s) found.`);
      }
    } catch (e) {
      inform(`User search failed: ${e.message}`, true);
    } finally {
      setSearching(false);
    }
  }

  async function createPrivateChat(event) {
    event.preventDefault();

    if (!selectedUser?.user_id || busy) return;

    setBusy(true);

    try {
      const { data, error: e } = await sb.rpc(
        'create_private_conversation',
        {
          p_other_user_id: selectedUser.user_id,
          p_retention_hours: Number(retention)
        }
      );

      if (e) throw e;

      setUserSearch('');
      setUserResults([]);
      setSelectedUser(null);

      await loadLists();

      if (data) await openItem('conversation', data);

      inform('Private conversation opened successfully.');
    } catch (e) {
      inform(`Private chat failed: ${e.message}`, true);
    } finally {
      setBusy(false);
    }
  }
  async function createRoom(event) {
    event.preventDefault();
    if (!roomName.trim() || busy) return;
    setBusy(true);
    try {
      const { data, error: e } = await sb.rpc('create_room', {
        p_name: roomName.trim(),
        p_is_private: isPrivate,
        p_retention_hours: Number(retention)
      });
      if (e) throw e;
      setRoomName('');
      await loadLists();
      if (data) await openItem('room', data);
      inform('Room created.');
    } catch (e) {
      inform(`Room creation failed: ${e.message}`, true);
    } finally {
      setBusy(false);
    }
  }

  const activeRoom = selected?.kind === 'room'
    ? rooms.find(x => x.id === selected.id) : null;

  if (loading) {
    return <div className="tb-page"><div className="tb-loading">Loading Coffee Shop…</div></div>;
  }

  if (!talkBridgeConfigured) {
    return (
      <div className="tb-page">
        <header className="tb-top">
          <Link to="/portal" className="tb-brand"><Coffee /> OWJ AL-AREEM</Link>
          <Link to="/portal" className="tb-back"><ArrowLeft size={16}/> Back to OWJ</Link>
        </header>
        <section className="tb-auth">
          <Coffee size={38}/>
          <p className="tb-kicker">OWJ AL-AREEM</p>
          <h1>Coffee Shop <span>TalkBridge</span></h1>
          <p>TalkBridge connection is not configured. Add the TalkBridge public project URL and public anon/publishable key to the local environment, then rebuild.</p>
        </section>
      </div>
    );
  }

  return (
    <div className="tb-page">
      <header className="tb-top">
        <Link to="/portal" className="tb-brand"><span className="tb-brand-icon"><Coffee/></span><span>OWJ AL-AREEM<small>COFFEE SHOP · TALKBRIDGE</small></span></Link>
        <div className="tb-top-actions">
          <Link to="/portal" className="tb-back"><ArrowLeft size={16}/> OWJ Portal</Link>
          {session && <button className="tb-logout" onClick={signOut} disabled={busy}><LogOut size={16}/> Sign out</button>}
        </div>
      </header>

      {!session ? (
        <form className="tb-auth" onSubmit={authenticate}>
          <div className="tb-cup"><Coffee size={30}/></div>
          <p className="tb-kicker">A PLACE WHERE LANGUAGES MEET</p>
          <h1>Welcome to <span>TalkBridge</span></h1>
          <p className="tb-subtitle">Connect, chat and share across languages.</p>
          <label>Email address<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)}/></label>
          <label>Password<input type="password" autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'} minLength={authMode === 'signup' ? 8 : undefined} required value={password} onChange={e => setPassword(e.target.value)}/></label>
          <button className="tb-primary" disabled={busy}>{busy ? 'Please wait…' : authMode === 'signup' ? 'Create account' : 'Sign in'}</button>
          {authMode === 'signin' && (
            <button
              type="button"
              className="tb-switch"
              onClick={requestPasswordReset}
              disabled={recoveryBusy}
            >
              {recoveryBusy ? 'Sending recovery email…' : 'Forgot password?'}
            </button>
          )}
          <button type="button" className="tb-switch" onClick={() => setAuthMode(authMode === 'signup' ? 'signin' : 'signup')}>{authMode === 'signup' ? 'Already registered? Sign in' : 'New here? Create an account'}</button>
          {notice && <p className={error ? 'tb-notice error' : 'tb-notice'}>{notice}</p>}
        </form>
      ) : (
        <main className="tb-layout">
          <aside className="tb-sidebar">
            <div className="tb-welcome"><span className="tb-kicker">YOUR DIGITAL CAFE</span><h1>Good to see you.</h1><p>{session.user.email}</p></div>

            <div className="tb-side-section">
              <div className="tb-section-title"><MessageCircle size={17}/> Private chats</div>
              {chats.length ? chats.map(chat => (
                <button key={chat.id} className={`tb-item ${selected?.id === chat.id && selected?.kind === 'conversation' ? 'active' : ''}`} onClick={() => openItem('conversation', chat.id)}>
                  <MessageCircle size={16}/><span>Private conversation<small>{chat.retention_hours}h retention</small></span>
                </button>
              )) : <p className="tb-empty">No private chats yet.</p>}
            </div>

            <div className="tb-side-section">
              <div className="tb-section-title"><Users size={17}/> Rooms</div>
              {rooms.length ? rooms.map(room => (
                <button key={room.id} className={`tb-item ${selected?.id === room.id && selected?.kind === 'room' ? 'active' : ''}`} onClick={() => openItem('room', room.id)}>
                  <Users size={16}/><span>{room.name}<small>{room.is_private ? 'Private' : 'Open'} · {room.retention_hours}h</small></span>
                </button>
              )) : <p className="tb-empty">No rooms yet.</p>}
            </div>

            <form className="tb-create" onSubmit={searchUsers}>
              <h3><Plus size={16}/> Find a user</h3>

              <label>
                Username or display name
                <input
                  value={userSearch}
                  onChange={e => {
                    setUserSearch(e.target.value);
                    setSelectedUser(null);
                    setUserResults([]);
                  }}
                  placeholder="Enter at least 3 characters"
                  minLength={3}
                  maxLength={80}
                  required
                />
              </label>

              <button
                type="submit"
                className="tb-secondary"
                disabled={searching || userSearch.trim().length < 3}
              >
                {searching ? 'Searching...' : 'Search users'}
              </button>

              {userResults.map(user => (
                <button
                  key={user.user_id}
                  type="button"
                  className={`tb-item ${
                    selectedUser?.user_id === user.user_id ? 'active' : ''
                  }`}
                  onClick={() => setSelectedUser(user)}
                >
                  <MessageCircle size={17}/>
                  <span>
                    {user.display_name || user.username}
                    <small>@{user.username || 'user'}</small>
                  </span>
                </button>
              ))}

              {selectedUser && (
                <p className="tb-empty">
                  Selected: {selectedUser.display_name || selectedUser.username}
                </p>
              )}

              <button
                type="button"
                className="tb-secondary"
                disabled={!selectedUser || busy}
                onClick={createPrivateChat}
              >
                Open private conversation
              </button>
            </form>

            <form className="tb-create" onSubmit={createRoom}>
              <h3><Plus size={16}/> Create a room</h3>
              <label>Room name<input value={roomName} onChange={e => setRoomName(e.target.value)} placeholder="Team room" required maxLength={100}/></label>
              <label>Room access<select value={String(isPrivate)} onChange={e => setIsPrivate(e.target.value === 'true')}><option value="true">Private</option><option value="false">Open</option></select></label>
              <label>Message retention<select value={retention} onChange={e => setRetention(Number(e.target.value))}>{RETENTION.map(v => <option key={v} value={v}>{v === 24 ? '24 hours' : `${v / 24} days`}</option>)}</select></label>
              <button className="tb-secondary" disabled={busy}>Create room</button>
            </form>

            <div className="tb-create">
              <h3><Languages size={16}/> Language preference</h3>
              <select value={language} onChange={e => setLanguage(e.target.value)}>{LANGUAGES.map(([v,n]) => <option key={v} value={v}>{n}</option>)}</select>
              <button className="tb-secondary" onClick={() => inform('Language preference is saved to your profile when changed.')}>Save preference</button>
            </div>
            <button className="tb-refresh" onClick={() => loadLists()} disabled={busy}><RefreshCw size={15}/> Refresh conversations</button>
          </aside>

          <section className="tb-chat">
            <div className="tb-chat-head">
              <div><span className="tb-kicker">THE COFFEE TABLE</span><h2>{activeRoom?.name || (selected?.kind === 'conversation' ? 'Private conversation' : 'Choose a table')}</h2><p>{selected ? (selected.kind === 'room' ? `${activeRoom?.is_private ? 'Private' : 'Open'} room · ${activeRoom?.retention_hours}h retention` : 'Private conversation') : 'Select a private chat or room to begin.'}</p></div>
              {selected?.kind === 'room' ? <Users/> : <MessageCircle/>}
            </div>
            <div className="tb-messages">
              {messages.length ? messages.map(message => (
                <article key={message.id} className={`tb-bubble ${message.sender_id === session.user.id ? 'mine' : ''}`}>
                  <span>{message.sender_id === session.user.id ? 'You' : 'Member'}</span>
                  <p>{message.body}</p>
                  <time>{new Date(message.created_at).toLocaleString()}</time>
                </article>
              )) : <div className="tb-empty-chat"><Coffee size={32}/><p>{selected ? 'No messages yet. Start the conversation.' : 'Choose a chat or room from the left.'}</p></div>}
              <div ref={bottomRef}/>
            </div>
            <form className="tb-composer" onSubmit={sendMessage}>
              <input value={body} onChange={e => setBody(e.target.value)} placeholder={selected ? 'Write a message…' : 'Choose a conversation first'} disabled={!selected || busy} autoComplete="off"/>
              <button disabled={!selected || !body.trim() || busy}><Send size={17}/> Send</button>
            </form>
            <p className="tb-footnote"><Lock size={13}/> Messages follow the existing database access policies. Automatic translation and scheduled expiry cleanup are not connected in this version.</p>
            {notice && <p className={error ? 'tb-notice error' : 'tb-notice'}>{notice}</p>}
          </section>
        </main>
      )}
      <footer className="tb-footer">OWJ AL-AREEM · COFFEE SHOP · TALKBRIDGE</footer>
    </div>
  );
}