import request from 'supertest';
import app from '../src/app'; // adjust path if your main Express app file is named differently
describe('File Controller', () => {
    it('GET /api/files should return files', async () => {
        const res = await request(app).get('/api/files');
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
    });
    it('POST /api/files/upload should fail without data', async () => {
        const res = await request(app).post('/api/files/upload').send({});
        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty('message');
    });
});
