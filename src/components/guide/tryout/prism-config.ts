// The Markdown reader controls this worker's message protocol. Disable Prism's own listener.
Object.assign(globalThis, { Prism: { manual: true, disableWorkerMessageHandler: true } });
export {};
