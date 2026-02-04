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
    let currentIndex;

    function setup() {
        const gap = 24;
        const wrapperWidth = $wrapper.width();
        const visibleCount = getVisibleCount();
        
        itemWidth = (wrapperWidth - gap * (visibleCount - 1)) / visibleCount;

        $items.css('width', itemWidth + 'px');

        // Удаляем старые клоны
        $grid.find('.clone').remove();

        // клонируем элементы для бесшовного цикла
        $items.slice(0, visibleCount).clone().addClass('clone').appendTo($grid);
        $items.slice(-visibleCount).clone().addClass('clone').prependTo($grid);

        currentIndex = visibleCount;
        updateCarousel(false);
    }

    function updateCarousel(animate = true) {
        if (animate) $grid.css('transition', 'transform 0.4s ease');
        else $grid.css('transition', 'none');

        const translateX = -currentIndex * (itemWidth + 24);
        $grid.css('transform', `translateX(${translateX}px)`);
    }

    $next.on('click', function () {
        currentIndex++;
        updateCarousel();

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

    // ================= MODAL =================
    $('.portfolio-item img').on('click', function() {
    const $thumb = $(this);
    const src = $thumb.attr('src');

    $modalImg.attr('src', src);
    $modal.data('thumb', $thumb);

    // Начальные координаты = миниатюра
    const rect = $thumb[0].getBoundingClientRect();
    $modalContent.css({
        width: rect.width + 'px',
        height: rect.height + 'px',
        top: rect.top + 'px',
        left: rect.left + 'px',
        position: 'fixed',
        transition: 'none'
    });

    $modal.addClass('show');

    // Через RAF включаем плавную анимацию к центру
    requestAnimationFrame(() => {
        const windowWidth = $(window).width();
        const windowHeight = $(window).height();
        const maxWidth = windowWidth * 0.9;
        const maxHeight = windowHeight * 0.9;

        // Рассчитываем пропорции сразу
        const img = new Image();
        img.src = src;
        img.onload = function() {
            const aspect = img.width / img.height;
            let finalWidth = maxWidth;
            let finalHeight = finalWidth / aspect;
            if(finalHeight > maxHeight){
                finalHeight = maxHeight;
                finalWidth = finalHeight * aspect;
            }

            $modalContent.css({
                transition: 'all 0.25s ease',
                width: finalWidth + 'px',
                height: finalHeight + 'px',
                top: (windowHeight - finalHeight)/2 + 'px',
                left: (windowWidth - finalWidth)/2 + 'px'
            });
        };
    });
});

    // закрытие по клику
    $modal.on('click', function() {
        const $thumb = $modal.data('thumb');
        if(!$thumb) return;

        const rect = $thumb[0].getBoundingClientRect();
        $modalContent.css({
            width: rect.width + 'px',
            height: rect.height + 'px',
            top: rect.top + 'px',
            left: rect.left + 'px'
        });

        setTimeout(() => {
            $modal.removeClass('show');
            $modal.removeData('thumb');
        }, 250);
    });

    // закрытие по ESC
    $(document).on('keydown', function(e){
        if(e.key === "Escape") $modal.click();
    });

    function getVisibleCount() {
        const width = $(window).width();
        if (width <= 600) return 1;      // Мобильные
        if (width <= 900) return 2;      // Планшеты
        return 3;                         // Десктоп
    }

    $(window).on('resize', setup);

    setup();
});