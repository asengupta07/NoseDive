class MicProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this._frame = 0;
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    if (input && input.length > 0) {
      const channel = input[0];
      if (channel && channel.length) {
        // Copy frame to avoid transferring internal buffers
        const copy = new Float32Array(channel.length);
        copy.set(channel);
        this.port.postMessage(copy);
        this._frame++;
      }
    }
    return true;
  }
}

registerProcessor('mic-processor', MicProcessor);


