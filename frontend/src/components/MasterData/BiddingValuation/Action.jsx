import ButtonContainer from "@commons/Button/ButtonContainer";
import ImportFile from "@commons/share/ImportFile";
import CreateBidingValidationDialog from "@components/Jobs/Detail/DialogHandle/CreateBidingValidationDialog";
import { Box, Grid } from '@material-ui/core';
import { API_END_POINT } from "@services/types/apiEndPoint";
import React, { useEffect, useState } from "react";
import useStyles from './styles';

const Action = (props) => {
    const {
        loadingExportExcell,
        handExportExcell,
        setReload,
        setFilterEdit,
        filterEdit
    } = props;
    const classes = useStyles();
    const [statusImport, setStatusImport] = useState('');
    const [openDialog, setOpenDialog] = useState(false);

    useEffect(() => {
        if (statusImport === 'success') {
            //setStatusImport('');
            setReload(true);
        }
    }, [statusImport])

    useEffect(() => {
        if(filterEdit){
            setOpenDialog(true);
        }
    },[filterEdit])
    const onClickCreate = () => {
        setOpenDialog(true);
    }
    const closeDialog = (action) => {
        setFilterEdit(null);
        setOpenDialog(false);
        if (action) {
            setReload(true);
        }
    }

    const onClickDownload = () => {
        const API_END_POINT = process.env.URL_API.substring(
            0,
            process.env.URL_API.length - 3
        );
        const FILE_DOWNLOAD = API_END_POINT + 'sz_request_bid/static/import_template/template-cau-hinh-ho-so-thau.xlsx';
        window.open(FILE_DOWNLOAD);
    }

    return (
        <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box>
                <Grid container className={classes.container}>
                    <ButtonContainer
                        onClick={onClickCreate}
                        style={{ backgroundColor: '#D8D8D8', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px', marginRight: 8 }}
                        title='Tạo mới' />
                    <ButtonContainer
                        onClick={onClickDownload}
                        style={{ backgroundColor: '#D8D8D8', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px', marginRight: 8 }}
                        title='Tải tệp mẫu' />
                    <ImportFile
                        urlImport={`${API_END_POINT}/v2/common/import/request.bid/action_import`}
                        urlError={`${API_END_POINT}/v2/download_file_import_error`}
                        statusImport={statusImport}
                        setStatusImport={setStatusImport}
                        title='Import excel' />
                    <ButtonContainer
                        isLoading={loadingExportExcell}
                        onClick={handExportExcell}
                        style={{ backgroundColor: '#D8D8D8', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px', marginRight: 8 }}
                        title='Xuất excel' />
                </Grid>
            </Box>
            <CreateBidingValidationDialog openDialog={openDialog} closeDialog={closeDialog} filterEdit={filterEdit} setFilterEdit={setFilterEdit}/>
        </Box>
    );
};

export default Action;
