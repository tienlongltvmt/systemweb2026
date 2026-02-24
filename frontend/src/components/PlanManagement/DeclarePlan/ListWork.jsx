/**
 * ListWork Component - Danh sách công việc có thể kéo sang Mainleft
 * 
 * Props:
 * - movedRequestIds: Set<id> - IDs đã kéo sang Mainleft (để ẩn)
 * - onDropToPool: Function - Handler khi kéo draft items từ Mainleft về
 * - draftRequests: Object - Draft requests ở Mainleft (để check)
 * 
 * Chức năng:
 * 1. Hiển thị danh sách tasks từ API (workListStore)
 * 2. Filter ẩn tasks đã kéo sang (movedRequestIds)
 * 3. Hỗ trợ cấu trúc cha-con với chevron
 * 4. Khi kéo task con → pass parentRequest để tạo cấu trúc ở Mainleft
 * 5. Accept drop từ Mainleft để hiển thị lại task
 * 
 * Filter logic:
 * - Ẩn task nếu ID trong movedRequestIds
 * - Ẩn parent nếu tất cả children đã moved
 * - Giữ parent nếu còn children (để hiển thị children còn lại)
 */

import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography } from '@material-ui/core';                
import getIconByType from '@helpers/DisplayIconByType';
import { icons } from '@assets/index';
import ButtonIconText from '@commons/Button/ButtomIconText';
import InputSearchOutline from '@commons/InputSearchOutline';
import useDynamicTaskListHeight from '@hook/useDynamicTaskListHeight';
import { useSelector } from 'react-redux';
import { PATH_ROUTE } from '@constants/pathRoute';
import { PAGE_ROOT, COMPONENT_TYPE } from '../constant';
import { useHistory } from 'react-router-dom';
import moment from 'moment';
import CommonDialog from '@newCommon/Dialog';
import useToggle from '@newCommon/useToggle';
import { MdUnfoldMore, MdUnfoldLess } from 'react-icons/md';
import CustomizePagination from '@commons/CustomizePagination';

