import React, { useEffect, useState } from 'react';
import { Box, Grid, Typography } from '@material-ui/core';
import icons from '@assets/icon';

import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from "@commons/Button/ButtonContainer";


export default function ActionTargetList(props) {
    const  { title, handAddNew, handExportExcell, handImportExcel } = props
    return (
        <Box className="header-action">
            <h2 className='block-title'>{title}</h2>

            <Box className='action-ctrl'>
                <ButtonIconText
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
                />

                <ButtonIconText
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
                />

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