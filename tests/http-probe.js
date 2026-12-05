'use strict';

var http = require('http');
var fs = require('fs');
var path = require('path');

var root = path.resolve(__dirname, '..');
var routes = [
  '/',
  '/index.html',
  '/privacy-policy.html',
  '/legal.html',
  '/sitemap.xml',
  '/robots.txt',
  '/css/styles.css',
  '/js/data/proposalData.js',
  '/js/services/financialEngine.js',
  '/js/app.js',
  '/assets/bg-melbourne.jpg',
  '/assets/bg-wealth.jpg',
  '/assets/bg-blueprint.jpg',
  '/assets/bg-shield.jpg',
  '/assets/pillowgold-logo.png',
  '/assets/pillowgold-icon.png',
  '/vendor/angularjs/angular.min.js',
  '/vendor/bootstrap/bootstrap.min.css',
  '/vendor/bootstrap/bootstrap.bundle.min.js',
  '/vendor/bootstrap-icons/bootstrap-icons.min.css',
  '/vendor/bootstrap-icons/fonts/bootstrap-icons.woff2'
];

var srv = http.createServer(function (req, res) {
  var u = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  var fp = path.join(root, u.replace(/^\/+/, ''));
  if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
    res.writeHead(200);
    fs.createReadStream(fp).pipe(res);
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

srv.listen(0, '127.0.0.1', function () {
  var port = srv.address().port;
  var pending = routes.length;
  var failed = 0;

  routes.forEach(function (r) {
    http.get('http://127.0.0.1:' + port + r, function (res) {
      res.resume();
      if (res.statusCode !== 200) {
        failed++;
        console.error('FAIL', res.statusCode, r);
      }
      pending--;
      if (pending === 0) {
        srv.close();
        console.log('HTTP PROBE:', routes.length, 'routes tested,', failed, 'failures');
        process.exit(failed ? 1 : 0);
      }
    }).on('error', function (err) {
      failed++;
      console.error('ERR', r, err.message);
      pending--;
      if (pending === 0) {
        srv.close();
        process.exit(1);
      }
    });
  });
});
