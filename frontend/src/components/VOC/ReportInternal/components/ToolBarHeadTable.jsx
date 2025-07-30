import { Box, TableCell, TableRow } from '@material-ui/core';
import { t } from 'i18next';
import React from 'react';

const ToolBarHeadTable = (props) => {
    const { watch } = props;
    const values = watch();
    return (
        <>
            <TableRow>
                <TableCell colSpan={1} style={{ textAlign: 'center', width: '10%' }}></TableCell>
                <TableCell colSpan={13} style={{ textAlign: 'center', width: '90%' }}>
                    {t(values?.assessment_type?.label)}
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell colSpan={1} style={{ textAlign: 'center', width: '10%' }}></TableCell>
                <TableCell colSpan={5} style={{ textAlign: 'center', width: '30%' }}>
                    <Box>
                        {t(values?.assessment_type?.label)} {t('ky_hien_tai')}
                    </Box>
                    <Box>{t('diem_danh_gia_qua_lai_giua_cac_dv_trong_cap_tap_doan')}</Box>
                </TableCell>
                <TableCell colSpan={4} style={{ textAlign: 'center', width: '30%' }}>
                    <Box>
                        {t(values?.assessment_type?.label)} {t('ky_truoc')}
                    </Box>
                </TableCell>
                <TableCell colSpan={5} style={{ textAlign: 'center', width: '30%' }}>
                    <Box>{t('chenh_lech_so_sanh')}</Box>
                </TableCell>
            </TableRow>
        </>
    );
};

export default ToolBarHeadTable;
