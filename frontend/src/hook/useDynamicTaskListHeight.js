import { useState, useEffect, useRef } from 'react';

/**
 * Custom hook để tính toán chiều cao linh động cho TaskList
 * @param {Object} options - Các tùy chọn cấu hình
 * @param {number} options.headerHeight - Chiều cao của header (mặc định: 100)
 * @param {number} options.pageTitleHeight - Chiều cao của page-title (mặc định: 60)
 * @param {number} options.filterVersionsHeight - Chiều cao của FilterVersions (mặc định: 80) - chỉ dùng khi không có filterVersionsRef
 * @param {React.RefObject} options.filterVersionsRef - Ref đến FilterVersions element để đo chiều cao thực tế
 * @param {number} options.searchHeight - Chiều cao của search bar (mặc định: 60)
 * @param {number} options.footerHeight - Chiều cao của footer (mặc định: 0)
 * @param {boolean} options.showFooter - Có hiển thị footer không (mặc định: false)
 * @param {React.RefObject} options.footerRef - Ref đến footer element để đo chiều cao thực tế
 * @param {number} options.padding - Padding tổng cộng (mặc định: 40)
 * @param {number} options.minHeight - Chiều cao tối thiểu (mặc định: 200)
 * @param {number} options.maxHeight - Chiều cao tối đa (mặc định: null - không giới hạn)
 * @returns {number} Chiều cao được tính toán cho TaskList
 */
const useDynamicTaskListHeight = ({
    headerHeight = 100,
    pageTitleHeight = 60,
    filterVersionsHeight = 80,
    filterVersionsRef = null,
    searchHeight = 60,
    footerHeight = 0,
    showFooter = false,
    footerRef = null,
    padding = 40,
    minHeight = 200,
    maxHeight = null,
} = {}) => {
    const [taskListHeight, setTaskListHeight] = useState(minHeight);
    const [actualFooterHeight, setActualFooterHeight] = useState(footerHeight);
    const [actualFilterVersionsHeight, setActualFilterVersionsHeight] = useState(filterVersionsHeight);

    // Effect để đo chiều cao footer thực tế
    useEffect(() => {
        if (!showFooter || !footerRef?.current) {
            setActualFooterHeight(0);
            return;
        }

        const updateFooterHeight = () => {
            if (footerRef.current) {
                const height = footerRef.current.offsetHeight;
                setActualFooterHeight(height);
            }
        };

        // Đo chiều cao lần đầu
        updateFooterHeight();

        // Sử dụng ResizeObserver để theo dõi thay đổi chiều cao footer
        const resizeObserver = new ResizeObserver(updateFooterHeight);
        resizeObserver.observe(footerRef.current);

        return () => {
            resizeObserver.disconnect();
        };
    }, [showFooter, footerRef]);

    // Effect để đo chiều cao FilterVersions thực tế
    useEffect(() => {
        if (!filterVersionsRef?.current) {
            setActualFilterVersionsHeight(filterVersionsHeight);
            return;
        }

        const updateFilterVersionsHeight = () => {
            if (filterVersionsRef.current) {
                const height = filterVersionsRef.current.offsetHeight;
                setActualFilterVersionsHeight(height);
            }
        };

        // Đo chiều cao lần đầu
        updateFilterVersionsHeight();

        // Sử dụng ResizeObserver để theo dõi thay đổi chiều cao FilterVersions
        const resizeObserver = new ResizeObserver(updateFilterVersionsHeight);
        resizeObserver.observe(filterVersionsRef.current);

        return () => {
            resizeObserver.disconnect();
        };
    }, [filterVersionsRef, filterVersionsHeight]);

    useEffect(() => {
        const calculateHeight = () => {
            // Kiểm tra chiều rộng màn hình - chỉ tính toán nếu >= 1920px
            const viewportWidth = window.innerWidth;
            if (viewportWidth < 1920) {
                return;
            }

            // Lấy chiều cao viewport
            const viewportHeight = window.innerHeight;
            
            // Lấy scale factor từ body để compensate
            const bodyZoom = parseFloat(document.body.style.zoom || '1');
            const bodyTransform = document.body.style.transform;
            let scaleFactor = 1;
            
            if (bodyZoom !== 1) {
                // Chrome: Dùng zoom
                scaleFactor = bodyZoom;
            } else if (bodyTransform && bodyTransform.includes('scale')) {
                // Firefox: Dùng transform scale
                const match = bodyTransform.match(/scale\(([\d.]+)\)/);
                if (match) {
                    scaleFactor = parseFloat(match[1]);
                }
            }
            
            // Tính toán chiều cao còn lại cho TaskList
            // Sử dụng actualFooterHeight và actualFilterVersionsHeight đã được đo thực tế
            const usedHeight = headerHeight + pageTitleHeight + actualFilterVersionsHeight + searchHeight + actualFooterHeight + padding;
            const availableHeight = viewportHeight - usedHeight;
            
            // Compensate cho scale: Chia cho scaleFactor để có chiều cao lớn hơn
            const compensatedHeight = availableHeight / scaleFactor;
            
            // Áp dụng min/max constraints
            let calculatedHeight = Math.max(minHeight, compensatedHeight);
            if (maxHeight !== null) {
                calculatedHeight = Math.min(maxHeight, calculatedHeight);
            }
            
            setTaskListHeight(calculatedHeight);
        };

        // Tính toán lần đầu
        calculateHeight();

        // Kiểm tra chiều rộng màn hình - chỉ lắng nghe resize nếu >= 1920px
        const viewportWidth = window.innerWidth;
        if (viewportWidth >= 1920) {
            // Lắng nghe sự kiện resize
            window.addEventListener('resize', calculateHeight);
            
            // Lắng nghe thay đổi zoom/scale của body
            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    if (mutation.type === 'attributes' && 
                        (mutation.attributeName === 'style')) {
                        calculateHeight();
                    }
                });
            });
            
            observer.observe(document.body, {
                attributes: true,
                attributeFilter: ['style']
            });

            // Cleanup
            return () => {
                window.removeEventListener('resize', calculateHeight);
                observer.disconnect();
            };
        }

        // Nếu < 1920px, không có cleanup (không có event listeners)
        return () => {};
    }, [headerHeight, pageTitleHeight, actualFilterVersionsHeight, searchHeight, actualFooterHeight, showFooter, padding, minHeight, maxHeight]);

    return taskListHeight;
};

export default useDynamicTaskListHeight;
