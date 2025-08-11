import request from 'supertest'; 
import app from '../src/index'; 
describe('API Tests', () =
  it('GET /health returns 200 OK', async () =
    const res = await request(app).get('/health'); 
    expect(res.statusCode).toBe(200); 
    expect(res.body.message).toBe('OK'); 
  }); 
}); 
