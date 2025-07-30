import React from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid, Input, TextField, Checkbox, Divider, Typography } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import greySearchIcon from '@assets/icon/greySearchIcon.svg';
import iconExcelActive from '@assets/icon/iconExcelActive.svg';
import iconPDFActive from '@assets/icon/iconPDFActive.svg';
import {useSelector} from 'react-redux';

import DialogComponent from '@helpers/DialogComponent';
import { icons ,images} from '@assets/index';
import {showImageFile,convertDateTimeByTimezone} from '@commons/utils';
import {InputSearchComponent} from '@helpers';

function ListFileSharedHelper (props) {
    const classes = useStyles();
    const {content,typeActions, icon,visible, onClick, onCloseDialog,
        downloadFile } = props;
    const dataListFileShared = useSelector(state=>state?.chat?.dataListFileShared);;
    return (
        <>  
            <DialogComponent
                openDialog={visible&&typeActions==='file-shared'}
                dialogTitle={content}
                onCloseDialog={onCloseDialog}
                actionExit
            > 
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
                                dataListFileShared.map((file, index) => (
                                    <ListItem 
                                        key={file?.attachment_id}
                                        name={file?.user_name}
                                        fileType={file?.file_type}
                                        fileName={file?.file_name}
                                        time={file?.write_date}
                                        b64_file={file?.b64_file}
                                        downloadFile={downloadFile}
                                    />
                                ))
                            }
                        </Box>
                    </Grid>
                    {dataListFileShared && Array.isArray(dataListFileShared)
                     && dataListFileShared.length===0 &&
                <img className={classes?.iconNodata}
                    src={images?.noData}/>
                    }
                </Grid>
            </DialogComponent>
        </>
    );
}

const ListItem = (props) => {
    const classes = useStyles();
    const {name,time, fileName, fileType,b64_file} = props;
    const iconFile = showImageFile(fileName);
    const previewImage = fileType ==='image/png' || fileType=='image/jpeg' || fileType=='image/jpg'; 
    return (
        <Box className={classes.staffInfo}>
            <img 
                className={classes.imgAvatar} 
                src={previewImage ? 
                    `data:image/jpeg;base64,${b64_file}`
                    :icons[iconFile]} />
            <Box className={classes.formInfoStaff}>
                <a  download={fileName}
                    href={`data:application/octet-stream;base64,${b64_file}`}
                    style={{ textDecoration: 'none' }}
                >
                    <Box className={classes.txtNameStaff}>{fileName}</Box>
                </a>
                <Box className={classes.boxInfo}>
                    <Typography className={classes?.txtDepartmentName}>
                        {convertDateTimeByTimezone(time)}
                    </Typography>
                    <Typography className={classes?.txtDepartmentName}>
                        {name}
                    </Typography>
                </Box>
            </Box>
        </Box>
    );
};
export default compose(
    memo,
)(ListFileSharedHelper);