import icons from "@assets/icon";
import ButtonOutLine from "@commons/Button/ButtomOutline";
import ButtonContainer from "@commons/Button/ButtonContainer";
import ButtonIcon from "@commons/Button/ButtonIcon";
import { Box, CircularProgress, Grid } from '@material-ui/core';
import React, { useEffect, useState } from "react";
import useStyles from './styles';
import { TypeTable } from './colums';
import {columns} from './colums'
import Popover from '@mui/material/Popover';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { Checkbox } from '@material-ui/core';
import iconDeleteLike from '@assets/icon/iconDeleteLike.svg';
import { getUserInfoAruze } from "@commons/storage";
import { commonApi } from "@services/apis/common";
import { toastFail, toastSuccess } from "@commons/utils";
import clsx from 'clsx';
import ExportExcelDialog from "./ExportExcelDialog";
import { handleSetListColumnChecked } from "@constants/shared";
import { useTranslation } from "react-i18next";

const ActionJobLookup = props => {
    const { handExportExcell, handReassign, handShowTree, handShowFlat, typeTable, checkedColumns, setCheckedColumns, loadingExportExcell, getListFilter, setDataFilterLike, listFilterLike} = props;
    const classes = useStyles();

    const { t } = useTranslation();
    /////////////////////////////////////////////////Popover bộ lọc
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [isloading, setIsLoading] = React.useState(false);
    const [selected, setSelected] = React.useState(null);
    const [anchorElFilter, setAnchorElFilter] = React.useState(null);
    const [openDialogExport,setOpenDialogExport] = useState(false);
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleClickPopover = (event) => {
        setAnchorElFilter(event.currentTarget);
    };
    const handleClosePopover = () => {
        setAnchorElFilter(null);
    };

    const open = Boolean(anchorEl);
    const openFilter = Boolean(anchorElFilter);
    const id = open ? 'colums-job' : undefined;


    const handleDelete = (data) => {
        setIsLoading(true)
        const payload = {
            data: {
                login: getUserInfoAruze?.login,
                params: {
                    filter_ids: [data],
                },
            },
            key: 'systemz.filter',
            method: 'delete_filters',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE} = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    getListFilter('ACTION_DELETE');
                    toastSuccess(MESSAGE ?? t('xoa_bo_loc_thanh_cong'))
                    if(Number(selected) === Number(data)){
                        setSelected(null)
                    }
                } else {
                    toastFail(MESSAGE ?? t('xóa_bo_loc_that_bai'));
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ?? t('da_co_loi_xay_ra'));
            })
            .finally(() => {
                //todo
                setIsLoading(false)
            });
    };

    const onCLickLink = (item) => {
        setSelected(item.id);
        setDataFilterLike(JSON.parse(item?.data));
        handleClosePopover();
    };

    const Options = props => {
        const { checked, setChecked } = props;
        const handleToggle = (value) => () => {
            const currentIndex = checked.indexOf(value);
            const newChecked = [...checked];
            if (currentIndex === -1) {
                newChecked.push(value);
            } else {
                newChecked.splice(currentIndex, 1);
            }
         
            handleSetListColumnChecked(newChecked)
            setChecked(newChecked);
        };
        return (
            <List sx={{ width: '100%', maxWidth: 360, }}>
                {columns.filter(val => val.sticky !== true).map((value) => {
                    const labelId = `checkbox-list-label-${value.id}`;

                    return (
                        <ListItem
                            key={value.id}
                            disablePadding
                        >
                            <ListItemButton role={undefined} onClick={handleToggle(value.id)} dense>
                                <ListItemIcon>
                                    <Checkbox
                                        edge="start"
                                        checked={checked.indexOf(value.id) !== -1}
                                        tabIndex={-1}
                                        disableRipple
                                        inputProps={{ 'aria-labelledby': labelId }}
                                        sx={{
                                            '& .MuiSvgIcon-root': { fontSize: 24 },
                                            color: '#B3B3B3',
                                            '&.Mui-checked': {
                                                color: '#4F4F4F',
                                            },
                                            '& .MuiCheckbox-indeterminate': {
                                                color: '#4F4F4F !important',
                                                background: '#4F4F4F !important',
                                            },
                                        }}
                                    />
                                </ListItemIcon>
                                <ListItemText id={labelId} primary={t(value.title)} />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
        )
    }
    ////////////////////////////////////////
    useEffect(() => {
        if(listFilterLike?.length > 0){
            const defaultSelected = listFilterLike.find(i => i.default === true);
            setSelected(defaultSelected?.id)
        }
    },[listFilterLike])

    const handleShowDialogExport = ()=> setOpenDialogExport(true)
    const handleCloseDialogExport = () => setOpenDialogExport(false);
    return (
        <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box>
                <Grid container className={classes.container}>
                    <ButtonContainer
                        isLoading={loadingExportExcell}
                        onClick={handleShowDialogExport}
                        style={{ backgroundColor: 'rgb(247, 194, 69)', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px' }}
                        title={t('xuat_file_excel')}></ButtonContainer>
                    <>
                    {/* export excel with attributes dialog */}
                    <ExportExcelDialog
                    openDialog={openDialogExport}
                    closeDialog={handleCloseDialogExport}
                    handExportExcel={handExportExcell}
                    />
                    </>
                    <ButtonContainer
                        onClick={handReassign}
                        style={{ backgroundColor: 'rgb(247, 194, 69)', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px' }}
                        title={t('phan_cong_lai')}></ButtonContainer>
                </Grid>

            </Box>
            <Box>
                <Grid container className={classes.container}>
                    <ButtonContainer
                    onClick={handleClickPopover}
                    style={{ backgroundColor: 'rgb(247, 194, 69)', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px' }}
                    title={t('bo_loc_da_luu')}/>
                    <ButtonIcon
                        onClick={handShowTree}
                        iconSvg={typeTable === TypeTable.tree ? icons.levelShockActive : icons.levelShock}
                        titleTooltip={t('hien_thi_dang_dong')}></ButtonIcon>
                    <ButtonIcon
                        onClick={handShowFlat}
                        iconSvg={typeTable === TypeTable.flat ? icons.iconCollapse : icons.iconMenu}
                        titleTooltip={t('hien_thi_dang_cot')}></ButtonIcon>
                    <ButtonOutLine
                        onClick={handleClick}
                        style={{ fontWeight: 500, fontSize: '14px' }}
                        title={t('hien_thi_cot')} />
                </Grid>
            </Box>
            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
            >
                <Options checked={checkedColumns} setChecked={setCheckedColumns} />
            </Popover>

            <Popover
                id={id}
                open={openFilter}
                anchorEl={anchorElFilter}
                onClose={handleClosePopover}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'left',
                }}
            >
                <List className={classes.listItem}>
                    {_.isEmpty(listFilterLike) 
                        ? (<Box className={classes.noDataFilterLike}>
                            {t('khong_co_du_lieu')}
                        </Box>)
                        : 
                        (isloading ?  
                        <Box style={{
                            width: '100px',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                        }} bgcolor='#FFFFFF' borderRadius='10px'>
                            <CircularProgress />
                        </Box> : listFilterLike.map((item, index) => {
                            const labelId = `checkbox-list-label-${item}`;
                            return (
                                <ListItem key={index} role={undefined} 
                                    dense button 
                                    className={clsx(classes.item, {
                                        [classes.selectedRow]: selected === item?.id,
                                    })}>
                                    <ListItemText className={classes.listText} onClick={()=> onCLickLink(item)}
                                        id={labelId} primary={`${item?.name}`} />
                                    <Box className={classes.iconPopover} >
                                    <img className={classes.iconFilter} style={{ paddingLeft: 10 }}
                                        src={iconDeleteLike} onClick={() => handleDelete(item?.id)}/>
                                    </Box>
                                </ListItem>
                            );
                        }))}
                </List>
            </Popover>
        </Box>
    )
}

export default ActionJobLookup;