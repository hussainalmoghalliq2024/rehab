// منزل الرحاب – Service worker بسيط لتمكين التثبيت كتطبيق. لا يخزّن البيانات حتى تظهر الأرقام الجديدة دائماً.
self.addEventListener('install',function(e){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',function(e){});
