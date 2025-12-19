import * as commentActions from '@actions/comment';
import { icons, images } from '@assets/index';
import { getUserInfoAruze } from '@commons/storage';
import { convertDatetimeToDateMinutes, replaceEnter, toastFail } from '@commons/utils';
import { colors } from '@constants/colors';
import { acceptFileUpload } from '@constants/defaultValue';
import { convertDateStringToLocal, getAvatarUrl, handlePreviewFile } from '@constants/shared';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import DialogListFile from '@helpers/DialogListFile';
import { yupResolver } from '@hookform/resolvers/yup';
import {
    Box,
    CircularProgress,
    FormHelperText,
    Grid,
    Tooltip,
    Typography,
    Zoom,
} from '@material-ui/core';
import Tab from '@material-ui/core/Tab';
import Tabs from '@material-ui/core/Tabs';
import AddIcon from '@material-ui/icons/Add';
import { commonApi } from '@services/apis/common';
import { downloadFileRequest } from '@services/apis/work';
import DOMPurify from 'dompurify';
import React, { useEffect, useRef, useState } from 'react';
import Dropzone, { useDropzone } from 'react-dropzone';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { ShowToolTipInfo } from '../TreeBusiness/ItemTreeBusiness';
import AddTagDialog from './AddTagDialog';
import AttachFileComponent from './DropZoneFile';
import ListTagDialog from './ListTagDialog';
import PreviewFile from './PreviewFile';
import './style.css';
import useStyles from './styles';
import { useTranslation } from 'react-i18next';
import { fileExtensions } from '@helpers/CommonDialog/UploadFileHelper';
import * as _ from 'lodash';
import TextareaAutosizeCustom from '@helpers/CommonDialog/TextFieldArea';
import Button from '@newCommon/Button';
import iconFile from '@assets/icon/typeFilesDetail/file.svg';
import iconExcelFile from '@assets/icon/typeFilesDetail/excel.svg';
import iconDocxFile from '@assets/icon/typeFilesDetail/docx.svg';
import iconPdfFile from '@assets/icon/typeFilesDetail/pdf.svg';
import iconPPFile from '@assets/icon/typeFilesDetail/powerpoint.svg';
import iconGIF from '@assets/icon/typeFilesDetail/gif.svg';
import moment from 'moment';

