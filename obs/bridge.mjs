import { mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const endpoint = 'ws://127.0.0.1:26540';

export function overlayText(snapshot) {
  if (typeof snapshot.title !== 'string' || !snapshot.title.trim()) return '';
  const title = snapshot.title.trim();
  const artist = typeof snapshot.artist === 'string' ? snapshot.artist.trim() : '';
  const label = artist ? title + ' — ' + artist : title;
  return snapshot.playing ? label : 'Tạm dừng · ' + label;
}

// OBS đọc tệp giữa hai lần đổi bài. Đổi tên sau khi ghi xong để tránh hiện nửa dòng.
export function makeWriter(file) {
  let lastText;
  return (text) => {
    if (text === lastText) return;
    try {
      writeFileSync(file + '.tmp', text, 'utf8');
      renameSync(file + '.tmp', file);
      lastText = text;
    } catch (err) {
      console.error('Chưa ghi được tệp OBS:', err.message);
    }
  };
}

function start() {
  const dir = join(process.env.LOCALAPPDATA, 'ytm-rs-OBS', 'overlay');
  mkdirSync(dir, { recursive: true });
  const file = join(dir, 'now-playing.txt');
  const write = makeWriter(file);
  const lock = createServer(socket => socket.end());
  lock.on('error', err => {
    console.error(err.code === 'EADDRINUSE' ? 'Tiện ích OBS đang chạy.' : err.message);
    process.exitCode = 1;
  });
  lock.listen('\\\\.\\pipe\\ytm-rs-obs-' + process.env.USERNAME, () => {
    console.log('Trong OBS, chọn nguồn Văn bản và đọc từ tệp:\n' + file);
    console.log('Bật Cài đặt → Kết nối → Stream Deck trong ytm-rs. Nhấn Ctrl+C để dừng.');
    write('');
    let connected = false;
    function connect() {
      const socket = new WebSocket(endpoint);
      let retryScheduled = false;
      socket.addEventListener('open', () => {
        connected = true;
        console.log('Đã kết nối với trình phát.');
      });
      socket.addEventListener('message', ({ data }) => {
        try { write(overlayText(JSON.parse(data))); }
        catch { console.error('Đã bỏ qua một bản tin sai định dạng.'); }
      });
      function retry() {
        if (retryScheduled) return;
        retryScheduled = true;
        if (connected) console.log('Mất kết nối. Đang chờ trình phát…');
        connected = false;
        write('');
        setTimeout(connect, 2000);
      }
      socket.addEventListener('error', retry);
      socket.addEventListener('close', retry);
    }
    process.on('exit', () => write(''));
    process.on('SIGINT', () => process.exit(0));
    process.on('SIGTERM', () => process.exit(0));
    connect();
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) start();
