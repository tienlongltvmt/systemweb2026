import { useState, useEffect, useRef } from 'react';

/**
 * Custom hook để tính toán chiều cao linh động cho table
 * @param {Object} options - Các tùy chọn cấu hình
 * @param {number} options.headerHeight - Chiều cao của header (mặc định: 60)
 * @param {number} options.filterHeight - Chiều cao của phần filter (mặc định: 80)
 * @param {number} options.actionHeight - Chiều cao của phần action (mặc định: 60)
 * @param {number} options.paginationHeight - Chiều cao của pagination (mặc định: 60)
 * @param {number} options.footerHeight - Chiều cao của footer (mặc định: 0) - chỉ dùng khi không có footerRef
 * @param {boolean} options.showFooter - Có hiển thị footer không (mặc định: false)
 * @param {React.RefObject} options.footerRef - Ref đến footer element để đo chiều cao thực tế
 * @param {number} options.padding - Padding tổng cộng (mặc định: 40)
 * @param {number} options.minHeight - Chiều cao tối thiểu (mặc định: 200)
 * @param {number} options.maxHeight - Chiều cao tối đa (mặc định: null - không giới hạn)
 * @returns {number} Chiều cao được tính toán cho table
 */
const useDynamicTableHeight = ({
    headerHeight = 60,
    filterHeight = 80,
    actionHeight = 60,
    paginationHeight = 60,
    footerHeight = 0,
    showFooter = false,
    footerRef = null,
    padding = 40,
    minHeight = 200,
    maxHeight = null,
} = {}) => {
    const [tableHeight, setTableHeight] = useState(minHeight);
    const [actualFooterHeight, setActualFooterHeight] = useState(footerHeight);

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

    useEffect(() => {
        const calculateHeight = () => {
            // Lấy chiều cao viewport
            const viewportHeight = window.innerHeight;
            
            // Tính toán chiều cao còn lại cho table
            // Sử dụng actualFooterHeight đã được đo thực tế
            const usedHeight = headerHeight + filterHeight + actionHeight + paginationHeight + actualFooterHeight + padding;
            const availableHeight = viewportHeight - usedHeight;
            
            // Áp dụng min/max constraints
            let calculatedHeight = Math.max(minHeight, availableHeight);
            if (maxHeight !== null) {
                calculatedHeight = Math.min(maxHeight, calculatedHeight);
            }
            
            setTableHeight(calculatedHeight);
        };

        // Tính toán lần đầu
        calculateHeight();

        // Lắng nghe sự kiện resize
        window.addEventListener('resize', calculateHeight);

        // Cleanup
        return () => {
            window.removeEventListener('resize', calculateHeight);
        };
    }, [headerHeight, filterHeight, actionHeight, paginationHeight, actualFooterHeight, showFooter, padding, minHeight, maxHeight]);

    return tableHeight;
};

export default useDynamicTableHeight;
