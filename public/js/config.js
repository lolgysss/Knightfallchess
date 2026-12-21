// Online play: 'auto' uses the same server that serves this page. If your website is hosted elsewhere (GitHub Pages etc.), put your server address here, e.g. 'wss://my-chess.onrender.com/ws'
window.KF_SERVER = 'auto';
// Chess engine served from your own site (falls back to the public CDN copy if you delete this line)
window.KF_ENGINE = new URL('js/stockfish.js', location.href).href;
