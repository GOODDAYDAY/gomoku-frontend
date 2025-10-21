/**
 * Lightweight in-browser communication channel for the game room.
 *
 * It uses the BroadcastChannel API when present so multiple tabs or browser
 * windows can communicate, and gracefully falls back to a simple event target
 * transport (good enough for unit tests and environments without BroadcastChannel).
 *
 * Messages follow a small envelope format:
 * {
 *   type: "chat" | "emote" | "voice" | "hello" | "bye" | "heartbeat",
 *   roomId: string,
 *   senderId: string,
 *   payload: any,
 *   sentAt: number
 * }
 */

const CHANNEL_PREFIX = "gomoku-room-";
const HEARTBEAT_INTERVAL = 15000;

const FALLBACK_TRANSPORT = () => {
  const listeners = new Set();
  return {
    postMessage(data) {
      queueMicrotask(() => {
        listeners.forEach((cb) => cb({ data }));
      });
    },
    addEventListener(event, cb) {
      if (event !== "message") return;
      listeners.add(cb);
    },
    removeEventListener(event, cb) {
      if (event !== "message") return;
      listeners.delete(cb);
    },
    close() {
      listeners.clear();
    },
  };
};

function createWebSocketTransport(wsUrl) {
  if (typeof WebSocket === "undefined" || !wsUrl) {
    return null;
  }

  let socket;
  try {
    socket = new WebSocket(wsUrl);
  } catch (error) {
    console.error("[Communication] Failed to open WebSocket", error);
    return null;
  }

  const listeners = new Set();
  const pendingQueue = [];
  let isOpen = false;

  socket.onopen = () => {
    isOpen = true;
    while (pendingQueue.length) {
      socket.send(pendingQueue.shift());
    }
  };

  socket.onmessage = (event) => {
    let payload = event?.data;
    if (typeof payload === "string") {
      try {
        payload = JSON.parse(payload);
      } catch (error) {
        console.warn("[Communication] Unable to parse WebSocket payload", error);
      }
    }
    listeners.forEach((cb) => cb({ data: payload }));
  };

  socket.onerror = (error) => {
    console.error("[Communication] WebSocket error", error);
  };

  socket.onclose = () => {
    isOpen = false;
    listeners.clear();
    pendingQueue.length = 0;
  };

  return {
    postMessage(data) {
      const payload = typeof data === "string" ? data : JSON.stringify(data);
      if (isOpen && socket.readyState === WebSocket.OPEN) {
        socket.send(payload);
      } else {
        pendingQueue.push(payload);
      }
    },
    addEventListener(event, cb) {
      if (event === "message") {
        listeners.add(cb);
      }
    },
    removeEventListener(event, cb) {
      if (event === "message") {
        listeners.delete(cb);
      }
    },
    close() {
      listeners.clear();
      pendingQueue.length = 0;
      if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
        socket.close();
      }
    },
  };
}

function createBroadcastTransport(roomId) {
  if (typeof window === "undefined") {
    return null;
  }
  const Channel = window.BroadcastChannel;
  if (typeof Channel === "function") {
    return new Channel(roomId);
  }
  return null;
}

function defaultTransportFactory(roomId, options = {}) {
  const { wsUrl } = options;
  const wsTransport = createWebSocketTransport(wsUrl);
  if (wsTransport) {
    return wsTransport;
  }
  const broadcastTransport = createBroadcastTransport(roomId);
  if (broadcastTransport) {
    return broadcastTransport;
  }
  return FALLBACK_TRANSPORT();
}

function safeParse(message) {
  if (typeof message === "string") {
    try {
      message = JSON.parse(message);
    } catch (error) {
      return null;
    }
  }
  if (!message || typeof message !== "object" || Array.isArray(message)) {
    return null;
  }
  return {
    type: message.type,
    roomId: message.roomId,
    senderId: message.senderId,
    payload: message.payload,
    sentAt: message.sentAt,
  };
}

function buildEnvelope(type, { roomId, senderId }, payload) {
  return {
    type,
    roomId,
    senderId,
    payload,
    sentAt: Date.now(),
  };
}

export function createCommunicationChannel(options) {
  const {
    roomId,
    playerId,
    onEvent,
    transportFactory = defaultTransportFactory,
    heartbeatMs = HEARTBEAT_INTERVAL,
    wsUrl,
  } = options || {};

  if (!roomId || !playerId) {
    throw new Error("roomId and playerId are required to open a communication channel.");
  }

  const channelName = `${CHANNEL_PREFIX}${roomId}`;
  const transportOptions = { wsUrl };
  const transport = transportFactory(channelName, transportOptions) || FALLBACK_TRANSPORT();
  let closed = false;
  let heartbeatTimer = null;

  const emit = (event) => {
    if (typeof onEvent === "function") {
      onEvent(event);
    }
  };

  const send = (type, payload) => {
    if (closed) return;
    const envelope = buildEnvelope(type, { roomId, senderId: playerId }, payload);
    transport.postMessage(envelope);
  };

  const handleMessage = (event) => {
    const envelope = safeParse(event?.data ?? event);
    if (!envelope) return;
    if (envelope.roomId !== roomId) return;
    // Ignore self heartbeat echoes
    if (envelope.type === "heartbeat" && envelope.senderId === playerId) {
      return;
    }
    emit({
      type: envelope.type,
      roomId: envelope.roomId,
      senderId: envelope.senderId,
      payload: envelope.payload,
      sentAt: envelope.sentAt,
      isSelf: envelope.senderId === playerId,
    });
  };

  transport.addEventListener?.("message", handleMessage);

  const startHeartbeat = () => {
    if (heartbeatTimer || heartbeatMs <= 0) return;
    heartbeatTimer = setInterval(() => {
      send("heartbeat", { status: "alive" });
    }, heartbeatMs);
  };

  const stopHeartbeat = () => {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  };

  // announce presence
  send("hello", { playerId });
  startHeartbeat();

  return {
    sendChat(message) {
      if (!message || !String(message).trim()) return;
      send("chat", { message: String(message).trim() });
    },
    sendEmote(emote) {
      if (!emote) return;
      send("emote", { emote });
    },
    sendVoiceChunk(chunk) {
      if (!chunk) return;
      send("voice", chunk);
    },
    close() {
      if (closed) return;
      stopHeartbeat();
      send("bye", { playerId });
      transport.removeEventListener?.("message", handleMessage);
      transport.close?.();
      closed = true;
    },
    getTransport() {
      return transport;
    },
  };
}

export default createCommunicationChannel;
