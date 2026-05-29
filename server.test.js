const http = require('http');
const fs = require('fs');
const path = require('path');

let requestHandler;
const mockListen = jest.fn((port, cb) => cb && cb());

jest.mock('http', () => ({
  createServer: jest.fn((handler) => {
    requestHandler = handler;
    return { listen: mockListen };
  }),
}));

jest.mock('fs', () => ({
  readFile: jest.fn(),
}));

jest.mock('path', () => ({
  extname: jest.requireActual('path').extname,
  join: jest.fn(),
}));

require('./server');

describe('Server HTTP handler', () => {
  let req;
  let res;

  beforeEach(() => {
    jest.clearAllMocks();
    req = { url: '/' };
    res = {
      writeHead: jest.fn(),
      end: jest.fn(),
    };
  });

  test('should serve index.html on GET /', () => {
    path.join.mockReturnValue(__dirname + '/index.html');
    fs.readFile.mockImplementation((filePath, cb) => cb(null, '<html>Hello Punjab</html>'));

    requestHandler(req, res);

    expect(path.join).toHaveBeenCalledWith(__dirname, '/index.html');
    expect(fs.readFile).toHaveBeenCalledWith(__dirname + '/index.html', expect.any(Function));
    expect(res.writeHead).toHaveBeenCalledWith(200, { 'Content-Type': 'text/html' });
    expect(res.end).toHaveBeenCalledWith('<html>Hello Punjab</html>');
  });

  test('should serve static file with correct MIME type', () => {
    req.url = '/style.css';
    path.join.mockReturnValue(__dirname + '/style.css');
    fs.readFile.mockImplementation((filePath, cb) => cb(null, 'body { color: red; }'));

    requestHandler(req, res);

    expect(res.writeHead).toHaveBeenCalledWith(200, { 'Content-Type': 'text/css' });
    expect(res.end).toHaveBeenCalledWith('body { color: red; }');
  });

  test('should return 404 for non-existent file', () => {
    req.url = '/nonexistent.html';
    path.join.mockReturnValue(__dirname + '/nonexistent.html');
    const err = new Error('ENOENT');
    err.code = 'ENOENT';
    fs.readFile.mockImplementation((filePath, cb) => cb(err));

    requestHandler(req, res);

    expect(res.writeHead).toHaveBeenCalledWith(404, { 'Content-Type': 'text/plain' });
    expect(res.end).toHaveBeenCalledWith('404 Not Found');
  });

  test('should return 403 for directory traversal', () => {
    req.url = '/../secret.txt';
    path.join.mockReturnValue('/outside/root/secret.txt');

    requestHandler(req, res);

    expect(res.writeHead).toHaveBeenCalledWith(403, { 'Content-Type': 'text/plain' });
    expect(res.end).toHaveBeenCalledWith('403 Forbidden');
  });

  test('should return 500 on file read error other than ENOENT', () => {
    req.url = '/error.html';
    path.join.mockReturnValue(__dirname + '/error.html');
    const err = new Error('EACCES');
    err.code = 'EACCES';
    fs.readFile.mockImplementation((filePath, cb) => cb(err));

    requestHandler(req, res);

    expect(res.writeHead).toHaveBeenCalledWith(500, { 'Content-Type': 'text/plain' });
    expect(res.end).toHaveBeenCalledWith('500 Internal Server Error');
  });

  test('should listen on PORT (default 8080)', () => {
    expect(mockListen).toHaveBeenCalledWith(8080, expect.any(Function));
  });
});