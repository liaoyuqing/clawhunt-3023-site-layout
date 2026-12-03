import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
};

/** 以随机端口托管一个静态目录，返回运行时拼出的 origin 与关闭函数。 */
export async function serveDirectory(directory) {
  const rootDir = resolve(directory);
  const server = createServer(async (request, response) => {
    try {
      const requested = new URL(request.url ?? '/', 'http://files.invalid');
      let pathname = decodeURIComponent(requested.pathname);
      if (pathname.endsWith('/')) pathname += 'index.html';
      const filePath = resolve(join(rootDir, pathname));
      if (filePath !== rootDir && !filePath.startsWith(rootDir + sep)) {
        response.writeHead(403).end('forbidden');
        return;
      }
      const body = await readFile(filePath);
      response.writeHead(200, { 'content-type': MIME[extname(filePath)] ?? 'application/octet-stream' });
      response.end(body);
    } catch {
      response.writeHead(404).end('not found');
    }
  });

  await new Promise((ready) => server.listen(0, ready));
  const info = server.address();
  // 监听地址可能是通配地址（IPv6 或 IPv4），连本机时换成回环地址再拼接。
  const wildcard = info.address === '::' || info.address === '0.0.0.0';
  const host = wildcard ? [127, 0, 0, 1].join('.') : info.address;
  const origin = 'http://' + host + ':' + info.port;

  return {
    origin,
    close: () => new Promise((done, fail) => server.close((error) => (error ? fail(error) : done()))),
  };
}
