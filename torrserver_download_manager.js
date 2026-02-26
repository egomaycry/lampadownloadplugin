(function () {
    'use strict';

    var SERVER = '';

    function detectServer(callback) {
        var host = location.hostname;
        var url = 'http://' + host + ':8090';

        fetch(url + '/echo')
            .then(function () {
                SERVER = url;
                callback(true);
            })
            .catch(function () {
                Lampa.Noty.show('TorrServer не найден');
            });
    }

    function addButton() {
        Lampa.Listener.follow('full', function (e) {
            if (e.type === 'complite') {

                Lampa.Component.add('full_actions', {
                    title: '📥 Скачать на ПК',
                    icon: 'download',
                    onSelect: function () {

                        var torrent = Lampa.Torrent;

                        if (!torrent || !torrent.link) {
                            Lampa.Noty.show('Сначала выбери торрент');
                            return;
                        }

                        detectServer(function () {
                            fetch(SERVER + '/torrent/add?link=' + encodeURIComponent(torrent.link))
                                .then(function () {
                                    Lampa.Noty.show('Загрузка началась');
                                })
                                .catch(function () {
                                    Lampa.Noty.show('Ошибка отправки');
                                });
                        });
                    }
                });

            }
        });
    }

    if (window.appready) addButton();
    else Lampa.Listener.follow('app', function (e) {
        if (e.type === 'ready') addButton();
    });

})();