const CommentAndAttachComponent = (props) => {
    const { isReload, messages, setIsReloadFiles, isCheckProfilePage, loadingRequestMessages } =
        props;
    const { t } = useTranslation();
    const dropRef = useRef();
    const classes = useStyles();
    const [disable, setDisable] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const [listFilesView, setListFilesView] = useState([]);
    const [valueTab, setValueTab] = useState(0);
    const [errorMessage, setErrorMessage] = useState('');
    const [isDrag, setIsDrag] = useState(false);
    const [loadingAddTag, setLoadingAddTag] = useState(false);
    // const listDataComment = useSelector((s) => s.comment.dataComment);
    const [stateComment, setStateComment] = useState([]);
    const { id } = useParams();
    const {
        formState: { errors },
        handleSubmit,
        control,
        watch,
        reset,
        getValues,
        setValue,
        clearErrors,
        setError,
        resetField,
    } = useForm({
        resolver: yupResolver(),
    });
    const dispatch = useDispatch();

    const userInfoAruze = getUserInfoAruze();
    const [txtMaxFile, setTxtMaxFile] = useState([]);
    const [dataComment, setDataComment] = useState({
        comment: '',
        files: [],
        errorFiles: [],
        fileRejections: [],
        isCheckfileMax: true,
        isCheckTypeFileNotSupported: true,
    });
    const [listAcceptFiles, setlistAcceptFiles] = useState([]);
    const [listErrorFiles, setlistErrorFiles] = useState([]);
    const [listfileRejections, setlistfileRejections] = useState([]);

    // add tag member
    const [openPopup, setOpenPopup] = useState(false);
    const [tagIdComment, setTagIdComment] = useState(null);
    const [typeDialog, setTypeDialog] = useState('');
    const [selectUserShow, setSelectUserShow] = useState([]);
    const [currentUserListShow, setCurrentUserListShow] = useState([]);

    const currentUser = getUserInfoAruze()?.login;

    const isReloadWork = useSelector((state) => state?.comment?.status?.isLoadingComment);

    useEffect(() => {
        setStateComment(dataComment);
    }, [dataComment]);

    let request_id = +id;

    useEffect(() => {
        handleRefreshData();
    }, []);
    const handleRefreshData = () => {
        dispatch(commentActions.actionResetDataComment());
    };

    var listFiles = [];
    const handleDataComment = (key, value, remove) => {
        let listAgree = [];
        let listError = [];

        if (key === 'files') {
            if (!_.isEmpty(value)) {
                value.map((item) => {
                    if (item.size > 10485760) {
                        listError = [...listError, item];
                        setTxtMaxFile(t('file_se_khong_duoc_gui_do_vuot_qua_10mb'));
                    } else {
                        listAgree = [...listAgree, item];
                        listFiles = [...listFiles, item];
                    }
                });
                if (remove) {
                    setlistErrorFiles([]);
                    setlistAcceptFiles([...listAgree]);
                    setlistfileRejections([]);
                    setDataComment({
                        ...dataComment,
                        isCheckfileMax: false,
                        isCheckTypeFileNotSupported: false,
                    });
                } else {
                    setlistErrorFiles([...listErrorFiles, ...listError]);
                    setlistAcceptFiles([...listAcceptFiles, ...listAgree]);
                }
            } else {
                setDataComment({
                    ...dataComment,
                    files: value,
                    errorFiles: [],
                    isCheckfileMax: false,
                });
            }
        }
        if (key === 'comment') {
            setDataComment({
                ...dataComment,
                comment: value,
            });
        }
    };

    useEffect(() => {
        setDataComment({
            ...dataComment,
            files: listAcceptFiles,
            errorFiles: listErrorFiles,
            fileRejections: listfileRejections,
            isCheckfileMax: listErrorFiles?.length > 0,
        });
    }, [listAcceptFiles, listErrorFiles, listfileRejections]);

    const onClickUploadComment = () => {
        if (dataComment?.comment || dataComment?.files.length > 0) {
            const params = {
                login: userInfoAruze?.login,
                request_id,
                ...dataComment,
            };

            dispatch(commentActions.createComment(params));

            setDataComment({
                comment: '',
                files: [],
                errorFiles: [],
                fileRejections: [],
                isCheckfileMax: false,
                isCheckTypeFileNotSupported: false,
            });

            resetField('comment');
            setDisable(false); 
            setlistAcceptFiles([]);
            setlistErrorFiles([]);
            setlistfileRejections([]);
        }
    };

    async function handleDownloadFile(attachmentID) {
        const data = await downloadFileRequest({
            request_id,
            attachment_ids: [attachmentID],
        });
        const result = data?.data?.result;
        if (result?.RESULT == 'SUCCESS' && result?.list_file && result?.list_file.length > 0) {
            result?.list_file.map((item) => {
                var a = window.document.createElement('a');
                a.href = 'data:application/octet-stream;base64,' + item?.b64_file;
                a.download = `${item?.file_name}`;
                a.click(); // IE: "Access is denied"; see: https://connect.microsoft.com/IE/feedback/details/797361/ie-10-treats-blob-url-as-cross-origin-and-denies-access
            });
        }
    }

    useEffect(() => {
        if (isReload) {
            dispatch(commentActions.actionResetDataComment());
        }
    }, [isReload]);

    const statusComment = useSelector((state) => state.comment.status);
    const dataCreateComment = useSelector((state) => state.comment.dataCreateComment);

    const checkTypeFile = (nameFile) => {
        const splitFile = nameFile.split('.');
        const endingFile = splitFile[splitFile.length - 1];
        return endingFile;
    };

    useEffect(() => {
        const { isCreateComment } = statusComment;
        if (isCreateComment) {
            // getDataCommentDetail(+id);
            handleAddTagUser(dataCreateComment);
        }
    }, [statusComment]);

    const handleAddTagUser = async (data) => {
        setLoadingAddTag(true);
        const payload = {
            data: {
                login: userInfoAruze?.login,
                id: +data?.message_id,
                params: {
                    request_id: +id ?? undefined,
                    user_ids: selectUserShow?.map((i) => i.id) ?? [],
                },
            },
            key: 'mail.message',
            method: 'hashtag_user_for_comment',
        };
        const result = await commonApi(payload);

        if (result?.data?.result?.RESULT === 'SUCCESS') {
            setIsReloadFiles(true);
            setSelectUserShow([]);
            setLoadingAddTag(false);
        } else {
            toastFail(result?.data?.result?.MESSAGE ?? t('gan_the_khong_thanh_cong'));
            setLoadingAddTag(false);
        }
    };
    // useEffect(() => {
    //     getDataCommentDetail(+id);
    // }, []);

    // const getDataCommentDetail = (request_id) => {
    //     const payload = {
    //         login: currentUser,
    //         id: +request_id,
    //         org_level: 4,
    //     };
    //     dispatch(commentActions.actionGetListDataComment(payload));
    // };

    const handleShowTypeFile = (type) => {
        switch (type) {
            case 'xlsx' || 'xls':
                return iconExcelFile;
            case 'docx' || 'doc':
                return iconDocxFile;
            case 'pdf':
                return icons.pdfIcon;
            case 'pptx' || 'ppt':
                return iconPPFile;
            case 'gif':
                return iconGIF;
            default:
                return icons.imgIcon;
        }
    };

    const handleChange = (fielName, content, contentLengt) => {
        handleDataComment('comment', content);
        return setDisable(Boolean(content));
    };

    const { getRootProps, getInputProps, fileRejections, isDragActive } = useDropzone({
        accept: acceptFileUpload,
        onDrop: (acceptedFiles) => {
            handleSetFile(acceptedFiles);
        },
    });

    const handleSetFile = (files) => {
        handleDataComment(
            'files',
            files.map((file) =>
                Object.assign(file, {
                    preview: URL.createObjectURL(file),
                })
            )
        );
        setIsDrag(false);
    };

    function removeItem(lastModified) {
        const tmpArray = stateComment?.files;
        const index = stateComment?.files.findIndex((item) => item?.lastModified === lastModified);
        if (index !== -1) {
            tmpArray.splice(index, 1);
        }
        return handleDataComment('files', tmpArray, true);
    }

    function handleRemoveList(type) {
        if (type === 'size') {
            setlistErrorFiles([]);
            setDataComment({
                ...dataComment,
                errorFiles: [],
                isCheckfileMax: false,
            });
        }
        if (type === 'type') {
            setlistfileRejections([]);
            setDataComment({
                ...dataComment,
                fileRejections: [],
                isCheckTypeFileNotSupported: false,
            });
        }
    }

    const handleChangeTab = (event, newValue) => {
        setValueTab(newValue);
    };

    const handleClickComment = () => {
        if (stateComment?.errorFiles && stateComment?.errorFiles?.length > 0) {
            const item = stateComment?.errorFiles[0];
            if (item.size > 10485760) {
                setErrorMessage(t('dung_luong_vuot_qua_10mb'));
            } else {
                setErrorMessage(t('vui_long_xoa_file_loi'));
            }
            return;
        }

        onClickUploadComment();
    };

    const onClickShowListFile = (files = []) => {
        setListFilesView(files);
        setIsVisible(true);
    };
    const onClose = () => {
        setIsVisible(false);
        setListFilesView([]);
    };

    const handleClickFile = (item) => {
        handleDownloadFile(item?.id);
    };
    const handleFocusComment = () => {
        //to do
    };

    const handleShowAddTag = () => {
        setOpenPopup(true);
        setTypeDialog('add-tag');
    };
    const handleCloseAddTag = (action) => {
        setOpenPopup(false);
        setTypeDialog('');
        setCurrentUserListShow([]);
        if (action) {
            setIsReloadFiles(true);
        }
    };

    const handleShowPopupListTag = (value) => {
        setTagIdComment(value?.id);
        setTypeDialog('list-tag');
        setOpenPopup(true);
        setCurrentUserListShow(value);
    };

    return (
        <>
            {loadingRequestMessages ? (
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: 150,
                    }}
                >
                    <CircularProgress />
                </div>
            ) : (
                <React.Fragment>
                    {typeDialog === 'list-tag' && (
                        <ListTagDialog
                            openDialog={openPopup}
                            closeDialog={handleCloseAddTag}
                            tagIdComment={tagIdComment}
                            id={id}
                            typeDialog={typeDialog}
                            data={currentUserListShow}
                        />
                    )}
                    {typeDialog === 'add-tag' && (
                        <AddTagDialog
                            openDialog={openPopup}
                            closeDialog={handleCloseAddTag}
                            id={id}
                            typeDialog={typeDialog}
                            selectUserShow={selectUserShow}
                            setSelectUserShow={setSelectUserShow}
                        />
                    )}

                    <Box style={{ position: 'relative' }}>
                        <div className={classes.divTag} style={{
                            position: 'absolute',
                            bottom: 20,
                            right: 115,
                        }}>
                            <Box className={classes.boxTag}>
                                <ShowListTag
                                    handleShow={handleShowAddTag}
                                    selectUserShow={selectUserShow}
                                />
                                <Box
                                    onClick={handleShowAddTag}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                    }}
                                >
                                    <img src={icons.addTag} width={36} height={36} alt='addTag' />
                                </Box>
                                {/* <img src={icons.Paperclip} width={24} height={24} alt='addTag' /> */}
                                <Box
                                    {...getRootProps()}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                    }}
                                >
                                    <input {...getInputProps()} />
                                    <img src={icons.Paperclip} width={24} height={24} alt='addTag' />
                                </Box>
                            </Box>
                        </div>
                        {/* <TinyMCEFieldCustom
                            isHighLight={isDrag}
                            value={statusComment.isCreateComment ? '' : false}
                            title={t('binh_luan')}
                            placeholder={t('binh_luan')}
                            control={control}
                            handleOnChange={handleChange}
                            disabled={isCheckProfilePage}
                            multiline
                            rows={4}
                            name='comment'
                            minHeight={200}
                        /> */}
                        <TextareaAutosizeCustom
                            isHighLight={isDrag}
                            title={t('binh_luan')}
                            placeholder={t('binh_luan')}
                            control={control}
                            name='comment'
                            error={_.get(errors, 'comment', '')}
                            handleOnChange={handleChange}
                            disabled={isCheckProfilePage}
                            rows={5}
                            multiline
                        />
                        <Box
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                marginTop: 12,
                                position: 'absolute',
                                bottom: 20,
                                right: -5,
                            }}
                        >
                            <Box
                                className={classes?.btnUpComment}
                                onClick={() =>
                                    stateComment?.files?.length > 0 || stateComment?.comment
                                        ? handleClickComment()
                                        : false
                                }
                            >
                                <Button size='small' disabled={!(disable ||
                                    stateComment?.comment ||
                                    stateComment?.files?.length > 0)}>
                                    {isReload || isReloadWork || loadingAddTag ?
                                        <CircularProgress size={20} color='#949494' /> :
                                        'Bình luận'}
                                </Button>
                            </Box>
                        </Box>
                    </Box>
                    {/* <Dropzone
                        onDrop={(acceptedFiles) => {
                            const newFiles =
                                acceptedFiles?.length > 0
                                    ? acceptedFiles.filter((i) => {
                                        const extension = i?.path?.split('.')?.at(-1);
                                        const isAccept = fileExtensions.includes(extension);

                                        return isAccept;
                                    })
                                    : [];
                            //
                            if (newFiles?.length > 0) {
                                handleSetFile(newFiles);
                            }
                        }}
                        // accept={'*'}
                        disabled={isCheckProfilePage}
                    >
                        {({ getRootProps, getInputProps, isDragActive }) => {
                            if (isDragActive) setIsDrag(true);
                            return (
                                <>
                                    {isDragActive ? (
                                        <div
                                            className='files-drag'
                                            style={{
                                                height: isDragActive ? 150 : '100%',
                                                marginTop: 12,
                                            }}
                                        >
                                            <div
                                                {...getRootProps()}
                                                className={`${isDragActive ? 'files-placeholder' : ''
                                                    } upload-incidents`}
                                            >
                                                <input {...getInputProps()} />
                                                <Typography className='txt-drop'>
                                                    {t('tha_file_tai_xuong_tai_day')}
                                                </Typography>
                                            </div>
                                        </div>
                                    ) : (
                                        <Box className={classes?.boxFloatRight}>
                                            <AttachFileComponent
                                                getRootProps={getRootProps}
                                                getInputProps={getInputProps}
                                                fileRejections={fileRejections}
                                            />
                                        </Box>
                                    )}
                                </>
                            );
                        }}
                    </Dropzone> */}
                    <PreviewFile handleRemoveFile={removeItem} listItem={stateComment?.files} />
                    <Grid container spacing={2} className={classes?.fileErrorContainer}>
                        <Grid item xs={12} md={6}>
                            {stateComment?.errorFiles?.length > 0 &&
                                stateComment?.isCheckfileMax && (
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
                                            className={classes?.imageClose}
                                            src={icons?.close}
                                        />
                                    </Box>
                                )}
                        </Grid>
                        <Grid item xs={12} md={6}>
                            {fileRejections &&
                                fileRejections?.length > 0 &&
                                stateComment?.isCheckTypeFileNotSupported && (
                                    <Box className={classes?.txtMaxFile}>
                                        <PreviewFile
                                            closed={true}
                                            listItem={listfileRejections}
                                            customColor='#ffd8d8'
                                        />
                                        <Typography className={classes?.txtUpCommentError}>
                                            {t('file_se_khong_duoc_gui_do_sai_dinh_dang')}
                                            <Typography>...</Typography>
                                        </Typography>
                                        <img
                                            onClick={() => handleRemoveList('type', false)}
                                            className={classes?.imageClose}
                                            src={icons?.close}
                                        />
                                    </Box>
                                )}
                        </Grid>
                    </Grid>
                    <FormHelperText className={classes.textErrorForm}>
                        {errorMessage ? errorMessage : ''}
                    </FormHelperText>

                    <Box className={`box-comment ${classes?.boxComment}`}>
                        <Box className={classes.tabStyles}>
                            <Tabs
                                value={valueTab}
                                onChange={handleChangeTab}
                                className={classes.TabsStyles}
                            >
                                <Tab
                                    label={'Nội dung'}
                                    className={classes.buttonTabStyles}
                                />
                                <Tab
                                    label={'Tệp đính kèm'}
                                    className={classes.buttonTabStyles}
                                />
                            </Tabs>
                        </Box>
                        {valueTab === 1 ?
                            messages.flatMap(m => m.attachments).map((item) => {
                                const typeFile = checkTypeFile(item?.name);
                                return (
                                    <Box className={classes.rootFileUpload}>
                                        <Box className={classes.Icon}>
                                            <div
                                                stlye={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                }}
                                            >
                                                <img
                                                    src={handleShowTypeFile(typeFile)}
                                                    className={classes.iconFileView}
                                                />
                                            </div>
                                        </Box>
                                        <Box className={`group-name-view ${classes.groupNameView}`}>
                                            <div style={{ display: 'flex' }} className='aaa'>
                                                <Typography
                                                    className={classes.titleFileNameView}
                                                    style={{ paddingTop: '2px' }}
                                                >
                                                    {item?.name ? item?.name : ''}
                                                </Typography>
                                                {item?.protected && (
                                                    <LockIcon style={{ width: '18px' }}></LockIcon>
                                                )}
                                            </div>
                                            <Box className={classes.groupInfo}>
                                                <Typography className={classes.time}>
                                                    {item?.create_date
                                                        ? convertDateStringToLocal(
                                                            item?.create_date
                                                        )
                                                        : moment(Date.now()).format(
                                                            'DD/MM/YYYY hh:mm'
                                                        )}
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Box className={classes.GroupAction}>
                                            <img
                                                src={icons.DownloadGrayFile}
                                                alt=""
                                                onClick={() => handleDownloadFile(item?.id)}
                                                style={{ cursor: 'pointer' }}
                                            />
                                            <Button
                                                size='medium'
                                                variant='outline'
                                                onClick={() =>
                                                    handlePreviewFile(item?.id, typeFile, id)
                                                }>
                                                Xem file
                                            </Button>
                                        </Box>
                                    </Box>
                                );
                            })
                            :
                            <div style={{ padding: '8px 0' }}>
                                {messages?.length > 0 &&
                                    messages.map((item) => {
                                        return (
                                            <Box className={classes?.boxContainerComment}>
                                                <Box className={classes.groupFlex}>
                                                    <img
                                                        className={classes.iconAccount}
                                                        src={
                                                            item?.write_uid?.avatar
                                                                ? getAvatarUrl(item?.write_uid)
                                                                : images?.avatarDefault
                                                        }
                                                    />
                                                    <Box className={`box-item-comment ${classes.boxItemComment}`}>
                                                        <Box className={classes.boxShowTag}>
                                                            <Box className={classes.groupFlexTitle}>
                                                                <Typography
                                                                    className={
                                                                        classes?.txtUserComment
                                                                    }
                                                                >
                                                                    {item?.write_uid?.name}
                                                                </Typography>
                                                                <Typography
                                                                    className={
                                                                        classes?.txtWriteDate
                                                                    }
                                                                >
                                                                    {convertDatetimeToDateMinutes(
                                                                        item?.write_date
                                                                    )}
                                                                </Typography>
                                                            </Box>
                                                            {item?.user_hashtag_ids?.length > 0 ? (
                                                                <ShowListTag
                                                                    selectUserShow={
                                                                        item?.user_hashtag_ids ?? []
                                                                    }
                                                                    handleShow={() =>
                                                                        handleShowPopupListTag(item)
                                                                    }
                                                                />
                                                            ) : null}
                                                        </Box>
                                                        <Typography className={classes?.txtComment}>
                                                            <div
                                                                dangerouslySetInnerHTML={{
                                                                    __html: replaceEnter(
                                                                        DOMPurify.sanitize(
                                                                            item?.comment
                                                                        )
                                                                    ),
                                                                }}
                                                                className={classes.richTextDiv}
                                                            ></div>
                                                        </Typography>
                                                        <Typography className={classes?.txtStatus}>
                                                            {item.contract_department_sign}
                                                        </Typography>
                                                        {item?.attachments?.length > 0 && (
                                                            item?.attachments?.map((file) => (
                                                                <li
                                                                    className={classes.fileName}
                                                                    onClick={() => {
                                                                        const typeFile = checkTypeFile(file?.name || '');
                                                                        const accpetPreview = ['jpg', 'jpge', 'png', 'pdf'];
                                                                        return accpetPreview.includes(typeFile)
                                                                            ? handlePreviewFile(file?.id, typeFile, id)
                                                                            : handleDownloadFile(file?.id);
                                                                    }}
                                                                    style={{ cursor: 'pointer' }}
                                                                >
                                                                    {file?.name}
                                                                </li>
                                                            ))
                                                        )}
                                                    </Box>
                                                </Box>
                                                {/* waiting BE  add reply text , time  */}
                                                {/* <div className={classes.divReply}>
                                            <Typography className={classes.reply} onClick={()=>handleFocusComment()}>
                                                Phản hồi
                                            </Typography>
                                            <Typography className={classes.timeReply}>
                                                {checkTimeNews(item?.write_date)}
                                            </Typography>
                                           
                                    </div> */}
                                            </Box>
                                        );
                                    })}
                            </div>
                        }
                        <DialogListFile
                            openDialog={isVisible}
                            onCloseDialog={onClose}
                            loading={false}
                            handleClickFile={handleClickFile}
                            files={listFilesView}
                            isPreview={true}
                        />
                    </Box>
                </React.Fragment >
            )}
        </>
    );
};

