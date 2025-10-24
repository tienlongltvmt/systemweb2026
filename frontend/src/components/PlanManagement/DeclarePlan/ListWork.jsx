import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography } from '@material-ui/core';
import ReactDOM from 'react-dom';
import getIconByType from '@helpers/DisplayIconByType';
import { icons } from '@assets/index';
import ButtonIconText from '@commons/Button/ButtomIconText';
import InputSearchOutline from '@commons/InputSearchOutline';
import useDynamicTaskListHeight from '@hook/useDynamicTaskListHeight';
import { useSelector } from 'react-redux';
import { PATH_ROUTE } from '@constants/pathRoute';
import { PAGE_ROOT } from '../constant';
import { useHistory } from 'react-router-dom';

export default function ListWork(props) {
    const { getWorkList, componentType, id, isReadOnly } = props;
    const history = useHistory();

    const workListStore = useSelector((state) => state?.planList?.workList);
    const [openDropdown, setOpenDropdown] = useState(null);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
    const dropdownRef = useRef(null);
    const [searchText, setSearchText] = useState('');
    const [compensatedHeight, setCompensatedHeight] = useState(0);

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

    // Cập nhật chiều cao khi dynamicListHeight thay đổi hoặc window resize
    useEffect(() => {
        const updateHeight = () => {
            setCompensatedHeight(getZoomCompensatedHeight());
        };

        updateHeight();
        window.addEventListener('resize', updateHeight);
        
        return () => window.removeEventListener('resize', updateHeight);
    }, [dynamicListHeight]);

    const handleSearch = () => {
        getWorkList(searchText);
    };

    const onAddWork = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const top = rect.bottom + window.scrollY + 8;
        const left = rect.left + window.scrollX;

        setDropdownPosition({ top, left });
        setOpenDropdown((prev) => !prev);
    };

    // focus ra ngoài ẩn DropdownPortal
    useEffect(() => {
        if (!openDropdown) return;

        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpenDropdown(false);
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setOpenDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [openDropdown]);

    const DropdownPortal = ({ isOpen, position, children }) => {
        if (!isOpen) return null;
        if (typeof document === 'undefined' || !document.body) return null;

        return ReactDOM.createPortal(
            <Box
                ref={dropdownRef}
                style={{
                    position: 'absolute',
                    top: position.top,
                    left: position.left,
                    zIndex: 1000,
                }}
            >
                {children}
            </Box>,
            document.body
        );
    };

    const handleAddWork = (route) => {
        history.push({
            pathname: route,
            search: `?idPlanConfig=${id}`,
            state: {
                componentType,
                pageRoot: PAGE_ROOT.PLAN,
                planId: id,
            },
        });
    };

    return (
        <>
            <Box
                className='list-work'
                onDragOver={(e) => e.preventDefault()}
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
                <Box className='header-action'>
                    <InputSearchOutline
                        value={searchText}
                        setValue={setSearchText}
                        handleSearch={handleSearch}
                        placeholder='Công việc'
                    />

                    <ButtonIconText
                        iconSvg={icons.iconPlusBlue}
                        style={{
                            alignTtems: 'center',
                            width: '146px',
                            height: 'unset',
                            padding: '7px 12px',
                            background: 'transparent',
                            borderRadius: '50px',
                            border: '1px solid #005FAF',
                        }}
                        styleTitle={{
                            color: '#005FAF',
                            fontSize: '12px',
                            fontWeight: '500',
                            marginLeft: '8px',
                        }}
                        iconStyle={{
                            with: 18,
                            height: 18,
                        }}
                        title='Thêm công việc'
                        className='btn-add-work'
                        onClick={(e) => onAddWork(e)}
                        disabled={isReadOnly}
                    />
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
                    <Typography className='t-col code-work'>
                        <svg
                            width='19'
                            height='19'
                            viewBox='0 0 19 19'
                            fill='none'
                            xmlns='http://www.w3.org/2000/svg'
                        >
                            <path
                                d='M13.3 6.96668L5.7 6.96668M5.7 6.96668L8.3125 4.43335M5.7 6.96668L8.3125 9.50002'
                                stroke='#7C8694'
                                stroke-linecap='round'
                                stroke-linejoin='round'
                            />
                            <path
                                d='M5.7 12.0333L13.3 12.0333M13.3 12.0333L10.6875 9.5M13.3 12.0333L10.6875 14.5667'
                                stroke='#7C8694'
                                stroke-linecap='round'
                                stroke-linejoin='round'
                            />
                        </svg>
                        Mã công việc
                    </Typography>

                    <Typography className='t-col name-work'>Tên công việc</Typography>
                </Box>

                <Box
                    className='display-list'
                    onDragOver={(e) => e.preventDefault()}
                    style={{
                        minHeight: 180,
                        maxHeight: `${compensatedHeight}px`,
                        height: `${compensatedHeight}px`,
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                        flex: 1,
                    }}
                >
                    {workListStore?.length > 0 &&
                        workListStore.map((item, index) => (
                            <Box
                                className='t-row'
                                key={item.id}
                                draggable
                                onDragStart={(e) => {
                                    e.dataTransfer.setData(
                                        'application/json',
                                        JSON.stringify({ source: 'pool', request: item })
                                    );
                                }}
                                onTouchStart={(e) => {
                                    e.preventDefault();
                                    const dragData = JSON.stringify({
                                        source: 'pool',
                                        request: item,
                                    });
                                    e.target.setAttribute('data-drag', dragData);
                                    e.target.style.opacity = '0.5';
                                }}
                                onTouchMove={(e) => {
                                    e.preventDefault();
                                }}
                                onTouchEnd={(e) => {
                                    e.preventDefault();
                                    e.target.style.opacity = '1';
                                }}
                            >
                                <Box className='col-code-work' key={item.id}>
                                    <svg
                                        width='15'
                                        height='22'
                                        viewBox='0 0 15 22'
                                        fill='none'
                                        xmlns='http://www.w3.org/2000/svg'
                                        style={{ cursor: 'move' }}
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

                                    <Typography className='txt-code-work'>
                                        <img
                                            src={getIconByType(item?.type)}
                                            alt={item?.type || '#'}
                                        />
                                        {item.name}
                                    </Typography>
                                </Box>

                                <span className='dot'></span>

                                <Typography
                                    className='txt-name-work'
                                    style={{ wordBreak: 'break-all' }}
                                >
                                    {item.name_request}
                                </Typography>
                            </Box>
                        ))}
                </Box>
            </Box>

            {/* Dropdown Portal - render ra ngoài DOM tree */}
            <DropdownPortal isOpen={!!openDropdown} position={dropdownPosition}>
                {openDropdown && (
                    <Box
                        style={{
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

                        <ButtonIconText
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
                        />
                    </Box>
                )}
            </DropdownPortal>
        </>
    );
}
