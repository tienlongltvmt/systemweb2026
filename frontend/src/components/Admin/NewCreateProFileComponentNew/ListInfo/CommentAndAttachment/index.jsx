import React, {useState, useEffect,useRef , useCallback} from 'react';
import iconDownloadFile from '@assets/icon/iconDownloadFile.svg';
import iconAccount from '@assets/icon/iconAccount.svg';
import iconAttachActive from '@assets/icon/iconAttachActive.svg';
import useStyles from './styles';
import {Box, Divider, Grid, LinearProgress, TextField, Typography, CircularProgress, Tooltip ,FormHelperText} from '@material-ui/core';
import Checkbox from '@material-ui/core/Checkbox';
import Input from '@material-ui/core/Input';
import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';
import './style.css';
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
import { useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { downloadFileRequest } from '@services/apis/work';
import Dropzone from 'react-dropzone';
import { handlePreviewFile, getAvatarUrl, CONFIG_DOMPURIFY } from '@constants/shared';
import DOMPurify from 'dompurify';

const CommentAndAttachComponent = (props) => {
    const {
        dataComment, stateComment,isReload,
        handleDataComment, onClickUploadComment,handleChangefileRejections,
        handleDownloadFile, txtMaxFile, handleCheckTypeSupported, handleCheckFileMax,
        control,setValue,getValues,
        messages
    } = props;
    const dropRef = useRef();
    const classes = useStyles();
    const [disable, setDisable] = useState(false);
    const [valueTab, setValueTab] = useState(0);
    const [errorMessage,setErrorMessage] = useState('')
    const [isDrag, setIsDrag] = useState(false)
    // const [dataAttachFile, setDataAttachFile] = useState([]);
    // const [dragging,setDragging] = useState(false)
    // const [fileUpload,setFileUpload] = useState([])
    const listDataComment = useSelector((s) => s.comment.dataComment);
    const { id } = useParams();
    // useEffect(() => {
    //     handleFileAttach();
    // }, [dataComment]);
    // const handleFileAttach = () => {
    //     let listFileTmp = [];
    //     if (dataComment && dataComment.length > 0) {
    //         dataComment.map(item => {
    //             if (item?.list_comment_attachment && item?.list_comment_attachment.length > 0) {
    //                 listFileTmp = [...listFileTmp, ...item?.list_comment_attachment];
    //             }
    //         });
    //     }
    //     return setDataAttachFile(listFileTmp);
    // };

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

    const handleChange =(fielName, content, contentLengt)=>{
            handleDataComment('comment', content);
            return setDisable(Boolean(content));
    }
    const {getRootProps, getInputProps, fileRejections ,isDragActive} = useDropzone({
        accept: acceptFileUpload,
        onDrop: acceptedFiles => {
            handleSetFile(acceptedFiles)
        }
    });

    const handleSetFile = (files) =>{
        handleDataComment('files', files.map(file => Object.assign(file, {
            preview: URL.createObjectURL(file)
        })));
	    setIsDrag(false)
    }

    
    useEffect(() => {
        handleChangefileRejections(fileRejections);
        if(fileRejections && fileRejections?.length > 0) {
            handleCheckTypeSupported(true)
        }
    }, [fileRejections])
    const {errorFiles} = stateComment;
    useEffect(() => {
        if (errorFiles && errorFiles?.length > 0) {
            handleCheckFileMax(true)
            setErrorMessage("Vui Lòng Xóa File Lỗi")
            const item = errorFiles[0];
            if (item.size > 10485760) {
                setErrorMessage('Dung lượng vượt quá 10MB');
            }
            else {
                setErrorMessage("Vui Lòng Xóa File Lỗi")
            }
        }
        else {
            setErrorMessage('')
        }
    }, [errorFiles])

    const listFileRejections = stateComment?.fileRejections?.map(item => {
        return item?.file;
    });

    const handleChangeTab = (event, newValue) => {
        setValueTab(newValue);
    };
    const dataRender = Array.isArray(listDataComment) && listDataComment?.length > 0 ? listDataComment : messages
    const statusComment = useSelector((state)=>state.comment.status)

    const checkTypeFile = (nameFile) => {
        const splitFile = nameFile.split('.');
        const endingFile = splitFile[splitFile.length - 1];
        return endingFile;
    }
    const handleClickComment = () => {
        if (stateComment?.errorFiles && stateComment?.errorFiles?.length > 0) {
            const item = stateComment?.errorFiles[0];
            if (item.size > 10485760) {
                setErrorMessage('Dung lượng vượt quá 10MB');
            }
            else {
                setErrorMessage("Vui Lòng Xóa File Lỗi")
            }
            return;
        }

        onClickUploadComment()
    }
        return (
        <React.Fragment>
                <Box style={{position:'relative'}}>
                    <TinyMCEFieldCustom 
			                isHighLight={isDrag}
                            require={false}
                            requireSignal={false}
                            value={statusComment.isCreateComment || isReload? '' : false}
                            title ='Bình luận'
                            placeholder='Bình luận'
                            control={control}
                            handleOnChange={handleChange}
                            multiline
                            rows={4}
                            name='comment'
                            minHeight={200}
                    />
                    {/* sử dụng drop zone file xử lí thao tác kéo thả file đăng bình luận */}
                </Box>
                <Dropzone  onDrop={ acceptedFiles => { handleSetFile(acceptedFiles) } }  accept={acceptFileUpload} >
                    {({getRootProps, getInputProps,isDragActive}) => 
                       { 
			        if (isDragActive) setIsDrag(true)
                    return(
                        <>
                        {
                            isDragActive ? 
                            <div className={`files-drag`} style={{height:isDragActive ? 150 : '100%',marginTop:12}}>
                                <div  {...getRootProps()} className={`${isDragActive ? 'files-placeholder' : ''} upload-incidents`}>
                                    <input {...getInputProps()} />
                                    <Typography  className="txt-drop">
                                        Thả file tải xuống tại đây
                                    </Typography>
                                </div>  
                             </div>  
                            : 
                            <Box className={classes?.boxFloatRight}>
                            <AttachFileComponent
                                getRootProps={getRootProps}
                                getInputProps={getInputProps}
                                fileRejections={fileRejections}
                            />
                          </Box> 
                        }
                        </>
                           )
                       } 
                    }
                    </Dropzone>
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
            <FormHelperText className={classes.textErrorForm}>
                 {errorMessage ? errorMessage : ''}
            </FormHelperText>
            <Box
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginTop: 12,
                }}
            >
                {!isReload &&
                 <Box className={classes?.btnUpComment}
                      style={{
                          cursor: stateComment?.files?.length > 0 || disable ? 'pointer' : 'unset',
                          backgroundColor:
                              disable || stateComment?.comment || stateComment?.files?.length > 0 ?
                                  colors?.lightYellow : '#949494'
                      }}
                      onClick={()=> stateComment?.files?.length > 0 || disable ? handleClickComment() : false}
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
                        {/* <Tab label="tệp đính kèm" className={classes.buttonTabStyles}/> */}
                    </Tabs>
                </Box>
                {
                    // valueTab === 1 ?
                    //     <React.Fragment>
                    //         {dataAttachFile && dataAttachFile.length > 0 &&
                    //         dataAttachFile.map(item => (
                    //             <Box className={classes?.boxItemAttach}>
                    //                 <img
                    //                     style={
                    //                         !checkIsImageFile(item?.file_name) ?
                    //                             {width: 25, height: 25}
                    //                             :
                    //                             {width: 50, height: 50}}
                    //                     src={
                    //                         !checkIsImageFile(item?.file_name) ?
                    //                             icons[showImageFile(item?.file_name)]
                    //                             :
                    //                             `data:image/jpeg;base64,${item?.b64_file}`
                    //                     } alt=''/>
                    //                 <Box className={classes.boxRight}>
                    //                     <Box className={classes.groupFlex}>
                    //                         <Typography className={classes.titleFile}>
                    //                             {item?.file_name}
                    //                         </Typography>
                    //                         <img src={iconDownloadFile} alt=''
                    //                              style={{cursor: 'pointer'}}
                    //                              onClick={() => handleDownloadFile(item?.attachment_id)}
                    //                         />
                    //                     </Box>
                    //                     <Box style={{width: '100%', marginTop: 4, display: 'flex'}}>
                    //                         <Grid item container>
                    //                             <Typography className={classes.timeFile}>
                    //                                 {convertDatetimeToDateMinutes(item?.write_date)}
                    //                             </Typography>
                    //                             <Box className={classes.groupFlexValue}>
                    //                                 <img src={iconAccount} alt=''/>
                    //                                 <Typography className={classes.nameAccount}>
                    //                                     {item?.user_name}
                    //                                 </Typography>
                    //                             </Box>
                    //                         </Grid>
                    //                     </Box>
                    //                 </Box>
                    //             </Box>
                    //         ))}
                    //         {
                    //             dataAttachFile && dataAttachFile.length == 0 &&
                    //             <Box style={{
                    //                 width: '100%', display: 'flex',
                    //                 alignItems: 'center', justifyContent: 'center',
                    //                 paddingTop: 20
                    //             }}>
                    //                 <Typography style={{
                    //                     fontSize: 14, fontWeight: 'bold',
                    //                     color: colors?.skyGray
                    //                 }}>Không có file đính kèm</Typography>
                    //             </Box>
                    //         }
                    //     </React.Fragment>
                    //     :
                        <React.Fragment>
                            {
                                dataRender?.length > 0 && dataRender.map(item => (
                                    <Box className={classes?.boxContainerComment}>
                                        <Box className={classes.groupFlex}>
                                            <img className={classes.iconAccount}
                                                 src={item?.write_uid?.avatar ? getAvatarUrl(item?.write_uid)
                                                     :
                                                     images?.avatarDefault}/>
                                            <Box style={{
                                                paddingLeft: 12
                                            }}>
                                                <Box className={classes.groupFlex}>
                                                    <Typography className={classes?.txtUserComment}>
                                                        {item?.write_uid?.name}
                                                    </Typography>
                                                    <Typography className={classes?.txtWriteDate}>
                                                        {convertDatetimeToDateMinutes(item?.write_date)}
                                                    </Typography>
                                                </Box>
                                                <Typography className={classes?.txtComment}>
                                                    <div dangerouslySetInnerHTML={{__html: replaceEnter(DOMPurify.sanitize(item?.comment,CONFIG_DOMPURIFY))}}></div>
                                                </Typography>
                                                <Typography className={classes?.txtStatus}>
                                                    {/* {item?.tracking_value && Array.isArray(item?.tracking_value)
                                                    && item?.tracking_value.length > 0
                                                    &&
                                                    `${item?.tracking_value[0]?.field_desc}: ${item?.tracking_value[0]?.old_val} -> ${item?.tracking_value[0]?.new_val}`
                                                    }
                                                    {item?.action_name && !item?.comment &&
                                                    item?.tracking_value && item?.tracking_value.length == 0 &&
                                                    item?.action_name} */}{
                                                        item.contract_department_sign
                                                    }
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Box container className={classes.blockFile}>
                                            <Grid container item md={12} xs={12}>
                                                {
                                                    item?.attachments && item?.attachments.length > 0
                                                    && item?.attachments.map(itemAttachment => 
                                                        {
                                                            const typeFile = checkTypeFile(itemAttachment && itemAttachment.file_name ? itemAttachment.file_name : itemAttachment.name ? itemAttachment.name : '')
                                                            const acceptPreview = ['jpg','jpeg','png','pdf'];
                                                            const isAcceptPreView = acceptPreview.includes(typeFile);
                                                            const urlIcon = iconTypeFile[typeFile] ?? iconTypeFile['file']
                                                            return(
                                                                <>
                                                                <Grid item xs={12} className={classes?.boxFileAttach}>
                                                                <Box>
                                                                    <Tooltip title={typeFile}>
                                                                        <img
                                                                            style={{
                                                                                width: 21, height: 21,
                                                                            }} src={urlIcon}/>
                                                                    </Tooltip>
                                                                </Box>
                                                                <Box
                                                                    className={classes?.boxFileName}
                                                                    onClick={() => handleDownloadFile(itemAttachment?.id)}
                                                                >
                                                                    <Typography className={classes?.txtFileName}>
                                                                        {itemAttachment?.file_name || itemAttachment?.name}
                                                                    </Typography>
                                                                    <img src={iconDownloadFile} alt=''
                                                                         style={{cursor: 'pointer', paddingBottom:5}}
                                                                    />
                                                                </Box>
                                                                {id && isAcceptPreView && <Box
                                                                    className={classes?.boxFileName}
                                                                    onClick={() => handlePreviewFile(itemAttachment?.id,typeFile,id)}
                                                                >
                                                                    <Typography className={classes?.txtFileName}>
                                                                        Preview
                                                                    </Typography>
                                                                </Box>}
                                                            </Grid>
                                                            </>
                                                            )
                                                        }
                                                    )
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