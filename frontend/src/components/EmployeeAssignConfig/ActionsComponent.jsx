import React from 'react';

import { Box } from '@material-ui/core';
import PopupSelectYear from './PopupSelectYear';
import ButtonContainer from '@commons/Button/ButtonContainer';
import useToggle from '@newCommon/useToggle';

export default function ActionsComponent(props) {
    const { handExportExcell, handImportExcel } = props;

    const [openApplyMonth, setOpenApplyMonth] = useToggle();

    return (
        <>
            <Box className='wrap-plan-actions'>
                <Box className='page-title'>Danh sách phân bổ chỉ tiêu cá nhân</Box>

                <Box className='action-ctrl'>
                    <ButtonContainer
                        onClick={setOpenApplyMonth}
                        styleTitle={{ fontWeight: 500, fontSize: '16px', color: '#fff' }}
                        style={{
                            backgroundColor: '#005FAF',
                            borderRadius: '50px',
                            padding: '10px 24px',
                            height: 'auto',
                        }}
                        title='Thêm mới'
                    />
                </Box>
            </Box>
            <PopupSelectYear
                open={openApplyMonth}
                onClose={setOpenApplyMonth}
                onSubmit={(params) => {
                    // TODO: Handle create new employee assign config
                    console.log('Create new employee assign config:', params);
                }}
            />
        </>
    );
}

