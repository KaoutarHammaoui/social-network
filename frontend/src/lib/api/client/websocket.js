class ChatSocket {
  constructor() {
    this.ws = null;
    this.listeners = {};
    this.reconnectionAttempts = 0;
    this.disconnectFlag = false;
  }
  connect() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) return;
    this.disconnectFlag = false;
    this.ws = new WebSocket(`ws://${window.location.hostname}:8080/ws/chat`);

    this.ws.onopen = () => {
      this.reconnectionAttempts = 0;
      console.log("connected");
    };
    this.ws.onmessage = (ev) => {
      let parsed;
      try {
        parsed = JSON.parse(ev.data);
      } catch (err) {
        console.error("faileed to parse ws msg", err);
        return;
      }

      const listener = this.listeners[parsed.type];
      if (listener) {
        listener.forEach((ls) => {
          ls(parsed);
        });
      }
    };
    this.ws.onclose = () => {
      if (this.disconnectFlag) return;
      setTimeout(() => {
        this.connect();
      }, 2000);
    };
    this.ws.onerror = (err) => {
      console.error(err);
    };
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
    this.ws?.close();
  }
}

export const chatSocket = new ChatSocket();
