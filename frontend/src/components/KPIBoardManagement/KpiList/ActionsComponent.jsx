import React from 'react';

import { Box } from '@material-ui/core';

import icons from '@assets/icon';

import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from "@commons/Button/ButtonContainer";

export default function ActionsComponent(props) {
    const  { handAddNew, handExportExcell, handImportExcel, month, year, unitType } = props
    return (
        <Box className='wrap-plan-actions'>
            <Box className='page-title'>
                {(year && month) ? 'Bảng giao KPI tháng ' + month + '/' + year : 'Bảng giao KPI'}
                {/* Bảng giao KPI tháng {month}/{year} */}
            </Box>

            <Box className='action-ctrl'>
                {/* <ButtonIconText
                    onClick={handExportExcell}
                    iconSvg={icons.iconFileXcel}
                    style={{
                        alignTtems: 'center',
                        width: 'unset',
                        height: 'unset',
                        padding: '10px 12px',
                        background: 'transparent'
                    }}
                    styleTitle={{
                        color: '#005FAF',
                        fontSize: '16px',
                        fontWeight: '500',
                        marginLeft: '8px'
                    }}
                    title='Xuất excel'
                /> */}

                {/* <ButtonIconText
                    onClick={handImportExcel}
                    iconSvg={icons.iconUploadMinimalistic}
                    style={{
                        alignTtems: 'center',
                        width: 'unset',
                        height: 'unset',
                        padding: '9px 24px',
                        background: 'transparent',
                        borderRadius: '50px',
                        border: '1px solid #005FAF'
                    }}
                    styleTitle={{
                        color: '#005FAF',
                        fontSize: '16px',
                        fontWeight: '500',
                        marginLeft: '8px'
                    }}
                    title='Import'
                /> */}

                <ButtonContainer
                    onClick={handAddNew}
                    styleTitle={{fontWeight: 500, fontSize: '16px', color: '#fff'}}
                    style={{ backgroundColor: '#005FAF',  borderRadius: '50px', padding: '10px 24px', height: 'auto',}}
                    title='Thêm mới'
                />
            </Box>
        </Box>
    )
}