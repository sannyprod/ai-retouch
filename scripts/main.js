$(function () {
    const $wrapper = $('.portfolio-wrapper');
    const $grid = $('.portfolio-grid');
    const $items = $('.portfolio-item');
    const $prev = $('.carousel-prev');
    const $next = $('.carousel-next');
    const $modal = $('.modal-overlay');
    const $modalContent = $('.modal-content');
    const $modalImg = $('.modal-content img');

    const visibleCount = 3;
    let itemWidth;

    function setup() {
        // рассчёт ширины одной карточки
        const gap = 24;
        const wrapperWidth = $wrapper.width();
        itemWidth = (wrapperWidth - gap * (visibleCount - 1)) / visibleCount;

        // устанавливаем ширину карточек
        $items.css('width', itemWidth + 'px');

        // клонируем элементы для бесшовной цикличности
        if ($grid.find('.clone').length === 0) {
            $items.slice(0, visibleCount).clone().addClass('clone').appendTo($grid);
            $items.slice(-visibleCount).clone().addClass('clone').prependTo($grid);
        }

        // стартовый индекс учитывая prepend
        currentIndex = visibleCount;
        updateCarousel(false);
    }

    let currentIndex;

    function updateCarousel(animate = true) {
        if (animate) $grid.css('transition', 'transform 0.4s ease');
        else $grid.css('transition', 'none');

        const translateX = -currentIndex * (itemWidth + 24); // 24px gap
        $grid.css('transform', `translateX(${translateX}px)`);
    }

    $next.on('click', function () {
        currentIndex++;
        updateCarousel();

        // после анимации проверяем, если дошли до клона → перепрыгиваем
        setTimeout(() => {
            if (currentIndex >= $items.length + visibleCount) {
                currentIndex = visibleCount;
                updateCarousel(false);
            }
        }, 400);
    });

    $prev.on('click', function () {
        currentIndex--;
        updateCarousel();

        setTimeout(() => {
            if (currentIndex < 0) {
                currentIndex = $items.length - 1;
                updateCarousel(false);
            }
        }, 400);
    });

    $('.portfolio-item img').on('click', function() {
        const $thumb = $(this);
        const src = $thumb.attr('src');
        $modalImg.attr('src', src);

        // позиция и размеры миниатюры
        const rect = $thumb[0].getBoundingClientRect();

        $modalContent.css({
            width: rect.width + 'px',
            height: rect.height + 'px',
            top: rect.top + 'px',
            left: rect.left + 'px'
        });

        $modal.addClass('show');

        // плавная анимация к центру
        requestAnimationFrame(() => {
            const windowWidth = $(window).width();
            const windowHeight = $(window).height();
            const maxWidth = windowWidth * 0.9;
            const maxHeight = windowHeight * 0.9;

            const img = new Image();
            img.src = src;
            img.onload = function() {
                const aspect = img.width / img.height;
                let finalWidth = maxWidth;
                let finalHeight = finalWidth / aspect;

                if (finalHeight > maxHeight) {
                    finalHeight = maxHeight;
                    finalWidth = finalHeight * aspect;
                }

                $modalContent.css({
                    width: finalWidth + 'px',
                    height: finalHeight + 'px',
                    top: (windowHeight - finalHeight)/2 + 'px',
                    left: (windowWidth - finalWidth)/2 + 'px'
                });
            }
        });
    });

    // Закрытие по клику **в любом месте модалки**
    $modal.on('click', function() {
        const $currentImg = $('.portfolio-item img[src="'+$modalImg.attr('src')+'"]');
        const rect = $currentImg[0].getBoundingClientRect();

        // анимация обратно к миниатюре
        $modalContent.css({
            width: rect.width + 'px',
            height: rect.height + 'px',
            top: rect.top + 'px',
            left: rect.left + 'px'
        });

        console.log("ASD")

        setTimeout(() => {
            $modal.removeClass('show');
        }, 250);
    });

    // Закрытие по ESC
    $(document).on('keydown', function(e) {
        if (e.key === "Escape") {
            $modal.click();
        }
    });

    $(window).on('resize', setup);

    setup();
});