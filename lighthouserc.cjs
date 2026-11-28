/** @type {import('@lhci/cli').LighthouseRc} */
module.exports = {
  ci: {
    collect: {
      staticDistDir: './dist',
      numberOfRuns: 3,
      url: [
        'http://localhost/',
        'http://localhost/en/',
        'http://localhost/certificados/',
        'http://localhost/en/certificates/',
        'http://localhost/proyectos/plataforma-restaurantes-white-label/',
        'http://localhost/en/projects/white-label-restaurant-platform/',
      ],
      settings: {
        chromeFlags:
          '--no-sandbox --headless=new --disable-gpu --disable-dev-shm-usage',
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.95 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['error', { minScore: 0.95 }],
        'categories:seo': ['error', { minScore: 0.95 }],
      },
    },
  },
};
