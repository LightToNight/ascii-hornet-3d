# ASCII Hornet 3D

Интерактивные обои по мотивам *Hollow Knight: Silksong*. Хорнет следит за курсором и переносит вес с ноги на ногу. Плащ подхватывает движение плеч, а нить за спиной догоняет иглу с небольшим запаздыванием.

**Выберите версию** · Нажмите на название или скриншот, чтобы открыть сцену в браузере.

<table>
  <tr>
    <td width="50%" align="center">
      <a href="https://lighttonight.github.io/ascii-hornet-3d/"><img width="100%" src="media/versions/classic.svg" alt="Открыть Classic"><br><img width="100%" src="media/cover.jpg" alt="Хорнет на чёрном фоне с алыми искрами"></a>
    </td>
    <td width="50%" align="center">
      <a href="https://lighttonight.github.io/ascii-hornet-3d/sea-of-sorrow/"><img width="100%" src="media/versions/sea-of-sorrow.svg" alt="Открыть Sea of Sorrow"><br><img width="100%" src="media/sea-of-sorrow.jpg" alt="Хорнет на пирсе у моря в свете фонаря"></a>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <a href="https://lighttonight.github.io/ascii-hornet-3d/mossfall/"><img width="100%" src="media/versions/mossfall.svg" alt="Открыть Mossfall"><br><img width="100%" src="media/mossfall.jpg" alt="Хорнет под сводом из мха у водопада"></a>
    </td>
    <td width="50%" align="center">
      <a href="https://lighttonight.github.io/ascii-hornet-3d/sporelight/"><img width="100%" src="media/versions/sporelight.svg" alt="Открыть Sporelight"><br><img width="100%" src="media/sporelight.jpg" alt="Хорнет на краю пещеры со светящимися существами"></a>
    </td>
  </tr>
</table>

## Как сохранить обои

Выберите HTML-файл в таблице и нажмите **Download raw file** на GitHub. Для каждой сцены нужен только один файл. Его можно открыть без интернета в браузере с поддержкой WebGL 2 или импортировать в Wallpaper Engine как веб-обои.

| Версия | Что происходит в кадре | Файл |
| --- | --- | --- |
| [Classic](https://lighttonight.github.io/ascii-hornet-3d/) | На чёрном фоне видны отдельные символы, из которых собраны маска и плащ. | [HTML](index.html) |
| [Sea of Sorrow](https://lighttonight.github.io/ascii-hornet-3d/sea-of-sorrow/) | У пирса качается фонарь. Его отражение рассыпается на волнах. | [HTML](sea-of-sorrow/index.html) |
| [Mossfall](https://lighttonight.github.io/ascii-hornet-3d/mossfall/) | Под сводом из мха мерцают стручки, у подножия водопада взлетают брызги. | [HTML](mossfall/index.html) |
| [Sporelight](https://lighttonight.github.io/ascii-hornet-3d/sporelight/) | Свет пробивается сквозь стебли. Из глубины поднимаются пузырьки и крошечные существа. | [HTML](sporelight/index.html) |

Ведите мышью или пальцем по экрану. За мышью остаётся короткий белый след. Когда указатель покидает окно, Хорнет снова смотрит вперёд.

[Посмотреть видео Classic · 8 секунд, 1080p, 60 FPS](media/preview.mp4)

## Как устроены сцены

Three.js рисует объёмную модель, а шейдер подбирает ASCII-символы по яркости и цвету каждого участка изображения. В Classic отрисовка останавливается, когда движение затихает. В остальных версиях фон продолжает двигаться, а неподвижная модель берётся из предыдущего кадра.

| Исходники | Назначение |
| --- | --- |
| [base.js](src/base.js) и [model.js](src/model.js) | Геометрия маски, материалы, свет, складки плаща и изгиб нити |
| [actor.js](src/actor.js) и [trail.js](src/trail.js) | Движения Хорнет, инерция и белый след |
| [glyphs.js](src/glyphs.js) и [control.js](src/control.js) | ASCII-шейдер, камера и управление в Classic |
| [src/sea](src/sea/) | Пирс, фонарь, туман, волны и отражения в Sea of Sorrow |
| [src/moss](src/moss/) | Растения, уступы, водопад и светящиеся существа в Mossfall и Sporelight |

## Сборка из исходников

Понадобятся Node.js и npm. Сборка проверена на Node.js 24.

```sh
npm ci
npm run build
```

[Скрипт сборки](build.cjs) создаёт четыре автономных файла `index.html`. Classic находится в корне, остальные версии лежат в папках `sea-of-sorrow/`, `mossfall/` и `sporelight/`. Вносите правки в `src/`, затем повторяйте сборку.

## Авторство

Неофициальная фанатская работа. Персонаж Хорнет и мир *Hollow Knight* принадлежат Team Cherry. Текст лицензии MIT для Three.js включён в каждый HTML-файл.
