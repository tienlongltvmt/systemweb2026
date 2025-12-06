import React from 'react';
import { Box } from '@material-ui/core';
import { useHistory } from 'react-router-dom';
import { generateClamp } from './constant';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useDispatch } from 'react-redux';
import { setRequestAssignState } from '@actions/requestAssign';

const AddTaskMenu = ({ anchorEl, taskId, onClose, onSelect, state, mode, id }) => {
    const history = useHistory();
    const dispatch = useDispatch();
    if (!anchorEl) return null;

    const rect = anchorEl.getBoundingClientRect();

    const menuItems = [
        {
            id: '1',
            label: 'Tờ trình',
            icon: (
                <svg width='24' height='24' viewBox='0 0 24 24' fill='none'>
                    <rect x='4' y='4' width='16' height='16' rx='2' stroke='#151515' strokeWidth='1.5'/>
                    <path d='M10.4 4.8H18.4' stroke='#151515' strokeWidth='1.5'/>
                </svg>
            )
        },
        {
            id: '2',
            label: 'Giao việc',
            icon: (
                <svg width='24' height='24' viewBox='0 0 24 24' fill='none'>
                    <rect x='4' y='4' width='16' height='16' rx='5' stroke='#151515' strokeWidth='1.5'/>
                    <rect x='7.2' y='8' width='3.2' height='2.4' stroke='#151515' strokeWidth='1.5'/>
                    <rect x='7.2' y='13.6' width='3.2' height='2.4' stroke='#151515' strokeWidth='1.5'/>
                </svg>
            )
        },
        {
            id: '3',
            label: 'Dịch vụ nội bộ',
            icon: (
                <svg width='24' height='24' viewBox='0 0 24 24' fill='none'>
                    <rect x='4.46' y='4' width='15.09' height='16' rx='2' stroke='#151515' strokeWidth='1.5'/>
                    <circle cx='12' cy='12' r='2.4' stroke='#151515' strokeWidth='1.5'/>
                </svg>
            )
        }
    ];

    return (
        <>
            <Box
                onClick={onClose}
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 999
                }}
            />
            <Box
                style={{
                    position: 'fixed',
                    top: rect.bottom + 8,
                    left: rect.left,
                    width: generateClamp(375),
                    padding: generateClamp(16),
                    background: 'white',
                    boxShadow: '0px 12px 60px rgba(0, 0, 0, 0.10)',
                    borderRadius: '20px',
                    zIndex: 1000
                }}
            >
                <Box style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                    {menuItems.map((item) => (
                        <Box
                            key={item.id}
                            onClick={() => {
                                const requestAssignState =
                                    { ...state, mode, id, pageRoot: 'create-request-assign', taskId: id };
                                dispatch(setRequestAssignState(requestAssignState));
                                if (item.id === '1') {
                                    history.push(`${PATH_ROUTE.requestAssignCreateNewCms}?taskId=${taskId}`);
                                } else if (item.id === '2') {
                                    history.push(`${PATH_ROUTE.requestAssignCreateNewTask}?taskId=${taskId}`);
                                } else {
                                    history.push(`${PATH_ROUTE.requestAssignCreateNewService}?taskId=${taskId}`);
                                }
                                onSelect(item.id);
                                onClose();
                            }}
                            style={{
                                padding: generateClamp(10),
                                display: 'flex',
                                alignItems: 'center',
                                gap: generateClamp(10),
                                cursor: 'pointer',
                                borderRadius: '8px',
                                transition: 'background 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = '#F2F6FA'}
                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                            {item.icon}
                            <Box style={{ fontSize: generateClamp(16), color: '#151515' }}>
                                {item.label}
                            </Box>
                        </Box>
                    ))}
                </Box>
            </Box>
        </>
    );
};

export default AddTaskMenu;
