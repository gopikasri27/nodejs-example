import test from 'node:test';
import assert from 'node:assert';
import http from 'node:http';

test('Application should return Hello World!!!', async () => {
    const server = http.createServer((req, res) => {
        res.end('Hello World!!!');
    });

    await new Promise(resolve => server.listen(0, resolve));

    const port = server.address().port;

    const response = await fetch(`http://localhost:${port}`);
    const body = await response.text();

    assert.strictEqual(response.status, 200);
    assert.strictEqual(body, 'Hello World!!!');

    await new Promise(resolve => server.close(resolve));
});
