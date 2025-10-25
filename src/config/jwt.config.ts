import { registerAs } from '@nestjs/config';

export default registerAs('jwt', () => ({
  jwtSecret: '5a1b7e3c9f84d2a6e10f0b37c6a9e47d1c8f3b2a5d9e6c4f0a7b8d3c5e2f9a1b',
  jwtTokenAudience: 'localhost:3000',
  jwtTokenIssuer: 'localhost:3000',
  jwtAccessTokenTtl: 3600,
}));
