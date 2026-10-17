class ChatSocket {
  constructor() {
    this.ws = null;
    this.listeners = {};
    this.disconnectFlag = false;
    this.reconnectTimer = null;
  }
  connect() {
    if (
      this.ws &&
      (this.ws.readyState === WebSocket.OPEN ||
        this.ws.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }
    this.disconnectFlag = false;
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const socket = new WebSocket(
      `${protocol}//${window.location.hostname}:8080/ws/chat`,
    );
    this.ws = socket;

    socket.onopen = () => {
      if (this.ws !== socket) return;
      console.log("connected");
      this.emit("connected", {});
    };
    socket.onmessage = (ev) => {
      if (this.ws !== socket) return;
      let parsed;
      try {
        parsed = JSON.parse(ev.data);
      } catch (err) {
        console.error("Failed to parse WebSocket message:", err);
        return;
      }

      this.emit(parsed.type, parsed);
    };
    socket.onclose = (event) => {
      if (this.ws === socket) this.ws = null;
      if (event.code === 1008) {
        this.disconnectFlag = true;
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = null;
        return;
      }
      if (this.disconnectFlag) return;
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = setTimeout(() => {
        this.reconnectTimer = null;
        this.connect();
      }, 2000);
    };
    socket.onerror = (err) => {
      console.error(err);
    };
  }

  emit(evType, payload) {
    const listeners = this.listeners[evType];
    if (!listeners) return;
    [...listeners].forEach((listener) => listener(payload));
  }

  isConnected() {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  on(evType, callback) {
    if (!this.listeners[evType]) {
      this.listeners[evType] = [];
    }
    this.listeners[evType].push(callback);
  }
  off(evType, callback) {
    const lstn = this.listeners[evType];
    if (!lstn) return;
    const idx = this.listeners[evType].indexOf(callback);
    if (idx != -1) {
      this.listeners[evType].splice(idx, 1);
    }
  }
  send(py) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(py));
      return true;
    } else {
      console.warn("cannot send, socket not open :>");
      return false;
    }
  }
  disconnect() {
    this.disconnectFlag = true;
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    const socket = this.ws;
    this.ws = null;
    socket?.close();
  }
}

export const chatSocket = new ChatSocket();
