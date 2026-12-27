module.exports = [
  {
    prefix: '/api/auth',
    target: process.env.AUTH_SERVICE_URL,
    pathRewrite: { '^/api/auth': '/api' },
  },
  {
    prefix: '/api/rooms',
    target: process.env.ROOM_SERVICE_URL,
    pathRewrite: { '^/api/rooms': '/rooms' },
  },
  {
    prefix: '/api/buildings',
    target: process.env.ROOM_SERVICE_URL,
    pathRewrite: { '^/api/buildings': '/buildings' },
  },
  {
    prefix: '/api/categories',
    target: process.env.ROOM_SERVICE_URL,
    pathRewrite: { '^/api/categories': '/categories' },
  },
  {
    prefix: '/api/bookings',
    target: process.env.BOOKING_SERVICE_URL,
    pathRewrite: { '^/api/bookings': '/bookings' },
  },
  {
    prefix: (path) => !path.startsWith('/api'), // UI
    target: process.env.MAIN_APP_URL,
  },
];