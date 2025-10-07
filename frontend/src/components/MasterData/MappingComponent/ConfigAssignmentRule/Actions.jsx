import React, { useEffect, useRef, useState } from 'react';
import { Box, Typography, Button } from '@material-ui/core';

import ButtonContainer from '@commons/Button/ButtonContainer';
import ButtonIconText from '@commons/Button/ButtomIconText';
import icons from '@assets/icon';

export default function Actions(props) {
    return (
        <Box className='actions-ctrl'>
            <Typography style={{width: '275px', fontSize: 20, fontWeight: 600, color: '#151515' }}>
                Định mức - Quy tắc giao việc
            </Typography>

            <Box className='wrapper-btn'>
                <Box className='zone-left'>
                    <ButtonIconText
                        title='Xoá'
                        iconSvg={icons.whiteTrash}
                        style={{
                            alignTtems: 'center',
                            width: 'unset',
                            height: 'unset',
                            padding: '9px 24px',
                            background: '#515E71',
                            borderRadius: '50px',
                            border: '1px solid #515E71',
                        }}
                        styleTitle={{
                            color: '#fff',
                            fontSize: '16px',
                            fontWeight: '500',
                            marginLeft: '8px',
                        }}
                    />

                    <ButtonContainer
                        title='Mở hiệu lực'
                        styleTitle={{
                            fontWeight: 500,
                            fontSize: '14px',
                            color: '#fff',
                        }}
                        style={{
                            backgroundColor: '#669FCF',
                            borderRadius: '50px',
                            padding: '11.5px 24px',
                            height: 'auto',
                        }}
                    />

                    <Button className='hhl-btn'>Hết hiệu lực</Button>
                </Box>

                <Box className='zone-right'>
                    <ButtonIconText
                        iconSvg={icons.iconFileXcel}
                        style={{
                            alignTtems: 'center',
                            width: 'unset',
                            height: 'unset',
                            padding: '10px 12px',
                            background: 'transparent',
                        }}
                        styleTitle={{
                            color: '#005FAF',
                            fontSize: '16px',
                            fontWeight: '500',
                            marginLeft: '8px',
                        }}
                        title='Xuất excel'
                    />

                    <ButtonIconText
                        title='Import'
                        iconSvg={icons.iconUploadMinimalistic}
                        style={{
                            alignTtems: 'center',
                            width: 'unset',
                            height: 'unset',
                            padding: '9px 24px',
                            background: 'transparent',
                            borderRadius: '50px',
                            border: '1px solid #005FAF',
                        }}
                        styleTitle={{
                            color: '#005FAF',
                            fontSize: '16px',
                            fontWeight: '500',
                            marginLeft: '8px',
                        }}
                    />

                    <ButtonContainer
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
        </Box>
    );
}
