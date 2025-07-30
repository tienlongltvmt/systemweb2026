import * as React from 'react';
import Dropzone from 'react-dropzone';
// import iconUpload from '@assets/icons/iconUpload.svg';
// import iconLoading from '@assets/icons/iconLoading.svg';
import {Box, Typography,IconButton} from '@material-ui/core';
import * as _ from 'lodash';
import { icons } from '@assets/index';
import useStyles from './styles';

export default function DropZoneFile (props) {
    const {
        handleFile, fileUpload, getRootProps,
        getInputProps, 
        isResetData,status,
        initialValues,
        maxFiles,isLoading,
        fileRejections,
        ...otherProps } = props;
    const classes = useStyles();
    return (
        <Box>
            {
                isLoading ? (<Box 
                    display='flex'
                    flexDirection='column'
                    alignItems='center'
                >
                    {/* <img
                        className={classes.imageShow}
                        src={iconLoading}
                        alt="icon"
                        width={160}
                        height={200}
                    /> */}
                    <h4>Hệ thống đang upload dữ liệu,Vui lòng chờ trong giây lát</h4>
                </Box>) : (
                    <section>
                        <div {...getRootProps()}>
                            <input {...getInputProps()} />
                            <IconButton className={classes?.btnAttach}>
                                <img className={classes?.iconAttach} src={icons?.attachIcon}/>
                                <Typography className={classes?.txtAttach}>
                        Tệp đính kèm
                                </Typography>
                            </IconButton>
                        </div>
                    </section>
                )
            }
        </Box>
    );
}
