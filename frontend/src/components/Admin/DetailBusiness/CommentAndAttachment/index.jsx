import React, {useState, useEffect} from 'react';
import iconDownloadFile from '@assets/icon/iconDownloadFile.svg';
import iconAccount from '@assets/icon/iconAccount.svg';
import iconAttachActive from '@assets/icon/iconAttachActive.svg';
import useStyles from './styles';
import {Box, Divider, Grid, LinearProgress, TextField, Typography, CircularProgress} from '@material-ui/core';
import Checkbox from '@material-ui/core/Checkbox';
import Input from '@material-ui/core/Input';
import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';
import {
    convertDatetimeToDateMinutes, showImageFile,
    replaceEnter, checkIsImageFile
} from '@commons/utils';
import {icons, images} from '@assets/index';
import {colors} from '@constants/colors';
import AttachFileComponent from './DropZoneFile';
import {useDropzone} from 'react-dropzone';
import {acceptFileUpload, typeImage, iconTypeFile} from '@constants/defaultValue';
import PreviewFile from './PreviewFile';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import DOMPurify from 'dompurify';

const CommentAndAttachComponent = (props) => {
    const {
        dataComment, stateComment,isReload,
        handleDataComment, onClickUploadComment,handleChangefileRejections,
        handleDownloadFile, txtMaxFile, handleCheckTypeSupported, handleCheckFileMax,
    } = props;
    const classes = useStyles();
    const [disable, setDisable] = useState(false);
    const [valueTab, setValueTab] = useState(0);
    const [dataAttachFile, setDataAttachFile] = useState([]);
   
    useEffect(() => {
        handleFileAttach();
    }, [dataComment]);

    const handleFileAttach = () => {
        let listFileTmp = [];
        if (dataComment && dataComment.length > 0) {
            dataComment.map(item => {
                if (item?.list_comment_attachment && item?.list_comment_attachment.length > 0) {
                    listFileTmp = [...listFileTmp, ...item?.list_comment_attachment];
                }
            });
        }
        return setDataAttachFile(listFileTmp);
    };

    const handleRemoveList = (type, bool) => {
        if (type === 'type') {
            handleCheckTypeSupported(bool, true);
        } else if (type === 'size') {
            handleCheckFileMax(bool, true)
        }
    }

    function removeItem(lastModified) {
        const tmpArray = stateComment?.files;
        const index = stateComment?.files.findIndex(item => item?.lastModified === lastModified);
        if (index !== -1) {
            tmpArray.splice(index, 1);
        }
        return handleDataComment('files', tmpArray, true);
    };

    const handleChange = (fielName, content, contentLengt) => {
        handleDataComment('comment', content);
        return setDisable(Boolean(content));
    };
    const {getRootProps, getInputProps, fileRejections} = useDropzone({
        accept: acceptFileUpload,
        onDrop: acceptedFiles => {
            handleDataComment('files', acceptedFiles.map(file => Object.assign(file, {
                preview: URL.createObjectURL(file)
            })));
        }
    });

    useEffect(() => {
        handleChangefileRejections(fileRejections);
        if(fileRejections && fileRejections?.length > 0) {
            handleCheckTypeSupported(true)
        }
    }, [fileRejections])
    const {errorFiles} = stateComment;
    useEffect(() => {
        if(errorFiles && errorFiles?.length > 0) {
            handleCheckFileMax(true)
        }
    }, [errorFiles])

    const listFileRejections = stateComment?.fileRejections?.map(item => {
        return item?.file;
    });

    const handleChangeTab = (event, newValue) => {
        setValueTab(newValue);
    };
    return (
        <React.Fragment>
            <Box>
                <TinyMCEFieldCustom 
                require
                requireSignal
                title ='Bình luận'
                placeholder='Bình luận'
                // control={control}
                value={stateComment?.comment}
                handleOnChange={handleChange}
                multiline
                rows={4}
                name='comment'
            />
                    
                <Box className={classes?.boxFloatRight}>
                    <AttachFileComponent
                        getRootProps={getRootProps}
                        getInputProps={getInputProps}
                        fileRejections={fileRejections}
                    />
                </Box>
            </Box>
            <PreviewFile
                handleRemoveFile={removeItem}

                listItem={stateComment?.files}
            />
            <Grid container spacing={2}
                  className={classes?.fileErrorContainer}
            >
                <Grid item xs={12} md={6}>
                    {stateComment?.errorFiles?.length > 0 && stateComment?.isCheckfileMax && (
                        <Box className={classes?.txtMaxFile}>
                            <PreviewFile
                                closed={true}
                                listItem={stateComment?.errorFiles}
                                customColor='#ffd8d8'
                            />
                            <Typography className={classes?.txtUpCommentError}>
                                {txtMaxFile}
                            </Typography>
                            <img
                                onClick={() => handleRemoveList('size', false)}
                                className={classes?.imageClose} src={icons?.close}/>
                        </Box>
                    )
                    }
                </Grid>
                <Grid item xs={12} md={6}>
                    {fileRejections && fileRejections?.length > 0 && stateComment?.isCheckTypeFileNotSupported && (
                        <Box className={classes?.txtMaxFile}>
                            <PreviewFile
                                closed={true}
                                listItem={listFileRejections}
                                customColor='#ffd8d8'
                            />
                            <Typography className={classes?.txtUpCommentError}>
                                File sẽ không được gửi do sai định dạng
                                <Typography>
                                    ...
                                </Typography>
                            </Typography>
                            <img
                                onClick={() => handleRemoveList('type', false)}
                                className={classes?.imageClose} src={icons?.close}/>
                        </Box>
                    )
                    }
                </Grid>
            </Grid>
            <Box
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginTop: 12,
                }}
            >
                {!isReload ?
                    <Box className={classes?.btnUpComment}
                         style={{
                             cursor: disable ? 'pointer' : 'unset',
                             backgroundColor:
                                 disable || stateComment?.comment ?
                                     colors?.lightYellow : '#949494'
                         }}
                         onClick={onClickUploadComment}
                    >

                        <Typography className={classes?.txtUpComment}>
                            Đăng bình luận
                        </Typography>
                    </Box>:
                    <Box className={classes?.btnUpComment}
                         style={{
                             cursor: disable ? 'pointer' : 'unset',
                             backgroundColor:'#949494'
                         }}
                         onClick={onClickUploadComment}
                    >

                        <Typography className={classes?.txtUpComment}>
                            Đăng bình luận
                        </Typography>
                    </Box>

                }

                {isReload &&
                <Box
                    style={{
                        display: 'flex'
                    }}
                >
                    <CircularProgress size={20} color='#949494'/>
                    <Typography
                        style={{
                            marginLeft: 10
                        }}
                    >Đang gửi bình luận</Typography>
                </Box>
                }
            </Box>
            <Box className={classes?.boxComment}>
                <Box className={classes.tabStyles}>
                    <Tabs
                        value={valueTab}
                        onChange={handleChangeTab}
                        className={classes.TabsStyles}
                    >
                        <Tab label="nội dung trao đổi" className={classes.buttonTabStyles}/>
                        <Tab label="tệp đính kèm" className={classes.buttonTabStyles}/>
                    </Tabs>
                </Box>
                {
                    valueTab === 1 ?
                        <React.Fragment>
                            {dataAttachFile && dataAttachFile.length > 0 &&
                            dataAttachFile.map(item => (
                                <Box className={classes?.boxItemAttach}>
                                    <img
                                        style={
                                            !checkIsImageFile(item?.file_name) ?
                                                {width: 25, height: 25}
                                                :
                                                {width: 50, height: 50}}
                                        src={
                                            !checkIsImageFile(item?.file_name) ?
                                                icons[showImageFile(item?.file_name)]
                                                :
                                                `data:image/jpeg;base64,${item?.b64_file}`
                                        } alt=''/>
                                    <Box className={classes.boxRight}>
                                        <Box className={classes.groupFlex}>
                                            <Typography className={classes.titleFile}>
                                                {item?.file_name}
                                            </Typography>
                                            <img src={iconDownloadFile} alt=''
                                                 style={{cursor: 'pointer'}}
                                                 onClick={() => handleDownloadFile(item?.attachment_id)}
                                            />
                                        </Box>
                                        <Box style={{width: '100%', marginTop: 4, display: 'flex'}}>
                                            <Grid item container>
                                                <Typography className={classes.timeFile}>
                                                    {convertDatetimeToDateMinutes(item?.write_date)}
                                                </Typography>
                                                <Box className={classes.groupFlexValue}>
                                                    <img src={iconAccount} alt=''/>
                                                    <Typography className={classes.nameAccount}>
                                                        {item?.user_name}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                        </Box>
                                    </Box>
                                </Box>
                            ))}
                            {
                                dataAttachFile && dataAttachFile.length == 0 &&
                                <Box style={{
                                    width: '100%', display: 'flex',
                                    alignItems: 'center', justifyContent: 'center',
                                    paddingTop: 20
                                }}>
                                    <Typography style={{
                                        fontSize: 12, fontWeight: '500',
                                        color: colors?.skyGray
                                    }}>Không có file đính kèm</Typography>
                                </Box>
                            }
                        </React.Fragment>
                        :
                        <React.Fragment>
                            {
                                dataComment && dataComment.map(item => (
                                    <Box className={classes?.boxContainerComment}>
                                        <Box className={classes.groupFlex}>
                                            <img className={classes.iconAccount}
                                                 src={item?.avatar_url ? `data:image/jpeg;base64,${item?.avatar_url}`
                                                     :
                                                     images?.avatarDefault}/>
                                            <Box style={{
                                                paddingLeft: 12
                                            }}>
                                                <Box className={classes.groupFlex}>
                                                    <Typography className={classes?.txtUserComment}>
                                                        {item?.write_user}
                                                    </Typography>
                                                    <Typography className={classes?.txtWriteDate}>
                                                        {convertDatetimeToDateMinutes(item?.write_date)}
                                                    </Typography>
                                                </Box>
                                                <Typography className={classes?.txtComment}>
                                                    <div dangerouslySetInnerHTML={{__html: replaceEnter(DOMPurify.sanitize(item?.comment))}}></div>
                                                </Typography>
                                                <Typography className={classes?.txtStatus}>
                                                    {item?.tracking_value && Array.isArray(item?.tracking_value)
                                                    && item?.tracking_value.length > 0
                                                    &&
                                                    `${item?.tracking_value[0]?.field_desc}: ${item?.tracking_value[0]?.old_val} -> ${item?.tracking_value[0]?.new_val}`
                                                    }
                                                    {item?.action_name && !item?.comment &&
                                                    item?.tracking_value && item?.tracking_value.length == 0 &&
                                                    item?.action_name}
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Box container className={classes.blockFile}>
                                            <Grid container item md={12} xs={12}>
                                                {
                                                    item?.list_comment_attachment && item?.list_comment_attachment.length > 0
                                                    && item?.list_comment_attachment.map(itemAttachment => (
                                                        <Grid item xs={6} md={3} className={classes?.boxFileAttach}>
                                                            <Box>
                                                                <img src={iconAttachActive} alt=''/>
                                                            </Box>
                                                            <Box
                                                                className={classes?.boxFileName}
                                                                onClick={() => handleDownloadFile(itemAttachment?.attachment_id)}
                                                            >
                                                                <Typography className={classes?.txtFileName}>
                                                                    {itemAttachment?.file_name}
                                                                </Typography>
                                                                <img src={iconDownloadFile} alt=''
                                                                     style={{cursor: 'pointer'}}
                                                                />
                                                            </Box>
                                                        </Grid>
                                                    ))
                                                }
                                            </Grid>
                                        </Box>

                                    </Box>
                                ))
                            }
                        </React.Fragment>
                }
            </Box>
        </React.Fragment>
    );
};

export default CommentAndAttachComponent;