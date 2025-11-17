const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function (app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: ' https://driven-tenure-437521-j7.nn.r.appspot.com/ ',
      changeOrigin: true,
    })
  );
};