export default function ListWork(props) {
    const {
        getWorkList,
        workListPageSize = 20,
        resetPageToOneKey,
        componentType,
        id,
        isReadOnly,
        movedRequestIds = new Set(),
        onDropToPool,
        draftRequests = {},
        planTimeFromQuery, // Format: "MM/YYYY"
        returnedToPool = [], // Items được kéo từ Mainleft về
        selectedMonthItemId, // ID của mục tiêu cấp 2 đang được chọn
        hasManualDragAction = false, // Flag để track xem có hành động kéo thả THỦ CÔNG chưa
        selectedObjMonthItems = null // Thông tin obj_month_items của mục tiêu cấp 2 đang chọn (bao gồm type_id, service_id)
    } = props;
    const history = useHistory();

    const workListStore = useSelector((state) => state?.planList?.workList);
    const workListPagination = useSelector(
        (state) => state?.planList?.workListPagination || { page: 1, limit: workListPageSize, total: 0 }
    );
    const detailData = useSelector((state) => state?.planList?.detailData);
    const [openDropdown, setOpenDropdown] = useState(false);
    const dropdownRef = useRef(null);
    const buttonContainerRef = useRef(null);
    const [searchText, setSearchText] = useState('');
    const [expandedItems, setExpandedItems] = useState({});
    const [isAllExpanded, setIsAllExpanded] = useState(true); // Track trạng thái expand all
    const [openWarningDialog, setOpenWarningDialog] = useToggle(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [listWorkMaxHeight, setListWorkMaxHeight] = useState(520);

    useEffect(() => {
        const calculateMaxHeight = () => {
            const headerPageEl = document.querySelector('.header-page');
            const headerPageHeight = headerPageEl 
                ? headerPageEl.getBoundingClientRect().height
                : 0;
            
            const headerAreaEl = document.querySelector('.header-area');
            const headerAreaHeight = headerAreaEl 
                ? headerAreaEl.getBoundingClientRect().height
                : 0;

            const wrapBottomEl = document.querySelector('.wrap-bottom');
            const wrapBottomHeight = wrapBottomEl
                ? wrapBottomEl.getBoundingClientRect().height
                : 0;
            
            const viewportHeightPx = window.innerHeight;
            const totalOffset = headerPageHeight + headerAreaHeight + wrapBottomHeight;
            const calculatedMaxHeight = viewportHeightPx - totalOffset - 150;
            setListWorkMaxHeight(calculatedMaxHeight < 350 ? 400 : calculatedMaxHeight);
        };

        const timeoutId = setTimeout(calculateMaxHeight, 0);
        window.addEventListener('resize', calculateMaxHeight);
        
        const headerPageEl = document.querySelector('.header-page');
        const headerAreaEl = document.querySelector('.header-area');
        const wrapBottomEl = document.querySelector('.wrap-bottom');
        
        const resizeObserver = new ResizeObserver(() => {
            calculateMaxHeight();
        });
        
        if (headerPageEl) resizeObserver.observe(headerPageEl);
        if (headerAreaEl) resizeObserver.observe(headerAreaEl);
        if (wrapBottomEl) resizeObserver.observe(wrapBottomEl);
        
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculateMaxHeight);
            resizeObserver.disconnect();
        };
    }, []);
    // Map để track page gốc của mỗi item: { itemId: originalPage }
    const itemPageMapRef = useRef(new Map());
    // Set IDs đã có trong returnedToPool lần trước (để chỉ navigate theo item mới kéo về, không bị ép về page 1)
    const prevReturnedIdsRef = useRef(new Set());
    // Helper: Lấy tất cả IDs của items có children (đệ quy)
    const getAllItemIdsWithChildren = React.useCallback((items) => {
        const ids = {};
        if (!items || !Array.isArray(items)) return ids;
        
        items.forEach(item => {
            if (item.children && Array.isArray(item.children) && item.children.length > 0) {
                ids[item.id] = true;
                // Đệ quy cho children
                const childIds = getAllItemIdsWithChildren(item.children);
                Object.assign(ids, childIds);
            }
        });
        return ids;
    }, []);

    // Tự động mở tất cả items có children
    // Expand dựa trên cả workListStore gốc và filteredWorkList để đảm bảo tất cả items có children đều được expand
    useEffect(() => {
        // Expand từ workListStore gốc (trước khi filter)
        const sourceList = workListStore || [];
        let allIds = {};
        
        if (sourceList.length > 0) {
            const sourceIds = getAllItemIdsWithChildren(sourceList);
            allIds = { ...allIds, ...sourceIds };
        }
        
        // Expand từ filteredWorkList (sau khi filter) để đảm bảo items còn lại cũng được expand
        // Lưu ý: filteredWorkList có thể rất dài, nhưng chỉ cần expand items có children
        if (filteredWorkList && filteredWorkList.length > 0) {
            const filteredIds = getAllItemIdsWithChildren(filteredWorkList);
            allIds = { ...allIds, ...filteredIds };
        }
        
        // Expand từ returnedToPool (items được kéo về từ Mainleft)
        if (returnedToPool && Array.isArray(returnedToPool) && returnedToPool.length > 0) {
            const returnedIds = getAllItemIdsWithChildren(returnedToPool);
            allIds = { ...allIds, ...returnedIds };
        }
        
        if (Object.keys(allIds).length > 0) {
            // Merge với expandedItems hiện tại để giữ lại state của user (nếu có)
            // Nhưng đảm bảo tất cả items có children sẽ được expand
            setExpandedItems(prev => ({
                ...prev,
                ...allIds
            }));
        }
    }, [workListStore, filteredWorkList, returnedToPool, getAllItemIdsWithChildren]);

    /**
     * Tự động mở dropdown của parent khi drop child về ListWork
     * @param {number} parentId - ID của parent cần expand
     */
    const autoExpandParent = (parentId) => {
        setExpandedItems(prev => ({
            ...prev,
            [parentId]: true
        }));
    };

    /**
     * Filter workList để ẩn các items đã kéo sang Mainleft
     * Logic:
     * - Ẩn items có ID trong movedRequestIds
     * - Ẩn parent nếu tất cả children đã moved
     * - Giữ parent nếu còn children chưa moved (để hiển thị children còn lại)
     * - Sort: Tasks trong kỳ lập kế hoạch lên đầu
     */
    const filteredWorkList = React.useMemo(() => {
        // Merge workListStore với returnedToPool
        let mergedWorkList = [...(workListStore || [])];

        // Track page gốc của các items trong workListStore hiện tại
        mergedWorkList.forEach(item => {
            const trackItemPage = (item, page) => {
                if (!itemPageMapRef.current.has(item.id)) {
                    itemPageMapRef.current.set(item.id, page);
                }
                if (item.children && Array.isArray(item.children)) {
                    item.children.forEach(child => trackItemPage(child, page));
                }
            };
            trackItemPage(item, currentPage);
        });

        // Helper: Tìm item trong list (đệ quy)
        const findItem = (items, itemId) => {
            for (const item of items) {
                if (item.id === itemId) return item;
                if (item.children) {
                    const found = findItem(item.children, itemId);
                    if (found) return found;
                }
            }
            return null;
        };

        // Helper: Merge children vào parent (không mutate)
        const mergeChildrenIntoParent = (parent, newChildren) => {
            if (!newChildren || newChildren.length === 0) return parent;

            const existingChildren = parent.children || [];
            const existingChildIds = new Set(existingChildren.map(c => c.id));
            const mergedChildren = [...existingChildren];

            newChildren.forEach(child => {
                if (!existingChildIds.has(child.id)) {
                    mergedChildren.push(child);
                    existingChildIds.add(child.id);
                }
            });

            return {
                ...parent,
                children: mergedChildren
            };
        };

        // Helper: Update item trong list (đệ quy, không mutate)
        const updateItemInList = (items, itemId, updater) => {
            return items.map(item => {
                if (item.id === itemId) {
                    return updater(item);
                }
                if (item.children) {
                    return {
                        ...item,
                        children: updateItemInList(item.children, itemId, updater)
                    };
                }
                return item;
            });
        };

        // Helper: Lấy page gốc của item (và cây con) - page nhỏ nhất trong cây
        const getOriginalPageOfItem = (item) => {
            const selfPage = item._originalPage || itemPageMapRef.current.get(item.id);
            if (!item.children || item.children.length === 0) return selfPage;
            let minPage = selfPage;
            item.children.forEach(child => {
                const childPage = getOriginalPageOfItem(child);
                if (childPage != null && (minPage == null || childPage < minPage)) minPage = childPage;
            });
            return minPage;
        };

        // Merge items từ returnedToPool CHỈ khi item thuộc đúng page hiện tại
        // (công việc của page 1 không được hiển thị khi đang xem page 2)
        if (returnedToPool && Array.isArray(returnedToPool)) {
            returnedToPool.forEach(returnedItem => {
                // Helper: Track page gốc của item và children đệ quy
                const trackItemPageRecursive = (item, page) => {
                    const originalPage = item._originalPage || page;
                    if (!itemPageMapRef.current.has(item.id)) {
                        itemPageMapRef.current.set(item.id, originalPage);
                    }
                    if (item.children && Array.isArray(item.children)) {
                        item.children.forEach(child => trackItemPageRecursive(child, originalPage));
                    }
                };

                trackItemPageRecursive(returnedItem, currentPage);

                // Chỉ merge vào danh sách nếu item thuộc đúng page hiện tại
                const itemOriginalPage = getOriginalPageOfItem(returnedItem);
                if (itemOriginalPage != null && itemOriginalPage !== currentPage) {
                    return; // Bỏ qua: item thuộc page khác, không hiển thị ở page này
                }

                // Tìm item trong mergedWorkList (đệ quy)
                const existingItem = findItem(mergedWorkList, returnedItem.id);

                if (existingItem) {
                    // Item đã có → merge children nếu có
                    if (returnedItem.children && returnedItem.children.length > 0) {
                        mergedWorkList = updateItemInList(
                            mergedWorkList,
                            returnedItem.id,
                            (item) => mergeChildrenIntoParent(item, returnedItem.children)
                        );
                    }
                } else {
                    // Item chưa có → thêm mới
                    mergedWorkList = [...mergedWorkList, returnedItem];
                }
            });
        }

        if (!mergedWorkList || !Array.isArray(mergedWorkList)) return mergedWorkList;

        /**
         * Filter requests để ẩn các task đã kéo sang Mainleft
         * Logic xử lý parent-child:
         * 1. Task con bị moved → ẩn task con
         * 2. Task cha bị moved nhưng còn con chưa moved → giữ cha để hiển thị con
         * 3. Task cha bị moved và hết con → ẩn cha
         * 4. Task cha không moved nhưng hết con (do con bị moved hết) → ẩn cha
         */
        const filterRequests = (requests) => {
            return requests.map(request => {
                const clonedRequest = { ...request };
                const hadChildren = Boolean(clonedRequest.children?.length);

                // Đệ quy filter children trước
                if (hadChildren) {
                    clonedRequest.children = filterRequests(clonedRequest.children)
                        .filter(child => !movedRequestIds.has(child.id));
                }

                return { ...clonedRequest, hadChildren };
            }).filter(request => {
                const isRequestMoved = movedRequestIds.has(request.id);
                const hasRemainingChildren = request.children?.length > 0;
                
                // Case 1: Task bị moved + còn children → giữ để hiển thị children
                if (isRequestMoved && hasRemainingChildren) return true;
                
                // Case 2: Task bị moved + hết children → ẩn
                if (isRequestMoved) return false;
                
                // Case 3: Task không moved + có children ban đầu + giờ hết children → ẩn
                if (request.hadChildren && !hasRemainingChildren) return false;

                // Case 4: Các trường hợp khác → hiển thị
                return true;
            });
        };

        const filtered = filterRequests(mergedWorkList);

        // Sort: Tasks trong kỳ lập kế hoạch lên đầu
        const planStartDate = detailData?.monthly_period_id?.start_date; // bắt đầu kỳ kế hoạch(2027-01-01)
        const planEndDate = detailData?.monthly_period_id?.to_date; // kết thúc kỳ kế hoạch(2027-01-31)

        if (planStartDate && planEndDate) {
            const start = moment(planStartDate).startOf('day');
            const end = moment(planEndDate).endOf('day');
            const now = moment();

            filtered.sort((a, b) => {
                const aDeadline = a.deadline_date ? moment(a.deadline_date) : null;
                const bDeadline = b.deadline_date ? moment(b.deadline_date) : null;

                // Không có deadline → luôn xuống cuối
                if (!aDeadline && !bDeadline) return 0;
                if (!aDeadline) return 1;
                if (!bDeadline) return -1;

                // Kiểm tra nếu một trong hai deadline là null
                if (!aDeadline || !bDeadline) {
                    return aDeadline ? -1 : 1; // Nếu a có deadline còn b không thì a lên trước
                }

                const aInPlanPeriod = aDeadline && aDeadline.isBetween(start, end, null, '[]');
                const bInPlanPeriod = bDeadline && bDeadline.isBetween(start, end, null, '[]');

                // Nếu cả hai đều nằm trong Kỳ kế hoạch
                if (aInPlanPeriod && bInPlanPeriod) {
                    return aDeadline.diff(bDeadline); // Sắp xếp theo deadline_date
                }
                // Nếu a nằm trong Kỳ kế hoạch còn b thì không
                if (aInPlanPeriod && !bInPlanPeriod) return -1;
                // Nếu b nằm trong Kỳ kế hoạch còn a thì không
                if (!aInPlanPeriod && bInPlanPeriod) return 1;

                // Sắp xếp tất cả các công việc ở ngoài Kỳ kế hoạch theo ngày hiện tại
                const aYearDifference = Math.abs(aDeadline.year() - now.year());
                const bYearDifference = Math.abs(bDeadline.year() - now.year());

                return aYearDifference - bYearDifference; // Sắp xếp theo năm gần nhất với ngày hiện tại.
            });
        }

        return filtered;
    }, [workListStore, movedRequestIds, detailData?.monthly_period_id, returnedToPool, currentPage]);

    // Server-side pagination: API đã trả về đúng 20 items của page hiện tại
    // Không cần slice thêm, dùng trực tiếp filteredWorkList

    const dynamicListHeight = useDynamicTaskListHeight({
        headerHeight: 100, // header chung
        pageTitleHeight: 146, // phần Header page
        searchHeight: 128, // header-action + note + head table
        footerHeight: 101, // zone-bottom
        showFooter: true,
        padding: 20, // Giảm padding để chiếm nhiều không gian hơn
        minHeight: 200,
    });

    // Tính toán chiều cao với zoom compensation
    const getZoomCompensatedHeight = () => {
        const baseWidth = 1920;
        const currentWidth = window.innerWidth;
        const scale = Math.min(currentWidth / baseWidth, 1);

        // Tăng chiều cao để bù trừ cho hiệu ứng zoom
        const compensationFactor = 1 / scale;
        return Math.round(dynamicListHeight * compensationFactor);
    };

    const handleSearch = () => {
        setCurrentPage(1);
        itemPageMapRef.current.clear(); // Clear page map khi search mới
        getWorkList(searchText, 1, workListPageSize);
    };

    /**
     * Xử lý thay đổi trang pagination (server-side pagination)
     * Mỗi lần chuyển trang sẽ gọi API lại với page mới
     */
    const handleChangePagination = (key, value) => {
        if (key === 'page') {
            setCurrentPage(value);
            // Gọi API lại với page mới để lấy data của trang đó
            getWorkList(searchText, value, workListPageSize);
        }
    };

    /**
     * Sync currentPage với workListPagination từ Redux
     */
    useEffect(() => {
        if (workListPagination?.page) {
            setCurrentPage(workListPagination.page);
        }
    }, [workListPagination?.page]);

    /**
     * Khi parent báo reset (ví dụ sau khi Lưu) → set currentPage = 1 ngay để pagination active đúng
     */
    useEffect(() => {
        if (resetPageToOneKey != null && resetPageToOneKey > 0) {
            setCurrentPage(1);
        }
    }, [resetPageToOneKey]);

    /**
     * Khi items được trả về từ Mainleft (returnedToPool),
     * tự động chuyển về đúng page gốc của item VỪA KÉO VỀ (không lấy min toàn bộ pool → tránh bị redirect về page 1)
     */
    useEffect(() => {
        if (!returnedToPool || !Array.isArray(returnedToPool) || returnedToPool.length === 0) {
            prevReturnedIdsRef.current = new Set();
            return;
        }

        // Helper: Lấy tất cả IDs từ item và children đệ quy
        const getAllItemIds = (item) => {
            const ids = [item.id];
            if (item.children && Array.isArray(item.children)) {
                item.children.forEach(child => {
                    ids.push(...getAllItemIds(child));
                });
            }
            return ids;
        };

        const currentIds = new Set();
        returnedToPool.forEach(item => {
            getAllItemIds(item).forEach(id => currentIds.add(id));
        });
        const prevIds = prevReturnedIdsRef.current;
        const newIds = new Set([...currentIds].filter(id => !prevIds.has(id)));
        prevReturnedIdsRef.current = currentIds;

        // Chỉ tính targetPage từ item MỚI vừa kéo về (có id trong newIds)
        const findItemInReturned = (items, id) => {
            for (const it of items) {
                if (it.id === id) return it;
                if (it.children) {
                    const found = findItemInReturned(it.children, id);
                    if (found) return found;
                }
            }
            return null;
        };

        let targetPage = null;
        newIds.forEach(itemId => {
            const foundItem = findItemInReturned(returnedToPool, itemId);
            const originalPage = foundItem?._originalPage || itemPageMapRef.current.get(itemId);
            if (originalPage != null && (targetPage === null || originalPage < targetPage)) {
                targetPage = originalPage;
            }
        });

        if (targetPage !== null && targetPage !== currentPage) {
            setCurrentPage(targetPage);
            getWorkList(searchText, targetPage, workListPageSize);
        }
    }, [returnedToPool]);

    const onAddWork = (e) => {
        e?.stopPropagation();
        setOpenDropdown((prev) => !prev);
    };

    // focus ra ngoài ẩn dropdown
    useEffect(() => {
        if (!openDropdown) return;

        const handleClickOutside = (e) => {
            // Không đóng nếu click vào button container hoặc dropdown
            if (
                buttonContainerRef.current?.contains(e.target) ||
                dropdownRef.current?.contains(e.target)
            ) {
                return;
            }
            setOpenDropdown(false);
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setOpenDropdown(false);
            }
        };

        // Dùng setTimeout để tránh xung đột với click event của button
        // Event listener sẽ được add sau khi click event của button đã xử lý xong
        const timeoutId = setTimeout(() => {
            document.addEventListener('mousedown', handleClickOutside, true);
            document.addEventListener('keydown', handleKeyDown);
        }, 0);

        return () => {
            clearTimeout(timeoutId);
            document.removeEventListener('mousedown', handleClickOutside, true);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [openDropdown]);


    /**
     * Kiểm tra xem có công việc đã kéo THỦ CÔNG từ ListWork sang mục tiêu nhưng chưa lưu không
     * CHỈ hiển thị dialog khi có hành động kéo thả THỦ CÔNG chưa lưu
     * 
     * Logic:
     * - CHỈ cảnh báo khi có flag hasManualDragAction = true (có hành động kéo thả thủ công)
     * - Không cảnh báo nếu chỉ có auto-drag (tự động sau khi tạo công việc mới)
     * - Khi tạo công việc mới từ "Thêm công việc" → auto-drag (không set hasManualDragAction)
     *   → auto-save thành công → draftRequests được clear → không có thông báo
     * 
     * @returns {boolean} true nếu có công việc đã kéo thả THỦ CÔNG chưa lưu
     */
    const hasDraftRequests = () => {
        // CHỈ cảnh báo khi có hành động kéo thả THỦ CÔNG (hasManualDragAction = true)
        // Và có draft requests chưa lưu
        if (!hasManualDragAction) return false;
        
        if (!draftRequests || typeof draftRequests !== 'object') return false;
        
        // Helper: Đếm số lượng requests (bao gồm cả children đệ quy)
        const countRequests = (requests) => {
            if (!Array.isArray(requests) || requests.length === 0) return 0;
            
            let count = 0;
            requests.forEach(request => {
                count++; // Đếm chính request này
                // Đếm children đệ quy
                if (request.children && Array.isArray(request.children) && request.children.length > 0) {
                    count += countRequests(request.children);
                }
            });
            return count;
        };
        
        // Kiểm tra xem có ít nhất 1 monthItemId có requests không
        return Object.keys(draftRequests).some(monthItemId => {
            const monthRequests = draftRequests[monthItemId];
            if (!Array.isArray(monthRequests) || monthRequests.length === 0) return false;
            
            // Return true nếu có ít nhất 1 request (bao gồm cả children)
            return countRequests(monthRequests) > 0;
        });
    };

    const handleAddWork = (route) => {
        // Chỉ kiểm tra ở CREATE và EDIT mode
        const isCreateOrEditMode = [COMPONENT_TYPE.CREATE, COMPONENT_TYPE.EDIT].includes(componentType);
        
        // Kiểm tra nếu có draftRequests (có công việc đã kéo thả chưa lưu)
        if (isCreateOrEditMode && hasDraftRequests()) {
            // Chỉ hiển thị dialog cảnh báo, không navigate
            setOpenWarningDialog();
            return;
        }
        
        // Không có draftRequests hoặc không phải CREATE/EDIT mode → navigate ngay
        navigateToAddWork(route);
    };

    /**
     * Navigate đến màn hình thêm công việc
     * @param {string} route - Route cần navigate
     */
    const navigateToAddWork = (route) => {
        // Tạo query string với idPlanConfig và targetId (nếu có)
        const searchParams = new URLSearchParams();
        if (id) {
            searchParams.set('idPlanConfig', id);
        }
        if (selectedMonthItemId) {
            searchParams.set('targetId', selectedMonthItemId);
        }
        
        // Truyền type_id và service_id từ selectedObjMonthItems (nếu có)
        if (selectedObjMonthItems?.type_id?.id) {
            searchParams.set('typeId', selectedObjMonthItems.type_id.id);
        }
        if (selectedObjMonthItems?.type_id?.name) {
            searchParams.set('typeName', selectedObjMonthItems.type_id.name);
        }
        if (selectedObjMonthItems?.type_id?.code) {
            searchParams.set('typeCode', selectedObjMonthItems.type_id.code);
        }
        if (selectedObjMonthItems?.service_id?.id) {
            searchParams.set('serviceId', selectedObjMonthItems.service_id.id);
        }
        if (selectedObjMonthItems?.service_id?.name) {
            searchParams.set('serviceName', selectedObjMonthItems.service_id.name);
        }
        if (selectedObjMonthItems?.service_id?.code) {
            searchParams.set('serviceCode', selectedObjMonthItems.service_id.code);
        }

        // Lấy query params ban đầu từ URL hiện tại (để redirect về sau)
        const currentSearchParams = new URLSearchParams(window.location.search);
        const originalQueryParams = {};
        currentSearchParams.forEach((value, key) => {
            originalQueryParams[key] = value;
        });
        const backLocation = {
            pathname: window.location.pathname,
            search: window.location.search,
            state: {
                componentType,
                pageRoot: PAGE_ROOT.PLAN,
                planId: id,
            },
        };

        history.push({
            pathname: route,
            search: searchParams.toString(),
            state: {
                componentType,
                pageRoot: PAGE_ROOT.PLAN,
                planId: id,
                backLocation,
                originalQueryParams: Object.keys(originalQueryParams).length > 0 ? originalQueryParams : null, // Lưu query params ban đầu
            },
        });
    };


    /**
     * Navigate sang màn tạo sub-request
     * @param {number} requestId - ID của request cha
     */
    const handleCreateSubRequest = (requestId) => {
        // Chỉ kiểm tra ở CREATE và EDIT mode
        const isCreateOrEditMode = [COMPONENT_TYPE.CREATE, COMPONENT_TYPE.EDIT].includes(componentType);
        
        // Kiểm tra nếu có draftRequests (có công việc đã kéo thả chưa lưu)
        if (isCreateOrEditMode && hasDraftRequests()) {
            // Chỉ hiển thị dialog cảnh báo, không navigate
            setOpenWarningDialog();
            return;
        }
        // Lấy thông tin period từ detailData
        const yearlyPeriodId = detailData?.yearly_period_id?.id;
        const yearlyPeriodName = detailData?.yearly_period_id?.description;
        const monthlyPeriodId = detailData?.monthly_period_id?.id;
        const monthlyPeriodName = detailData?.monthly_period_id?.description;
        
        // Tạo query string
        const searchParams = new URLSearchParams();
        if (yearlyPeriodId) searchParams.append('yearlyPeriodId', yearlyPeriodId);
        if (yearlyPeriodName) searchParams.append('yearlyPeriodName', yearlyPeriodName);
        if (monthlyPeriodId) searchParams.append('monthlyPeriodId', monthlyPeriodId);
        if (monthlyPeriodName) searchParams.append('monthlyPeriodName', monthlyPeriodName);
        
        const queryString = searchParams.toString();
        
        // Không có draftRequests hoặc không phải CREATE/EDIT mode → navigate ngay
        history.push({
            pathname: `${PATH_ROUTE.createSubrequest}/${requestId}`,
            search: queryString ? `?${queryString}` : '',
            state: {
                componentType,
                pageRoot: PAGE_ROOT.PLAN,
                planId: id,
                backUrl: window.location.pathname + window.location.search,
            },
        });
    };

    /**
     * Mở màn hình detail công việc trong tab mới
     * @param {number} requestId - ID của công việc cần xem detail
     */
    const handleNavigateToDetail = (requestId) => {
        if (!requestId) return;
        
        // Chỉ kiểm tra ở CREATE và EDIT mode
        const isCreateOrEditMode = [COMPONENT_TYPE.CREATE, COMPONENT_TYPE.EDIT].includes(componentType);
        
        // Kiểm tra nếu có draftRequests (có công việc đã kéo thả chưa lưu)
        if (isCreateOrEditMode && hasDraftRequests()) {
            // Chỉ hiển thị dialog cảnh báo, không mở tab mới
            setOpenWarningDialog();
            return;
        }
        
        // Không có draftRequests hoặc không phải CREATE/EDIT mode → mở tab mới
        window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${requestId}`, '_blank');
    };

    /**
     * Format date sang DD/MM/YYYY
     * @param {string} date - Date string cần format
     * @returns {string} Date đã format hoặc '-'
     */
    const formatDate = (date) => {
        if (!date) return '-';
        return moment(date).format('DD/MM/YYYY');
    };

    /**
     * Kiểm tra xem deadline_date có nằm trong kỳ lập kế hoạch không
     * @param {string} deadlineDate - Ngày hoàn thành
     * @returns {boolean} True nếu deadline nằm trong [start_date, to_date]
     */
    const isInPlanPeriod = (deadlineDate) => {
        if (!deadlineDate) return false;

        const deadline = moment(deadlineDate);

        // Lấy start_date và to_date từ detailData
        const planStartDate = detailData?.monthly_period_id?.start_date;
        const planEndDate = detailData?.monthly_period_id?.to_date;

        if (!planStartDate || !planEndDate) return false;

        const start = moment(planStartDate).startOf('day');
        const end = moment(planEndDate).endOf('day');

        // Check deadline có nằm trong khoảng [start, end] không
        return deadline.isBetween(start, end, null, '[]');
    };

    /**
     * Toggle mở/đóng dropdown của task cha
     */
    const toggleExpand = (itemId) => {
        setExpandedItems(prev => ({
            ...prev,
            [itemId]: !prev[itemId]
        }));
    };

    /**
     * Mở tất cả các items có children
     * Lưu ý: Expand dựa trên filteredWorkList (tất cả data), không phải paginatedWorkList
     */
    const expandAll = React.useCallback(() => {
        if (!filteredWorkList || !Array.isArray(filteredWorkList)) return;
        
        // Lấy tất cả IDs của items có children từ toàn bộ filteredWorkList
        const allIds = getAllItemIdsWithChildren(filteredWorkList);
        
        if (Object.keys(allIds).length > 0) {
            setExpandedItems(allIds);
            setIsAllExpanded(true);
        }
    }, [filteredWorkList, getAllItemIdsWithChildren]);

    /**
     * Đóng tất cả các items
     */
    const collapseAll = React.useCallback(() => {
        setExpandedItems({});
        setIsAllExpanded(false);
    }, []);

    /**
     * Toggle expand/collapse tất cả các cấp
     */
    const toggleExpandAll = () => {
        if (isAllExpanded) {
            collapseAll();
        } else {
            expandAll();
        }
    };

    /**
     * Tạo tooltip text cho tên công việc
     * Format: Tên công việc - Mã công việc - Tên người thực hiện
     */
    const getWorkTooltip = (item) => {
        const parts = [];
        if (item.name_request) parts.push(item.name_request);
        if (item.name) parts.push(item.name);
        if (item?.user_id?.name) parts.push(item.user_id.name);
        return parts.join(' - ');
    };

    /**
     * Render task item đệ quy (cả parent và children)
     * @param {Object} item - Task cần render
     * @param {number} level - Cấp độ (0: root, 1: con, ...)
     * @param {Object} parentItem - Parent task (nếu có)
     * 
     * Drag data bao gồm:
     * - source: 'pool' (từ ListWork)
     * - request: item data
     * - parentRequest: parent info (để tạo cấu trúc cha-con ở Mainleft)
     */
    const renderTaskItem = (item, level = 0, parentItem = null) => {
        const hasChildren = item?.children && item.children.length > 0;
        const isExpanded = expandedItems[item.id];
        const isHighlight = isInPlanPeriod(item.deadline_date);

        return (
            <React.Fragment key={item.id}>
                <Box
                    className='t-row'
                    style={{
                        cursor: isReadOnly ? 'not-allowed' : 'default',
                        backgroundColor: isHighlight ? '#FFEDED' : 'transparent',
                        borderRadius: isHighlight ? '8px' : '0',
                        padding: isHighlight ? '8px 0' : '11px 0',
                        margin: isHighlight ? '2px 0' : '0'
                    }}
                    draggable={!isReadOnly}
                    onDragStart={(e) => {
                        if (isReadOnly) {
                            e.preventDefault();
                            return;
                        }
                        // Lưu page gốc của item khi kéo thả
                        const originalPage = itemPageMapRef.current.get(item.id) || currentPage;
                        const dragData = {
                                source: 'pool',
                                request: {
                                    ...item,
                                    _originalPage: originalPage, // Lưu page gốc vào item
                                },
                                parentRequest: parentItem ? {
                                    ...parentItem,
                                    _originalPage: itemPageMapRef.current.get(parentItem.id) || currentPage,
                                } : null, // Pass parent info với page gốc
                                isNewJobDrag: true // Đánh dấu task được kéo từ ListWork (bên phải)
                        };
                        e.dataTransfer.setData('application/json', JSON.stringify(dragData));
                    }}
                    onTouchStart={(e) => {
                        if (isReadOnly) {
                            e.preventDefault();
                            return;
                        }
                        e.preventDefault();
                        // Lưu page gốc của item khi kéo thả
                        const originalPage = itemPageMapRef.current.get(item.id) || currentPage;
                        const dragData = JSON.stringify({
                            source: 'pool',
                            request: {
                                ...item,
                                _originalPage: originalPage, // Lưu page gốc vào item
                            },
                            parentRequest: parentItem ? {
                                ...parentItem,
                                _originalPage: itemPageMapRef.current.get(parentItem.id) || currentPage,
                            } : null,
                            isNewJobDrag: true // Đánh dấu task được kéo từ ListWork (bên phải)
                        });
                        e.target.setAttribute('data-drag', dragData);
                        e.target.style.opacity = '0.5';
                    }}
                    onTouchMove={(e) => {
                        if (isReadOnly) {
                            e.preventDefault();
                            return;
                        }
                        e.preventDefault();
                    }}
                    onTouchEnd={(e) => {
                        if (isReadOnly) {
                            e.preventDefault();
                            return;
                        }
                        e.preventDefault();
                        e.target.style.opacity = '1';
                    }}
                >
                    <Box style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        flex: 1,
                        minWidth: 0,
                        paddingLeft: level > 0 ? `${level * 12}px` : '0'
                    }}>
                        <svg
                            width='15'
                            height='22'
                            viewBox='0 0 15 22'
                            fill='none'
                            xmlns='http://www.w3.org/2000/svg'
                            style={{ cursor: 'move', flexShrink: 0 }}
                        >
                            <path
                                d='M4.8383 0.52124H4.79762C4.21904 0.52124 3.75 0.990275 3.75 1.56886C3.75 2.14744 4.21904 2.61648 4.79762 2.61648H4.8383C5.41689 2.61648 5.88592 2.14744 5.88592 1.56886C5.88592 0.990275 5.41689 0.52124 4.8383 0.52124Z'
                                fill='#87909C'
                            />
                            <path
                                d='M10.1777 0.52124H10.137C9.55839 0.52124 9.08936 0.990275 9.08936 1.56886C9.08936 2.14744 9.55839 2.61648 10.137 2.61648H10.1777C10.7562 2.61648 11.2253 2.14744 11.2253 1.56886C11.2253 0.990275 10.7562 0.52124 10.1777 0.52124Z'
                                fill='#87909C'
                            />
                            <path
                                d='M4.8383 6.80615H4.79762C4.21904 6.80615 3.75 7.27519 3.75 7.85377C3.75 8.43236 4.21904 8.90139 4.79762 8.90139H4.8383C5.41689 8.90139 5.88592 8.43236 5.88592 7.85377C5.88592 7.27519 5.41689 6.80615 4.8383 6.80615Z'
                                fill='#87909C'
                            />
                            <path
                                d='M10.1777 6.80615H10.137C9.55839 6.80615 9.08936 7.27519 9.08936 7.85377C9.08936 8.43236 9.55839 8.90139 10.137 8.90139H10.1777C10.7562 8.90139 11.2253 8.43236 11.2253 7.85377C11.2253 7.27519 10.7562 6.80615 10.1777 6.80615Z'
                                fill='#87909C'
                            />
                            <path
                                d='M4.8383 13.0911H4.79762C4.21904 13.0911 3.75 13.5601 3.75 14.1387C3.75 14.7173 4.21904 15.1863 4.79762 15.1863H4.8383C5.41689 15.1863 5.88592 14.7173 5.88592 14.1387C5.88592 13.5601 5.41689 13.0911 4.8383 13.0911Z'
                                fill='#87909C'
                            />
                            <path
                                d='M10.1777 13.0911H10.137C9.55839 13.0911 9.08936 13.5601 9.08936 14.1387C9.08936 14.7173 9.55839 15.1863 10.137 15.1863H10.1777C10.7562 15.1863 11.2253 14.7173 11.2253 14.1387C11.2253 13.5601 10.7562 13.0911 10.1777 13.0911Z'
                                fill='#87909C'
                            />
                            <path
                                d='M4.8383 19.376H4.79762C4.21904 19.376 3.75 19.845 3.75 20.4236C3.75 21.0022 4.21904 21.4712 4.79762 21.4712H4.8383C5.41689 21.4712 5.88592 21.0022 5.88592 20.4236C5.88592 19.845 5.41689 19.376 4.8383 19.376Z'
                                fill='#87909C'
                            />
                            <path
                                d='M10.1777 19.376H10.137C9.55839 19.376 9.08936 19.845 9.08936 20.4236C9.08936 21.0022 9.55839 21.4712 10.137 21.4712H10.1777C10.7562 21.4712 11.2253 21.0022 11.2253 20.4236C11.2253 19.845 10.7562 19.376 10.1777 19.376Z'
                                fill='#87909C'
                            />
                        </svg>

                        {hasChildren ? (
                            <svg
                                width='16'
                                height='16'
                                viewBox='0 0 16 16'
                                fill='none'
                                xmlns='http://www.w3.org/2000/svg'
                                style={{
                                    cursor: 'pointer',
                                    transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                                    transition: 'transform 0.2s',
                                    flexShrink: 0
                                }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    toggleExpand(item.id);
                                }}
                            >
                                <path
                                    d='M6 4L10 8L6 12'
                                    stroke='#87909C'
                                    strokeWidth='2'
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                />
                            </svg>
                        ) : (
                            <Box style={{ width: '16px', flexShrink: 0 }} />
                        )}

                        <Typography
                            className='txt-name-work'
                            style={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                cursor: 'pointer',
                                flex: 1,
                                minWidth: 0,
                                color: '#005FAF',
                                textDecoration: 'underline'
                            }}
                            title={getWorkTooltip(item)}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleNavigateToDetail(item.id);
                            }}
                        >
                            {item.name_request}
                        </Typography>
                    </Box>

                    <Box className='t-col status-work'>
                        <Typography className='txt-status-work'>{item?.state?.name}</Typography>
                    </Box>

                    <Box className='t-col process-work'>
                        <Typography className='txt-process-work'>{item?.request_progress}</Typography>
                    </Box>

                    <Box
                        className='txt-complete-date'
                        style={{
                            width: '110px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: level === 0 ? 'space-between' : 'flex-start',
                            flexShrink: 0,
                            alignSelf: 'start'
                        }}
                    >
                        <Typography
                            style={{
                                color: isHighlight ? '#EE0000' : '#677383',
                                fontSize: '12px',
                                lineHeight: '1',
                                display: 'inline-block',
                                fontWeight: isHighlight ? 'bold' : 'normal'
                            }}
                        >
                            {formatDate(item.deadline_date)}
                        </Typography>
                        {/* Dấu + chỉ hiển thị ở cấp 1 (root level) */}
                        {level === 0 && (
                            <Typography
                                style={{
                                    color: '#677383',
                                    fontSize: '16px',
                                    fontWeight: 400,
                                    cursor: 'pointer',
                                    marginRight: '8px'
                                }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleCreateSubRequest(item.id);
                                }}
                            >
                                +
                            </Typography>
                        )}
                    </Box>
                    
                    <Box
                        className='txt-implementer'
                        style={{
                            width: '105px',
                            display: 'flex',
                            flexShrink: 0,
                        }}
                        title={item?.user_id?.name}
                    >
                        <Typography
                            style={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                display: 'inline-block'
                            }}
                        >
                            {item?.user_id?.name}
                        </Typography>
                    </Box>
                </Box>

                {/* Render task con nếu được mở */}
                {hasChildren && isExpanded && item.children.map((childItem) =>
                    renderTaskItem(childItem, level + 1, item)
                )}
            </React.Fragment>
        );
    };

    return (
        <>
            <Box
                className='list-work'
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => onDropToPool && onDropToPool(e, autoExpandParent)}
                onTouchStart={(e) => e.preventDefault()}
                onTouchMove={(e) => e.preventDefault()}
                style={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    flex: 1,
                    minHeight: 0,
                }}
            >
                <Box className='header-action' style={{
                    display: 'flex',
                    gap: '8px',
                    alignItems: 'center'
                }}>
                    <InputSearchOutline
                        value={searchText}
                        setValue={setSearchText}
                        handleSearch={handleSearch}
                        placeholder='Công việc'
                    />


                    <Box ref={buttonContainerRef} style={{ position: 'relative' }}>
                        <ButtonIconText
                            iconSvg={icons.iconPlusBlue}
                            style={{
                                alignItems: 'center',
                                width: 'auto',
                                minWidth: '152px',
                                height: 'unset',
                                padding: '8px 16px',
                                background: 'transparent',
                                borderRadius: '50px',
                                border: '1px solid #005FAF',
                                whiteSpace: 'nowrap'
                            }}
                            styleTitle={{
                                color: '#005FAF',
                                fontSize: '12px',
                                fontWeight: '500',
                                marginLeft: '8px',
                                whiteSpace: 'nowrap'
                            }}
                            iconStyle={{
                                width: 18,
                                height: 18,
                            }}
                            title='Thêm công việc'
                            className='btn-add-work'
                            onClick={() => handleAddWork(PATH_ROUTE.createBusiness)}
                            disabled={isReadOnly}
                        />

                        {/* Dropdown render trực tiếp như phần tử con của button */}
                        {openDropdown && (
                            <Box
                                ref={dropdownRef}
                                style={{
                                    position: 'absolute',
                                    top: '100%',
                                    left: 0,
                                    marginTop: '8px',
                                    zIndex: 1000,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '16px',
                                    backgroundColor: '#fff',
                                    borderRadius: '8px',
                                    boxShadow: '0px 12px 40px 0px #0000001A',
                                    padding: '16px',
                                    minWidth: '160px',
                                }}
                            >
                                {/* <ButtonIconText
                                    onClick={() => handleAddWork(PATH_ROUTE.newCreateProfile)}
                                    iconSvg={icons?.folderWithFiles}
                                    style={{
                                        width: 'unset',
                                        height: 'unset',
                                        padding: '0',
                                        background: 'transparent',
                                    }}
                                    styleTitle={{
                                        color: '#151515',
                                        fontSize: '12px',
                                        fontWeight: '400',
                                    }}
                                    title='Tờ trình'
                                    className='btn-in-dropdown'
                                /> */}
                                <ButtonIconText
                                    onClick={() => handleAddWork(PATH_ROUTE.createBusiness)}
                                    iconSvg={icons?.checklist}
                                    style={{
                                        width: 'unset',
                                        height: 'unset',
                                        padding: '0',
                                        background: 'transparent',
                                    }}
                                    styleTitle={{
                                        color: '#151515',
                                        fontSize: '12px',
                                        fontWeight: '400',
                                    }}
                                    title='Giao việc'
                                    className='btn-in-dropdown'
                                />

                                {/* <ButtonIconText
                                    onClick={() => handleAddWork(PATH_ROUTE.createServices)}
                                    iconSvg={icons?.settings}
                                    style={{
                                        width: 'unset',
                                        height: 'unset',
                                        padding: '0',
                                        background: 'transparent',
                                    }}
                                    styleTitle={{
                                        color: '#151515',
                                        fontSize: '12px',
                                        fontWeight: '400',
                                    }}
                                    title='Dịch vụ nội bộ'
                                    className='btn-in-dropdown'
                                /> */}
                            </Box>
                        )}
                    </Box>
                    {/* Button Expand/Collapse All */}
                    <Box
                      onClick={toggleExpandAll}
                      style={{
                        cursor: 'pointer',
                        padding: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                      title={isAllExpanded ? 'Đóng tất cả' : 'Mở tất cả'}
                    >
                      {isAllExpanded ? (
                        <MdUnfoldLess size={24} color='#005FAF' />
                      ) : (
                        <MdUnfoldMore size={24} color='#005FAF' />
                      )}
                    </Box>
                </Box>

                <Typography
                    style={{
                        color: '#151515',
                        fontSize: '12px',
                        fontStyle: 'italic',
                        marginBottom: 12,
                    }}
                >
                    *Kéo thả công việc vào mục tiêu
                </Typography>

                <Box className='t-head'>
                    <Typography className='t-col name-work'>Tên công việc</Typography>

                    <Typography className='t-col status-work'>Trạng thái</Typography>

                    <Typography className='t-col process-work'>Tiến độ CV(%)</Typography>

                    <Typography className='t-col complete-date' style={{ width: '110px', justifyContent: 'center', whiteSpace: 'nowrap' }}>
                        Ngày hoàn thành
                    </Typography>

                    <Typography className='t-col implementer' style={{}}>
                        Người thực hiện
                    </Typography>
                </Box>

                <Box
                    className='display-list'
                    onDragOver={(e) => e.preventDefault()}
                    style={{
                        minHeight: 180,
                        maxHeight: `${listWorkMaxHeight}px`,
                        height: '100%',
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                        flex: 1,
                    }}
                >
                    {filteredWorkList?.length > 0 &&
                        filteredWorkList.map((item) => renderTaskItem(item, 0))}
                </Box>

                {/* Pagination - dùng CustomizePagination (server-side pagination) */}
                {workListPagination?.total > 0 && (
                    <CustomizePagination
                        limit={workListPagination.limit || workListPageSize}
                        setLimit={null} // Không cho thay đổi page size trong màn này
                        page={currentPage}
                        setPage={(newPage) => handleChangePagination('page', newPage)}
                        total={workListPagination.total}
                        isShowLimit={false} // Ẩn chọn số bản ghi/trang, backend đang fix 20
                        pageSelectMenuPlacement="top" // Dropdown trang mở lên trên để không bị che
                    />
                )}
            </Box>

            {/* Dialog cảnh báo khi có draftRequests */}
            <CommonDialog
                open={openWarningDialog}
                onClose={setOpenWarningDialog}
                nameDialog=''
                title='Thông báo'
                icon={icons?.bigNoti}
                maxWidth='xs'
                paddingTitle='16px 16px 0 16px'
                contentPadding='0 24px 24px 24px'
                actionsPadding='0'
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
            >
                <Box style={{ textAlign: 'center' }}>
                    <Typography
                        style={{
                            color: '#151515',
                            fontSize: '16px',
                            fontWeight: 400,
                            marginBottom: '16px',
                        }}
                    >
                        Bạn cần lưu các thao tác kéo công việc vào mục tiêu đã thực hiện trước khi chuyển sang Màn hình Thêm công việc
                    </Typography>
                </Box>
            </CommonDialog>
        </>
    );
}
