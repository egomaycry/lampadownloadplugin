
(function () {
    'use strict';

    var SERVER = '';
    var CHECKED = false;

    function detectServer(callback) {
        if (CHECKED) return callback(SERVER);

        var hosts = [
            location.hostname,
            '192.168.0.100',
            '192.168.0.101',
            '192.168.1.100',
            '192.168.1.101'
        ];

        var port = '8090';
        var tested = 0;

        hosts.forEach(function (host) {
            fetch('http://' + host + ':' + port + '/echo')
                .then(function () {
                    SERVER = 'http://' + host + ':' + port;
                    CHECKED = true;
                    console.log('TorrServer detected at', SERVER);
                    callback(SERVER);
                })
                .catch(function () {
                    tested++;
                    if (tested === hosts.length && !SERVER) {
                        Lampa.Noty.show('TorrServer не найден');
                    }
                });
        });
    }

    function addMagnet(magnet, title) {
        detectServer(function (server) {
            fetch(server + '/torrent/add?link=' + encodeURIComponent(magnet))
                .then(function (res) {
                    if (res.ok) {
                        Lampa.Noty.show('⏳ Загрузка началась: ' + title);
                    } else {
                        Lampa.Noty.show('Ошибка TorrServer');
                    }
                })
                .catch(function () {
                    Lampa.Noty.show('Нет соединения с TorrServer');
                });
        });
    }

    function openDownloadsWindow() {
        detectServer(function (server) {
            fetch(server + '/torrents')
                .then(function (r) { return r.json(); })
                .then(function (data) {

                    var items = [];

                    data.forEach(function (torrent) {
                        var percent = Math.round((torrent.Downloaded / torrent.Size) * 100) || 0;

                        items.push({
                            title: torrent.Title + ' (' + percent + '%)',
                            description: percent + '% загружено',
                            onSelect: function () { }
                        });
                    });

                    Lampa.Select.show({
                        title: 'Мои загрузки',
                        items: items
                    });
                });
        });
    }

    function addButtons() {
        Lampa.Listener.follow('full', function (e) {
            if (e.type === 'complite') {

                Lampa.Component.add('full_actions', {
                    title: 'Скачать на ПК',
                    icon: 'download',
                    onSelect: function () {

                        var torrent = Lampa.Storage.get('torrents_cache');

                        if (!torrent || !torrent.link) {
                            Lampa.Noty.show('Сначала выбери торрент');
                            return;
                        }

                        addMagnet(torrent.link, e.data.movie.title);
                    }
                });

                Lampa.Component.add('full_actions', {
                    title: 'Мои загрузки',
                    icon: 'list',
                    onSelect: openDownloadsWindow
                });
            }
        });
    }

    function start() {
        addButtons();
    }

    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) {
        if (e.type === 'ready') start();
    });

})();
