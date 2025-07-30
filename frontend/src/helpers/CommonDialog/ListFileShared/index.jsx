import React from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid, Input, TextField, Checkbox, Divider, Typography } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import greySearchIcon from '@assets/icon/greySearchIcon.svg';
import iconExcelActive from '@assets/icon/iconExcelActive.svg';
import iconPDFActive from '@assets/icon/iconPDFActive.svg';

import DialogComponent from '@helpers/DialogComponent';
import { icons } from '@assets/index';
import {dataSample} from './dataSample';
import {InputSearchComponent} from '@helpers';

function ListFileSharedHelper (props) {
    const classes = useStyles();
    const {content,typeActions, icon,visible, onClick, onCloseDialog } = props;
    return (
        <>  
            <DialogComponent
                openDialog={visible&&typeActions==='file-shared'}
                dialogTitle={content}
                onCloseDialog={onCloseDialog}
                actionExit
            > 
                <>
                    <Grid container className={classes.root}>
                        <Grid item md={12} xs={12}>
                            <Box className={classes.boxMargin}>
                                <InputSearchComponent 
                                    widthCustom={'100%'}
                                    iconCustom={greySearchIcon}
                                    placeholder='Nhập nội dung tìm kiếm' />
                            </Box>
                        </Grid>
                        <Grid item md={12} xs={12}>
                            <Box className={classes.listStaff}>
                                {
                                    dataSample.map((dataItem, index) => (
                                        <ListItem 
                                            key={index}
                                            name={dataItem?.name}
                                            fileType={dataItem?.fileType}
                                            fileName={dataItem?.fileName}
                                            time={dataItem?.time}
                                        />
                                    ))
                                }
                            </Box>
                        </Grid>

                    </Grid>
                </>
            </DialogComponent>
        </>
    );
}

const ListItem = (props) => {
    const classes = useStyles();
    const {name,time, fileName, fileType} = props;

    const renderIcon = () => {
        if (fileType === 'pdf') {
            return iconPDFActive;
        }
        if (fileType === 'xlsx') {
            return iconExcelActive;
        }
    };

    return (
        <Box className={classes.staffInfo}>
            <Box display='flex' style={{width:'100%'}}>
                <img 
                    className={classes.imgAvatar} 
                    src={
                        renderIcon()
                    } />
                <div className={classes.formInfoStaff}>
                    <Typography className={classes.txtNameStaff}>{fileName}</Typography>
                    <Box className={classes.txtDepartmentName}>
                        <Box width={'55%'}>{time}</Box>
                        <Box width={'45%'}>{name}</Box>
                    </Box>
                </div>
            </Box>
        </Box>
    );
};
export default compose(
    memo,
)(ListFileSharedHelper);