export default CommentAndAttachComponent;

const ShowListTag = (props) => {
    const classes = useStyles();
    const { selectUserShow = [], handleShow, comment_id } = props;
    return (
        <div className={classes.groupAvatarFollower}>
            {selectUserShow?.map((i, index) => {
                const MAX_RIGHT = selectUserShow.length > 3 ? 40 : 30;
                const right =
                    selectUserShow.length > 3
                        ? `-${MAX_RIGHT - (10 + index * 10)}px`
                        : `${-10 * (selectUserShow?.length - 1) + index * 10}px`;
                return (
                    <>
                        {index < 3 && (
                            <Tooltip
                                title={
                                    <ShowToolTipInfo
                                        name={i.name}
                                        departmentName={i?.user_department_id?.name}
                                    />
                                }
                                arrow
                                placement='top-start'
                                TransitionComponent={Zoom}
                            >
                                <div
                                    className={classes.userFollower}
                                    style={{ zIndex: 2 + index, right, cursor: 'pointer' }}
                                    onClick={handleShow}
                                >
                                    <img
                                        src={i?.avatar ? i?.avatar : images?.avatarDefault}
                                        width={36}
                                        height={36}
                                        className={classes.avatarFollower}
                                    />
                                </div>
                            </Tooltip>
                        )}
                    </>
                );
            })}
            {selectUserShow?.length > 3 && (
                <div
                    className={classes.userFollowerFisrt}
                    style={{ zIndex: 10, right: 0 }}
                    onClick={handleShow}
                >
                    <Typography className={classes.textCount}>
                        +{selectUserShow.length - 3}
                    </Typography>
                </div>
            )}
        </div>
    );
};
