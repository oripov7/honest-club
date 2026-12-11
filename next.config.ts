import type { NextConfig } from 'next';

const config: NextConfig = {
  // Sertifikat shriftlari serverga albatta qo'shilsin
  outputFileTracingIncludes: {
    '/api/cert/[id]': ['./assets/**/*'],
  },
};

export default config;
