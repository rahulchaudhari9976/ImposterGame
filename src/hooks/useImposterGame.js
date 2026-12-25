import { useCallback, useEffect, useRef, useState } from 'react';
import Peer from 'peerjs';
import { AVATAR_COLORS, CATEGORY_LABELS, pickRandomWordPair } from '../data/wordPairs';
import { generateRoomCode, getPeerIdForRoom, uniqueId } from '../utils/helpers';

const DEFAULT_SETTINGS = {
  category: 'all',
  timerSeconds: 180,
};

const PEER_CONFIG = {
  config: {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:global.stun.twilio.com:3478' },
    ],
  },
};

function createSystemMessage(text) {
  return {
    id: uniqueId(),
    senderId: 'system',
    senderName: 'System',
    senderColor: '#f59e0b',
    text,
    timestamp: Date.now(),
    isSystem: true,
  };
}

export function useImposterGame() {
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);
  const [isHost, setIsHost] = useState(false);
  const [myId, setMyId] = useState(null);
  const [gameState, setGameState] = useState(null);
  const [myAssignment, setMyAssignment] = useState(null);
  const [myVote, setMyVote] = useState(null);

  const peerRef = useRef(null);
  const hostConnRef = useRef(null); // Guest -> Host
  const guestConnsRef = useRef(new Map()); // Host -> Guests
  const gameStateRef = useRef(null);
  const myIdRef = useRef(null);
  const isHostRef = useRef(false);
  const secretRef = useRef(null);
  const usedPairsRef = useRef(new Set());
  const joinTimeoutRef = useRef(null);

  const syncLocalState = useCallback((next) => {
    gameStateRef.current = next;
    setGameState(next);
  }, []);

  const broadcastState = useCallback(
    (next) => {
      syncLocalState(next);
      const payload = { type: 'SYNC_STATE', state: next };
      guestConnsRef.current.forEach((conn) => {
        if (conn.open) {
          conn.send(payload);
        }
      });
    },
    [syncLocalState],
  );

  const sendToHost = useCallback((msg) => {
    const conn = hostConnRef.current;
    if (conn && conn.open) {
      conn.send(msg);
    }
  }, []);

  const cleanupPeer = useCallback(() => {
    if (joinTimeoutRef.current !== null) {
      window.clearTimeout(joinTimeoutRef.current);
      joinTimeoutRef.current = null;
    }
    guestConnsRef.current.forEach((conn) => {
      try {
        conn.close();
      } catch {
        // ignore
      }
    });
    guestConnsRef.current.clear();

    if (hostConnRef.current) {
      try {
        hostConnRef.current.close();
      } catch {
        // ignore
      }
      hostConnRef.current = null;
    }

    if (peerRef.current) {
      try {
        peerRef.current.destroy();
      } catch {
        // ignore
      }
      peerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanupPeer();
    };
  }, [cleanupPeer]);

  const computeAndBroadcastResult = useCallback(
    (state, secret) => {
      const voteCounts = {};
      const voteDetails = [];

      state.players.forEach((p) => {
        voteCounts[p.id] = 0;
      });

      Object.entries(secret.votes).forEach(([voterId, targetId]) => {
        const voter = state.players.find((p) => p.id === voterId);
        const target = state.players.find((p) => p.id === targetId);
        if (voter && target) {
          voteCounts[targetId] = (voteCounts[targetId] || 0) + 1;
          voteDetails.push({
            voterId,
            voterName: voter.name,
            targetId,
            targetName: target.name,
          });
        }
      });

      const entries = Object.entries(voteCounts);
      const maxVotes = entries.reduce((max, [, count]) => Math.max(max, count), 0);

      let winner = 'imposter';
      let reason = 'no_votes';
      let eliminatedPlayerId = null;
      let eliminatedPlayerName = null;

      if (maxVotes === 0) {
        winner = 'imposter';
        reason = 'no_votes';
      } else {
        const topPlayers = entries.filter(([, count]) => count === maxVotes);
        if (topPlayers.length > 1) {
          winner = 'imposter';
          reason = 'tie';
        } else {
          eliminatedPlayerId = topPlayers[0][0];
          const eliminated = state.players.find((p) => p.id === eliminatedPlayerId);
          eliminatedPlayerName = eliminated?.name ?? null;
          if (eliminatedPlayerId === secret.imposterId) {
            winner = 'citizens';
            reason = 'caught';
          } else {
            winner = 'imposter';
            reason = 'wrong_vote';
          }
        }
      }

      const result = {
        winner,
        reason,
        imposterId: secret.imposterId,
        imposterName: secret.imposterName,
        commonWord: secret.commonWord,
        imposterWord: secret.imposterWord,
        categoryName: secret.categoryName,
        eliminatedPlayerId,
        eliminatedPlayerName,
        voteCounts,
        voteDetails,
      };

      const nextState = {
        ...state,
        phase: 'result',
        timerEndsAt: null,
        result,
        messages: [
          ...state.messages,
          createSystemMessage(
            winner === 'citizens'
              ? `Results are in! Players win — ${secret.imposterName} was the imposter.`
              : `Results are in! Imposter wins — ${secret.imposterName} got away.`,
          ),
        ],
      };

      broadcastState(nextState);
    },
    [broadcastState],
  );

  const handleGuestMessageOnHost = useCallback(
    (conn, raw) => {
      const msg = raw;
      const state = gameStateRef.current;
      if (!state || !msg || typeof msg !== 'object') return;

      const senderPeerId = conn.peer;

      if (msg.type === 'JOIN') {
        const rawName = (msg.name || '').trim().slice(0, 20);
        if (!rawName) {
          conn.send({
            type: 'ERROR',
            message: 'Please enter a valid name.',
          });
          return;
        }

        // Handle reconnect with same peer ID
        const existing = state.players.find((p) => p.id === senderPeerId);
        if (existing) {
          guestConnsRef.current.set(senderPeerId, conn);
          const nextPlayers = state.players.map((p) =>
            p.id === senderPeerId ? { ...p, connected: true } : p,
          );
          const nextState = { ...state, players: nextPlayers };
          conn.send({
            type: 'WELCOME',
            playerId: senderPeerId,
            state: nextState,
          });
          broadcastState(nextState);
          return;
        }

        // Ensure unique display name
        const existingNames = new Set(state.players.map((p) => p.name.toLowerCase()));
        let uniqueName = rawName;
        let suffix = 2;
        while (existingNames.has(uniqueName.toLowerCase())) {
          uniqueName = `${rawName} ${suffix}`;
          suffix += 1;
        }

        const color = AVATAR_COLORS[state.players.length % AVATAR_COLORS.length];
        const newPlayer = {
          id: senderPeerId,
          name: uniqueName,
          color,
          isHost: false,
          connected: true,
          ready: false,
          hasVoted: false,
        };

        guestConnsRef.current.set(senderPeerId, conn);

        const nextState = {
          ...state,
          players: [...state.players, newPlayer],
          messages:
            state.phase === 'lobby'
              ? state.messages
              : [...state.messages, createSystemMessage(`${uniqueName} joined the room.`)],
        };

        conn.send({
          type: 'WELCOME',
          playerId: senderPeerId,
          state: nextState,
        });

        broadcastState(nextState);
        return;
      }

      if (msg.type === 'SET_READY') {
        if (state.phase !== 'reveal') return;
        const nextPlayers = state.players.map((p) =>
          p.id === senderPeerId ? { ...p, ready: Boolean(msg.ready) } : p,
        );
        broadcastState({ ...state, players: nextPlayers });
        return;
      }

      if (msg.type === 'CHAT') {
        if (state.phase !== 'chat') return;
        const text = (msg.text || '').trim().slice(0, 300);
        if (!text) return;
        const sender = state.players.find((p) => p.id === senderPeerId);
        if (!sender) return;
        const chatMsg = {
          id: uniqueId(),
          senderId: sender.id,
          senderName: sender.name,
          senderColor: sender.color,
          text,
          timestamp: Date.now(),
        };
        broadcastState({
          ...state,
          messages: [...state.messages, chatMsg].slice(-200),
        });
        return;
      }

      if (msg.type === 'VOTE') {
        if (state.phase !== 'voting') return;
        const secret = secretRef.current;
        if (!secret) return;
        if (msg.targetId === senderPeerId) return; // Exclude self
        if (!state.players.some((p) => p.id === msg.targetId)) return;
        if (secret.votes[senderPeerId]) return; // Already voted

        secret.votes[senderPeerId] = msg.targetId;
        const nextPlayers = state.players.map((p) =>
          p.id === senderPeerId ? { ...p, hasVoted: true } : p,
        );
        const nextState = { ...state, players: nextPlayers };

        const connectedPlayers = nextPlayers.filter((p) => p.connected);
        const allVoted =
          connectedPlayers.length > 0 && connectedPlayers.every((p) => p.hasVoted);

        if (allVoted) {
          computeAndBroadcastResult(nextState, secret);
        } else {
          broadcastState(nextState);
        }
      }
    },
    [broadcastState, computeAndBroadcastResult],
  );

  const createRoom = useCallback(
    (playerName) => {
      const cleanName = playerName.trim().slice(0, 20);
      if (!cleanName) {
        setError('Please enter your name.');
        return;
      }

      cleanupPeer();
      setError(null);
      setStatus('creating');
      setMyAssignment(null);
      setMyVote(null);
      secretRef.current = null;

      let attempts = 0;

      const tryCreate = () => {
        attempts += 1;
        const roomCode = generateRoomCode();
        const hostPeerId = getPeerIdForRoom(roomCode);
        const peer = new Peer(hostPeerId, PEER_CONFIG);
        peerRef.current = peer;

        peer.on('open', (id) => {
          myIdRef.current = id;
          isHostRef.current = true;
          setMyId(id);
          setIsHost(true);
          setStatus('connected');

          const hostPlayer = {
            id,
            name: cleanName,
            color: AVATAR_COLORS[0],
            isHost: true,
            connected: true,
            ready: false,
            hasVoted: false,
          };

          const initialState = {
            roomCode,
            phase: 'lobby',
            round: 0,
            players: [hostPlayer],
            messages: [],
            settings: { ...DEFAULT_SETTINGS },
            categoryName: CATEGORY_LABELS[DEFAULT_SETTINGS.category],
            timerEndsAt: null,
            result: null,
          };

          syncLocalState(initialState);
        });

        peer.on('connection', (conn) => {
          conn.on('data', (data) => {
            handleGuestMessageOnHost(conn, data);
          });

          conn.on('close', () => {
            guestConnsRef.current.delete(conn.peer);
            const state = gameStateRef.current;
            if (!state) return;

            const leavingPlayer = state.players.find((p) => p.id === conn.peer);
            if (!leavingPlayer) return;

            if (state.phase === 'lobby') {
              broadcastState({
                ...state,
                players: state.players.filter((p) => p.id !== conn.peer),
              });
            } else {
              const nextPlayers = state.players.map((p) =>
                p.id === conn.peer ? { ...p, connected: false } : p,
              );
              const nextState = {
                ...state,
                players: nextPlayers,
                messages: [
                  ...state.messages,
                  createSystemMessage(`${leavingPlayer.name} disconnected.`),
                ],
              };

              if (state.phase === 'voting' && secretRef.current) {
                const connected = nextPlayers.filter((p) => p.connected);
                if (connected.length > 0 && connected.every((p) => p.hasVoted)) {
                  computeAndBroadcastResult(nextState, secretRef.current);
                  return;
                }
              }

              broadcastState(nextState);
            }
          });
        });

        peer.on('error', (err) => {
          if (err.type === 'unavailable-id' && attempts < 5) {
            try {
              peer.destroy();
            } catch {
              // ignore
            }
            tryCreate();
            return;
          }
          setStatus('error');
          setError('Could not create the room. Check your internet and try again.');
        });
      };

      tryCreate();
    },
    [broadcastState, cleanupPeer, computeAndBroadcastResult, handleGuestMessageOnHost, syncLocalState],
  );

  const joinRoom = useCallback(
    (playerName, roomCodeInput) => {
      const cleanName = playerName.trim().slice(0, 20);
      const cleanCode = roomCodeInput.replace(/\D/g, '').slice(0, 4);

      if (!cleanName) {
        setError('Please enter your name.');
        return;
      }
      if (cleanCode.length !== 4) {
        setError('Please enter a valid 4-digit room code.');
        return;
      }

      cleanupPeer();
      setError(null);
      setStatus('joining');
      setMyAssignment(null);
      setMyVote(null);
      isHostRef.current = false;
      setIsHost(false);

      const peer = new Peer(PEER_CONFIG);
      peerRef.current = peer;

      let settled = false;
      joinTimeoutRef.current = window.setTimeout(() => {
        if (!settled) {
          cleanupPeer();
          setStatus('error');
          setError('Room not found or could not connect to host. Please check the code.');
        }
      }, 12000);

      peer.on('open', () => {
        const hostPeerId = getPeerIdForRoom(cleanCode);
        const conn = peer.connect(hostPeerId, { reliable: true });
        hostConnRef.current = conn;

        conn.on('open', () => {
          conn.send({ type: 'JOIN', name: cleanName });
        });

        conn.on('data', (raw) => {
          const msg = raw;
          if (!msg || typeof msg !== 'object') return;

          if (msg.type === 'WELCOME') {
            settled = true;
            if (joinTimeoutRef.current !== null) {
              window.clearTimeout(joinTimeoutRef.current);
              joinTimeoutRef.current = null;
            }
            myIdRef.current = msg.playerId;
            setMyId(msg.playerId);
            setStatus('connected');
            syncLocalState(msg.state);
            return;
          }

          if (msg.type === 'SYNC_STATE') {
            const prevPhase = gameStateRef.current?.phase;
            const prevRound = gameStateRef.current?.round;
            syncLocalState(msg.state);
            if (msg.state.phase === 'reveal' && msg.state.round !== prevRound) {
              setMyVote(null);
            } else if (msg.state.phase === 'voting' && prevPhase !== 'voting') {
              setMyVote(null);
            } else if (msg.state.phase === 'lobby') {
              setMyAssignment(null);
              setMyVote(null);
            }
            return;
          }

          if (msg.type === 'ASSIGN_WORD') {
            setMyAssignment(msg.assignment);
            return;
          }

          if (msg.type === 'KICKED') {
            settled = true;
            cleanupPeer();
            syncLocalState(null);
            setMyAssignment(null);
            setMyVote(null);
            setStatus('error');
            setError(msg.reason || 'The host removed you from the room.');
            return;
          }

          if (msg.type === 'ERROR') {
            settled = true;
            cleanupPeer();
            setStatus('error');
            setError(msg.message);
          }
        });

        conn.on('close', () => {
          if (!settled) {
            settled = true;
            setStatus('error');
            setError('Lost connection to the host.');
            return;
          }
          cleanupPeer();
          syncLocalState(null);
          setMyAssignment(null);
          setMyVote(null);
          setStatus('error');
          setError('The host closed the room.');
        });
      });

      peer.on('error', (err) => {
        if (settled) return;
        settled = true;
        if (joinTimeoutRef.current !== null) {
          window.clearTimeout(joinTimeoutRef.current);
          joinTimeoutRef.current = null;
        }
        cleanupPeer();
        setStatus('error');
        if (err.type === 'peer-unavailable') {
          setError(`Room ${cleanCode} was not found. Make sure the host created it.`);
        } else {
          setError('Connection error. Please try again.');
        }
      });
    },
    [cleanupPeer, syncLocalState],
  );

  const leaveRoom = useCallback(() => {
    cleanupPeer();
    syncLocalState(null);
    setMyId(null);
    myIdRef.current = null;
    setIsHost(false);
    isHostRef.current = false;
    setMyAssignment(null);
    setMyVote(null);
    secretRef.current = null;
    setStatus('idle');
    setError(null);
  }, [cleanupPeer, syncLocalState]);

  const updateSettings = useCallback(
    (partial) => {
      if (!isHostRef.current || !gameStateRef.current) return;
      const nextSettings = {
        ...gameStateRef.current.settings,
        ...partial,
      };
      broadcastState({
        ...gameStateRef.current,
        settings: nextSettings,
        categoryName: CATEGORY_LABELS[nextSettings.category],
      });
    },
    [broadcastState],
  );

  const kickPlayer = useCallback(
    (playerId) => {
      if (!isHostRef.current || !gameStateRef.current) return;
      if (playerId === myIdRef.current) return;
      const conn = guestConnsRef.current.get(playerId);
      if (conn) {
        if (conn.open) {
          conn.send({
            type: 'KICKED',
            reason: 'The host removed you from the room.',
          });
        }
        setTimeout(() => {
          try {
            conn.close();
          } catch {
            // ignore
          }
        }, 120);
        guestConnsRef.current.delete(playerId);
      }
      broadcastState({
        ...gameStateRef.current,
        players: gameStateRef.current.players.filter((p) => p.id !== playerId),
      });
    },
    [broadcastState],
  );

  const startRound = useCallback(() => {
    if (!isHostRef.current || !gameStateRef.current) return;
    const state = gameStateRef.current;
    const eligible = state.players.filter((p) => p.connected);
    if (eligible.length < 2) {
      setError('You need at least 2 players to start the game.');
      return;
    }

    setError(null);
    const nextRound = state.round + 1;
    const { common, imposter, categoryName } = pickRandomWordPair(
      state.settings.category,
      usedPairsRef.current,
    );

    const imposterPlayer = eligible[Math.floor(Math.random() * eligible.length)];

    secretRef.current = {
      round: nextRound,
      imposterId: imposterPlayer.id,
      imposterName: imposterPlayer.name,
      commonWord: common,
      imposterWord: imposter,
      categoryName,
      votes: {},
    };

    // Send private words to each player over their individual channel
    eligible.forEach((p) => {
      const assignment = {
        round: nextRound,
        word: p.id === imposterPlayer.id ? imposter : common,
        categoryName,
      };
      if (p.id === myIdRef.current) {
        setMyAssignment(assignment);
      } else {
        const conn = guestConnsRef.current.get(p.id);
        if (conn && conn.open) {
          conn.send({
            type: 'ASSIGN_WORD',
            assignment,
          });
        }
      }
    });

    setMyVote(null);

    const nextPlayers = state.players.map((p) => ({
      ...p,
      ready: false,
      hasVoted: false,
    }));

    broadcastState({
      ...state,
      phase: 'reveal',
      round: nextRound,
      players: nextPlayers,
      messages: [
        createSystemMessage(`Round ${nextRound} started! Category: ${categoryName}`),
      ],
      categoryName,
      timerEndsAt: null,
      result: null,
    });
  }, [broadcastState]);

  const setReady = useCallback(
    (ready) => {
      const state = gameStateRef.current;
      if (!state || state.phase !== 'reveal') return;
      if (isHostRef.current) {
        const nextPlayers = state.players.map((p) =>
          p.id === myIdRef.current ? { ...p, ready } : p,
        );
        broadcastState({ ...state, players: nextPlayers });
      } else {
        sendToHost({ type: 'SET_READY', ready });
      }
    },
    [broadcastState, sendToHost],
  );

  const startChat = useCallback(() => {
    if (!isHostRef.current || !gameStateRef.current) return;
    const state = gameStateRef.current;
    const timerEndsAt =
      state.settings.timerSeconds > 0
        ? Date.now() + state.settings.timerSeconds * 1000
        : null;

    broadcastState({
      ...state,
      phase: 'chat',
      timerEndsAt,
      messages: [
        ...state.messages,
        createSystemMessage(
          'Chat started! Give clues about your word, but do not say it directly.',
        ),
      ],
    });
  }, [broadcastState]);

  const sendMessage = useCallback(
    (text) => {
      const trimmed = text.trim().slice(0, 300);
      const state = gameStateRef.current;
      if (!trimmed || !state || state.phase !== 'chat') return;

      if (isHostRef.current) {
        const me = state.players.find((p) => p.id === myIdRef.current);
        if (!me) return;
        const msg = {
          id: uniqueId(),
          senderId: me.id,
          senderName: me.name,
          senderColor: me.color,
          text: trimmed,
          timestamp: Date.now(),
        };
        broadcastState({
          ...state,
          messages: [...state.messages, msg].slice(-200),
        });
      } else {
        sendToHost({ type: 'CHAT', text: trimmed });
      }
    },
    [broadcastState, sendToHost],
  );

  const startVoting = useCallback(() => {
    if (!isHostRef.current || !gameStateRef.current || !secretRef.current) return;
    const state = gameStateRef.current;
    secretRef.current.votes = {};
    setMyVote(null);

    const nextPlayers = state.players.map((p) => ({ ...p, hasVoted: false }));
    broadcastState({
      ...state,
      phase: 'voting',
      timerEndsAt: null,
      players: nextPlayers,
      messages: [
        ...state.messages,
        createSystemMessage('Blind voting started! Who do you think is the imposter?'),
      ],
    });
  }, [broadcastState]);

  const submitVote = useCallback(
    (targetId) => {
      const state = gameStateRef.current;
      if (!state || state.phase !== 'voting') return;
      if (!myIdRef.current || targetId === myIdRef.current) return;
      if (myVote) return;

      setMyVote(targetId);

      if (isHostRef.current) {
        const secret = secretRef.current;
        if (!secret) return;
        secret.votes[myIdRef.current] = targetId;
        const nextPlayers = state.players.map((p) =>
          p.id === myIdRef.current ? { ...p, hasVoted: true } : p,
        );
        const nextState = { ...state, players: nextPlayers };
        const connectedPlayers = nextPlayers.filter((p) => p.connected);
        const allVoted =
          connectedPlayers.length > 0 && connectedPlayers.every((p) => p.hasVoted);

        if (allVoted) {
          computeAndBroadcastResult(nextState, secret);
        } else {
          broadcastState(nextState);
        }
      } else {
        sendToHost({ type: 'VOTE', targetId });
      }
    },
    [broadcastState, computeAndBroadcastResult, myVote, sendToHost],
  );

  const revealResultNow = useCallback(() => {
    if (!isHostRef.current || !gameStateRef.current || !secretRef.current) return;
    computeAndBroadcastResult(gameStateRef.current, secretRef.current);
  }, [computeAndBroadcastResult]);

  const returnToLobby = useCallback(() => {
    if (!isHostRef.current || !gameStateRef.current) return;
    const state = gameStateRef.current;
    secretRef.current = null;
    setMyAssignment(null);
    setMyVote(null);

    const connectedPlayers = state.players
      .filter((p) => p.connected)
      .map((p) => ({ ...p, ready: false, hasVoted: false }));

    broadcastState({
      ...state,
      phase: 'lobby',
      players: connectedPlayers,
      messages: [],
      timerEndsAt: null,
      result: null,
    });
  }, [broadcastState]);

  const clearError = useCallback(() => setError(null), []);

  return {
    status,
    error,
    clearError,
    isHost,
    myId,
    gameState,
    myAssignment,
    myVote,
    createRoom,
    joinRoom,
    leaveRoom,
    updateSettings,
    kickPlayer,
    startRound,
    setReady,
    startChat,
    sendMessage,
    startVoting,
    submitVote,
    revealResultNow,
    returnToLobby,
  };
}
