import icons from '@assets/icon';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { Box, CircularProgress, Grid, Typography } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import useStyles from './styles';
import ExportExcelDialog from './ExportExcelDialog';
import { useTranslation } from 'react-i18next';
import Button from '@newCommon/Button';

const ActionJobLookup = props => {
    const { handExportExcell, handReassign, loadingExportExcell, selected, handleOpenColumnSelector} = props;
    const classes = useStyles();

    const { t } = useTranslation();
    const [openDialogExport,setOpenDialogExport] = useState(false);

    const handleShowDialogExport = ()=> setOpenDialogExport(true);
    const handleCloseDialogExport = () => setOpenDialogExport(false);
    return (
        <Box className='header-action' style={{ display: 'flex', justifyContent: 'space-between', margin: '20px 0' }}>
            <Box style={{ display: 'flex', gap: 5, alignItems: 'center'}}>
                <Typography style={{ fontSize: 20, color: '#151515', fontWeight: 600 }}>Danh sách công việc</Typography>
                {selected.length > 0 &&
                    <Button
                        size='small'
                        variant='outline'
                        width={180}
                        height={44}
                        backgroundColor={'#337FBF'}
                        textColor={'#fff'}
                        icon={icons.arrowRefresh}
                        onClick={handReassign}>
                        <p className={classes.textSearchButton}>{t('phan_cong_lai')}</p>
                    </Button>
                }
            </Box>
            <Box>
                <ButtonContainer
                    onClick={handleOpenColumnSelector}
                    style={{
                        backgroundColor: '#fff',
                        width: 130,
                        height: 44,
                        border: '1px solid #005FAF',
                        borderRadius: 50,
                        marginRight: '12px',
                    }}
                    styleTitle={{
                        color: '#005FAF',
                    }}
                    title={'Chỉnh cột'}>

                </ButtonContainer>
                <ButtonContainer
                    isLoading={loadingExportExcell}
                    onClick={handleShowDialogExport}
                    style={{
                        backgroundColor: '#fff',
                        width: 130,
                        height: 44,
                        border: '1px solid #005FAF',
                        borderRadius: 50,
                    }}
                    styleTitle={{
                        color: '#005FAF',
                    }}
                    preIcon={
                        <img
                            src={icons.fileXcel}
                            width={24}
                            height={24}
                            alt="fileXcel"
                        />
                    }
                    title={'Xuất tệp'}>

                </ButtonContainer>
                <>
                    {/* export excel with attributes dialog */}
                    <ExportExcelDialog
                        openDialog={openDialogExport}
                        closeDialog={handleCloseDialogExport}
                        handExportExcel={handExportExcell}
                    />
                </>
            </Box>
        </Box>
    );
};

export default ActionJobLookup;