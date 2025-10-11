import PageComponent from '@helpers/PageComponent';
import React, { useCallback, useEffect, useState } from 'react';
import { LoadingHelper, BoxHeader, SelectFieldDefault, TextFieldDefault } from '@helpers/';
import { useForm } from 'react-hook-form';
import GroupButton from '@helpers/GroupButton';
import { Box, debounce, Grid, Typography } from '@material-ui/core';
import * as _ from 'lodash';
import { convertDatetimeToDateMinutes, toastFail, toastSuccess } from '@commons/utils';
import CheckboxLabelcustom from '@helpers/CheckboxLabel';
import TextareaAutosizeCustom from '@helpers/CommonDialog/TextFieldArea';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import useStyles from './styles';
import ImageUpload from './ImageUpload';
import validate from './validate';
import { yupResolver } from '@hookform/resolvers/yup';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { convertObjectValue, convertDataList, convertDateStringToLocal } from '@constants/shared';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory, useParams, useLocation } from 'react-router';
import DialogNews from './DialogNews';
import clsx from 'clsx';
import CommentAndAttachComponent from '../../Admin/NewCreateProFileComponentNew/ListInfo/CommentAndAttachment';
import { uploadFileToBlobAuze } from '@services/apis/uploadFile';
import { useTranslation } from 'react-i18next';
import Select from '@newCommon/Select';
import Button from '@newCommon/Button';
import TextField from '@newCommon/TextField';
import * as settingCommonAction from '@services/actions/settingCommon';
import { useDispatch } from 'react-redux';
import { useGetWindowSize } from '@hook/useGetWindowSize';
import icons from '@assets/icon';

const CreateNewsComponent = (props) => {
    const classes = useStyles();
    const dispatch = useDispatch();
    const { ButtonOutLine, ButtonAccept } = GroupButton;
    // form for search
    const {
        values,
        handleSubmit,
        register,
        control,
        getValues,
        formState: { errors },
        setError,
        setValue,
        reset,
        clearErrors,
        watch,
    } = useForm({
        resolver: yupResolver(validate),
    });

    const location = useLocation();
    const urlParams = new URLSearchParams(location.search);
    const actionType = urlParams.get('actionType');

    //
    const { id } = useParams();
    const userInfo = getUserInfoAruze();
    const history = useHistory();
    const { t } = useTranslation();
    const { isTablet } = useGetWindowSize();

    const [isLoading, setIsLoading] = useState(false);
    const [searching, setSearching] = useState(false);
    const [isHighlight, setIsHighlight] = useState(false);
    const [isVideo, setIsVideo] = useState(false);
    const [dataSearchKindNews, setDataSearchKindNews] = useState([]);
    const [listKindNews, setListKindNews] = useState([]);
    const [typeDialog, setTypeDialog] = useState('');
    const [dataDetail, setDataDetail] = useState({
        DATA: {},
        VIEW: {},
    });
    const [isView, setIsView] = useState(false);
    const [isApprove, setIsApprove] = useState(false);
    const [listDataComment, setListDataComment] = useState([]);
    const [isLoadingComment, setIsLoadingComment] = useState(false);
    const [dateTime, setDateTime] = useState(convertDateStringToLocal(new Date()));
    // list selection kind news
    const convertListKindNews = listKindNews?.length > 0 ? convertDataList(listKindNews, true) : [];

    const dataOptionKindNews =
        dataSearchKindNews?.length > 0
            ? convertDataList(dataSearchKindNews, true)
            : convertListKindNews;

    const [openDialog, setOpenDialog] = React.useState(false);

    // Bình luận
    const [dataComment, setDataComment] = useState({
        comment: '',
        files: [],
        errorFiles: [],
        fileRejections: [],
        isCheckfileMax: true,
        isCheckTypeFileNotSupported: true,
    });
    const [isReloadComment, setIsReloadComment] = useState(false);
    const [isPreview, setIsPreview] = useState(false);
    const [listAcceptFiles, setlistAcceptFiles] = useState([]);
    const [listErrorFiles, setlistErrorFiles] = useState([]);
    const [listfileRejections, setlistfileRejections] = useState([]);
    const [txtMaxFile, setTxtMaxFile] = useState('');

    const dataDefault = {
        kind_of_news: null,
        name: '',
        summary: '',
        content: '',
        hot_news: false,
        avatar: '',
        create_date: convertDateStringToLocal(new Date()),
        isNotRequireAvatar: false,
    };

    useEffect(() => {
        if (actionType === 'approved') {
            setIsPreview(true);
        }
        if (actionType === 'edit') {
            setIsView(true);
        }
    }, [actionType]);

    useEffect(() => {
        // Set breadcrumb for news list page
        dispatch(settingCommonAction.setBreadcrumb([
            { label: 'EWH', path: PATH_ROUTE.homePage },
            { label: 'Bản tin', path: PATH_ROUTE.newsPost },
            { label: isView ? 'Xem bài viết' : id ? 'Chỉnh sửa bài viết' : 'Thêm bài viết' }
        ]));
        // Set show icon back for news list page
        dispatch(settingCommonAction.setShowIconBack(false));
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [isView]);

    useEffect(() => {
        reset(dataDefault);
        checkRoleApproveUser();
    }, []);
    // lay du lieu chi tiet tin tuc
    useEffect(() => {
        if (id) {
            fetchDataDetail(id);
        }
    }, [id]);

    const onSendRefuse = (reason) => {
        const payloadSendApprove = {
            data: {
                login: userInfo.login,
                params: {
                    id: id ? +id : false,
                    reason_refuse: reason || '',
                },
            },
            key: 'insider.news',
            method: 'refuse_insider_news',
        };

        commonApi(payloadSendApprove)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;

                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    toastSuccess(MESSAGE ? MESSAGE : t('tu_choi_phe_duyet_thanh_cong'));
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('tu_choi_phe_duyet_khong_thanh_cong'));
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : t('loi_xay_ra_khi_tu_choi_phe_duyet')
                );
            })
            .finally(() => {
                fetchDataDetail(id);
                getListDataComment(id);
                setOpenDialog(false);
            });
    };

    const fetchDataDetail = (id) => {
        const payload = {
            data: {
                login: userInfo.login,
                params: {
                    id: +id,
                    increase_view: false,
                },
            },
            key: 'insider.news',
            method: 'get_insider_news_detail',
        };
        setIsLoading(true);
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    setDataDetail(DATA);
                    handleSetDataDetail(DATA?.DATA);
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('da_co_loi_xay_ra_khi_lay_chi_tiet_bai_dang'));
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : t('da_co_loi_xay_ra_khi_lay_chi_tiet_bai_dang')
                );
            })
            .finally(() => {
                setIsLoading(false);
            });
    };
    //
    const handleCheckFileMax = (bool, check) => {
        setDataComment({
            ...dataComment,
            isCheckfileMax: bool,
        });
        if (check) {
            setlistErrorFiles([]);
        }
    };
    const handleCheckTypeSupported = (bool, check) => {
        setDataComment({
            ...dataComment,
            isCheckTypeFileNotSupported: bool,
        });
        if (check) {
            setlistfileRejections([]);
        }
    };
    const handleChangefileRejections = (item) => {
        setlistfileRejections([...listfileRejections, ...item]);
    };
    let listAgree = [];

    const handleDataComment = (key, value, remove) => {
        let listError = [];
        // Đảm bảo listAgree luôn được tạo mới trong scope này
        // let listAgree = [];
        if (key === 'files') {
            if (!_.isEmpty(value)) {
                value.forEach((item) => {
                    if (item.size > 10485760) {
                        listError = [...listError, item];
                        setTxtMaxFile(t('file_se_khong_duoc_gui_do_vuot_qua_10mb'));
                    } else {
                        listAgree = [...listAgree, item];
                    }
                });
                if (remove) {
                    setlistErrorFiles([]);
                    setlistAcceptFiles([...listAgree]);
                    setlistfileRejections([]);
                    setDataComment({
                        ...dataComment,
                        files: [...listAgree],
                        isCheckfileMax: false,
                        isCheckTypeFileNotSupported: false,
                    });
                } else {
                    setlistErrorFiles([...listErrorFiles, ...listError]);
                    setlistAcceptFiles([...listAcceptFiles, ...listAgree]);
                    setDataComment({
                        ...dataComment,
                        files: [...dataComment.files, ...listAgree],
                        errorFiles: [...listErrorFiles, ...listError],
                    });
                }
            } else {
                setDataComment({
                    ...dataComment,
                    files: [],
                    errorFiles: [],
                    isCheckfileMax: false,
                });
            }
        }
        if (key === 'comment') {
            setDataComment(prev => ({
                ...prev,
                comment: value,
            }));
        }
    };
    const onClickUploadComment = () => {
        if (dataComment?.comment || dataComment?.files.length > 0) {
            setIsLoadingComment(true);
            const formDataCreate = new FormData();
            formDataCreate.append('login', userInfo?.login);
            formDataCreate.append('insider_news_id', +id);
            formDataCreate.append('comment', dataComment.comment);
            if (dataComment?.files?.length > 0) {
                for (let i = 0; i < dataComment.files.length; i++) {
                    formDataCreate.append('file', dataComment.files[i]);
                }
            }

            setDataComment({
                comment: '',
                files: [],
                errorFiles: [],
                fileRejections: [],
                isCheckfileMax: false,
                isCheckTypeFileNotSupported: false,
            });
            setlistAcceptFiles([]);
            setlistErrorFiles([]);
            setlistfileRejections([]);
            handleCreateComment(formDataCreate);
        }
    };
    async function handleDownloadFile(attachmentID) {
        const data = await commonApi({
            data: {
                login: userInfo.login,
                params: {
                    insider_new_id: +id,
                    attachment_ids: [attachmentID],
                },
            },
            key: 'insider.news',
            method: 'action_download_attachment',
        });
        const result = data?.data?.result;
        if (
            result?.RESULT == 'SUCCESS' &&
            result?.DATA?.list_file &&
            result?.DATA?.list_file.length > 0
        ) {
            result?.DATA?.list_file.map((item) => {
                // eslint-disable-next-line no-undef
                var a = window.document.createElement('a');
                a.href = 'data:application/octet-stream;base64,' + item?.b64_file;
                a.download = `${item?.file_name}`;
                a.click();
                // IE: "Access is denied"; see: https://connect.microsoft.com/IE/feedback/details/797361/ie-10-treats-blob-url-as-cross-origin-and-denies-access
            });
        } else {
            toastFail(result?.MESSAGE ? result?.MESSAGE : t('khong_tai_duoc_file_binh_luan'));
        }
    }
    const onClickSave = (values) => {
        const { type = '', avatar = '' } = values;
        if (type) {
            setTypeDialog(type);
            return setOpenDialog(true);
        }
        if (!avatar) {
            delete values.avatar;
        }
        if (isVideo) {
            if (!values.video_link) {
                setError('video_link', { type: 'custom', message: 'Vui lòng nhập link video' });
                return;
            }
            const urlRegex = /^(https?:\/\/[^\s]+)$/i;

            if (!urlRegex.test(values.video_link.trim())) {
                setError('video_link', { type: 'custom', message: 'Vui lòng nhập đúng định dạng' });
                return;
            }
        }
        handleActionNews(values);
    };

    const onPreview = (values) => {
        if (!id && !isView && isVideo) {
            if (!values.video_link) {
                setError('video_link', { type: 'custom', message: 'Vui lòng nhập link video' });
                return;
            }
            const urlRegex = /^(https?:\/\/[^\s]+)$/i;

            if (!urlRegex.test(values.video_link.trim())) {
                setError('video_link', { type: 'custom', message: 'Vui lòng nhập đúng định dạng' });
                return;
            }
        }
        setIsPreview(true);
        setIsView(true);
    };
    const handleHighlight = (e) => {
        if (isView) return;
        setIsHighlight(!isHighlight);
        setValue('hot_news', !isHighlight);
    };
    const handleChangeVideo = (e) => {
        if (isView) return;
        setIsVideo(!isVideo);
        setValue('video_news', !isVideo);
        setValue('video_link', '');
    };
    const onChangeSearch = (params) => {
        setSearching(false);
    };

    const handleOnChangeTitle = (e, val) => {
        setValue('name', val);
    };

    const handleOnChangeVideoLink = (e, val) => {
        setValue('video_link', val);
    };
    const handleOnChangeContent = (e, val, _, edtior) => {
        setValue('content', edtior.getContent());
        setValue('content_preview', edtior?.getContent({ format: 'text' }));
    };
    const handleOnChangeContentBrief = (e, val) => {
        setValue('summary', val);
    };

    const handleOnChangeReason = (e, val) => {
        setValue('reason', val);
    };

    const handleCancel = () => {
        if (id) {
            return fetchDataDetail(id);
        }
        history.push(PATH_ROUTE.newsPost);
    };

    const textfieldReason = () => {
        return <TextareaAutosizeCustom
            placeholder={'Nội dung duyệt'}
            control={control}
            name='reason'
            error={_.get(errors, 'reason', '')}
            handleOnChange={handleOnChangeReason}
            rows={4}
        />;
    };

    const styleCustomOutlineNoId = {
        button: {
            padding: '10px 16px !important',
            border: '1px solid #EB5757',
            width: 120,
            height: 36,
            marginLeft: 0,
        },
        title: {
            color: '#EB5757',
        },
    };

    const styleCustom = {
        button: {
            width: 120,
            background: 'rgb(255, 194, 14)',
            height: 36,
        },
        title: {
            color: '#ffffff',
        },
    };

    const styleCustomStartRequest = {
        button: {
            border: '1px solid  #4C8BFF',
            width: '132px !important',
            background: '#fff',
            height: 36,
            padding: 0,
        },
        title: {
            color: '#4C8BFF',
        },
    };

    const fetchDataSelection = (data) => {
        const payload = {
            data: {
                ...data,
                login: userInfo.login,  
                params: {
                    ...data?.params,
                    setting: true
                }
            },
            key: 'insider.news',
            method: 'get_kind_of_news',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    const { DATA: list = [] } = DATA;
                    setDataSearchKindNews(list);
                    if (Array.isArray(listKindNews) && listKindNews?.length <= 0) {
                        setListKindNews(list);
                    }
                } else {
                    toastFail(MESSAGE);
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : t('loi_xay_ra_khi_lay_danh_sach_nhom_tin')
                );
            })
            .finally(() => {
                setSearching(false);
            });
    };

    useEffect(() => {
        fetchDataSelection();
        reset();
    }, []);

    const handleClickSendApprove = () => {
        setValue('type', 'action_send');
    };

    const onClose = (action, type) => {
        if (typeDialog === 'action_approve' && type === 'refuse') {
            if (!getValues('reason')) {
                setError('reason', { type: 'custom', message: 'Vui lòng nhập lý do không duyệt' });
                return;
            } else {
                onSendRefuse(getValues('reason'));
            }
        } else {
            setOpenDialog(false);
            setTypeDialog('');
            setValue('type', '');
            clearErrors('reason');
            if (action) {
                fetchDataDetail(id);
                getListDataComment(id);
            }
        }

    };

    const handleActionNews = (dataSubmit) => {
        setIsLoading(true);
        const tempDataSubmit = { ...dataSubmit };
        if (id) {
            const firstSlide = tempDataSubmit?.slideshow?.[0];
            const isNewImg = firstSlide && typeof firstSlide === 'string' && !firstSlide.startsWith('http');
            if (isNewImg) {
                tempDataSubmit.slideshow = {
                    uploaded: [],
                    new: tempDataSubmit.slideshow
                };
            }
        }
        let data = {
            login: userInfo.login,
            params: {
                data: {
                    ...tempDataSubmit,
                    kind_of_news_id: tempDataSubmit?.kind_of_news
                        ? +tempDataSubmit?.kind_of_news?.id
                        : null,
                },
            },
        };
        if (id) {
            data.params.id = +id;
        } else {
            delete data.params.id;
        }
        const payload = {
            data,
            key: 'insider.news',
            method: id ? 'update_insider_news' : 'create_insider_news',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = '', RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    toastSuccess(
                        MESSAGE
                            ? MESSAGE
                            : id
                                ? t('chinh_sua_bai_dang_thanh_cong')
                                : t('tao_moi_bai_dang_thanh_cong')
                    );
                    history.push(`${PATH_ROUTE.viewNews}/${parseInt(+DATA)}`);
                    fetchDataDetail(id);
                } else {
                    toastFail(
                        MESSAGE
                            ? MESSAGE
                            : id
                                ? t('chinh_sua_bai_dang_khong_thanh_cong')
                                : t('tao_moi_bai_dang_khong_thanh_cong')
                    );
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : id
                            ? t('da_co_loi_khi_chinh_sua')
                            : t('da_co_loi_khi_tao_moi')
                );
            })
            .finally(() => {
                setIsLoading(false);
                if (id) {
                    fetchDataDetail(id);
                }
            });
    };

    const handleSetDataDetail = (data) => {
        setIsView(true);
        setValue('isNotRequireAvatar', true);
        setIsHighlight(data?.hot_news);
        setIsVideo(data?.video_news);
        setValue('avatar', data?.avatar);
        setValue('slideshow', data?.slideshow);
        setValue('hot_news', data?.hot_news);
        setValue('content_preview', data?.content);
        setValue('video_link', data?.video_link);
        let res;
        if (_.isEmpty(data)) return;
        const listKey = Object.keys(data);
        if (listKey?.length > 0) {
            listKey?.forEach((key) => {
                const keySplit = key.split('_');
                if (typeof data[key] === 'object') {
                    res = convertObjectValue(data[key], true);
                    if (!_.isEmpty(res) && res?.id && res?.label !== '') {
                        setValue(key, res);
                    }
                }
                if (typeof data[key] === 'string' && key !== 'avatar') {
                    res = data[key] ? data[key] : '';
                    setValue(key, res);
                }
                if (typeof data[key] === 'number') {
                    res = data[key] ? data[key] : 0;
                    setValue(key, res);
                }
                if (keySplit[keySplit.length - 1] === 'date') {
                    setValue(key, convertDateStringToLocal(data[key]));
                    setDateTime(convertDateStringToLocal(data[key]));
                }
            });
        }
    };
    // STATE PROJECT STYLE
    const dataViewState = dataDetail?.DATA?.state?.light_mode;
    // background color state
    const bgColorStatus = dataViewState?.bg_color ? dataViewState?.bg_color : '';
    // border state
    const borderStatus =
        dataViewState?.border_color && dataViewState?.border_color !== ''
            ? `1px solid ${dataViewState.border_color}`
            : '';
    // text color state
    const colorTextStatus = dataViewState?.label_color ? dataViewState?.label_color : '';
    // label state project
    const labelStatus = dataDetail?.DATA?.state?.name || '';

    const checkRenderStyle = (key) => {
        switch (key) {
            case 'small':
                return styles.btnSmall;
            default:
                return styles.btnLarge;
        }
    };

    const handleActionNewButton = (key) => {
        if (key === 'edit') {
            setIsPreview(false);
            return setIsView(false);
        }
        if (key === 'action_set_draft') {
            return handleChangeToDraft();
        }
        setValue('type', key);
        setTypeDialog(key);
        setOpenDialog(true);
    };

    const handleChangeToDraft = () => {
        let data = {
            login: userInfo.login,
            params: {
                id: id ? +id : null,
            },
        };
        const payload = {
            data,
            key: 'insider.news',
            method: 'set_draft_insider_news',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = '', RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    toastSuccess(MESSAGE ? MESSAGE : t('chuyen_bai_dang_ve_ban_nhap_thanh_cong'));
                    fetchDataDetail(id);
                } else {
                    toastFail(
                        MESSAGE ? MESSAGE : t('chuyen_bai_dang_ve_ban_nhap_khong_thanh_cong')
                    );
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : t('da_co_loi_khi_chuyen_bai_dang_ve_ban_nhap')
                );
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    const isShowPreviewButton = id && isView ? true : false;

    useEffect(() => {
        setDataComment({
            ...dataComment,
            files: listAcceptFiles,
            errorFiles: listErrorFiles,
            fileRejections: listfileRejections,
            isCheckfileMax: listErrorFiles?.length > 0,
        });
    }, [listAcceptFiles, listErrorFiles, listfileRejections]);

    useEffect(() => {
        if (id) {
            getListDataComment(id);
        }
    }, [id]);

    const getListDataComment = (id) => {
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    id: +id,
                },
            },
            key: 'insider.news',
            method: 'get_messages_api',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    setListDataComment(DATA);
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('loi_xay_ra_khi_lay_danh_sach_binh_luan'));
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : t('loi_xay_ra_khi_lay_danh_sach_binh_luan')
                );
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    const handleCreateComment = (params) => {
        const payload = {
            data: params,
            key: 'insider.news',
            method: 'create_comment_insider_news',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    getListDataComment(id);
                    toastSuccess(MESSAGE ? MESSAGE : t('tao_moi_binh_luan_thanh_cong'));
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('tao_moi_binh_luan_khong_thanh_cong'));
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : t('da_co_loi_xay_ra_khi_tao_moi_binh_luan')
                );
            })
            .finally(() => {
                setIsLoadingComment(false);
            });
    };

    const checkRoleApproveUser = () => {
        const payload = {
            data: {
                login: userInfo.login,
            },
            key: 'insider.news',
            method: 'has_approve_insider_news',
        };
        commonApi(payload)
            .then((response) => {
                const { result = {} } = response.data;
                const { DATA, RESULT, MESSAGE, STATUS_CODE } = result;
                if (STATUS_CODE === '00' && RESULT === 'SUCCESS') {
                    setIsApprove(DATA);
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('da_co_loi_khi_kiem_tra_phan_quyen'));
                }
            })
            .catch((error) => {
                toastFail(
                    error?.data?.MESSAGE
                        ? error?.data?.MESSAGE
                        : t('da_co_loi_khi_kiem_tra_phan_quyen')
                );
            });
    };

    const renderLabelStatus = () => {
        switch (dataDetail?.DATA?.state?.code) {
            case 'draft':
                return <p className={classes.labelStatusDraft}>{dataDetail?.DATA?.state?.name}</p>;
            case 'approved':
                return <p className={classes.labelStatusApproved}>{dataDetail?.DATA?.state?.name}</p>;
            case 'refuse':
                return <p className={classes.labelStatusRefuse}>{dataDetail?.DATA?.state?.name}</p>;
            case 'wait_approve':
                return <p className={classes.labelStatusWaitApprove}>{dataDetail?.DATA?.state?.name}</p>;
        }
    };

    const getYouTubeEmbedUrl = (input) => {
        if (!input || typeof input !== 'string') return '';
        try {
            const url = new URL(input);
            const hostname = url.hostname.replace('www.', '');
            let videoId = '';

            if (hostname === 'youtu.be') {
                videoId = url.pathname.slice(1);
            } else if (
                hostname === 'youtube.com' ||
                hostname === 'm.youtube.com' ||
                hostname === 'youtube-nocookie.com'
            ) {
                if (url.pathname === '/watch') {
                    videoId = url.searchParams.get('v') || '';
                } else if (url.pathname.startsWith('/shorts/')) {
                    const parts = url.pathname.split('/');
                    videoId = parts[2] || '';
                } else if (url.pathname.startsWith('/embed/')) {
                    return input; // đã là link embed
                }
            }

            if (!videoId) return input;
            return `https://www.youtube.com/embed/${videoId}`;
        } catch (e) {
            return input;
        }
    };

    const convertImageToPreview = (value) => {
        return typeof value === 'string' && value?.startsWith('http') ? value : `data:image/jpeg;base64,${value}`;
    }

    const watched = watch(['content_preview', 'name', 'kind_of_news', 'summary', 'avatar']);
    const hasAny = watched.some(v => typeof v === 'string' ? v.trim() !== '' : !!v);

    return (
        <>
            <PageComponent
                showAll onClickSave={onClickSave}
                handleSubmit={handleSubmit}
                paddingX={isTablet && '0 24px'}>
                <DialogNews
                    open={openDialog}
                    type={typeDialog}
                    onClose={onClose}
                    dataForm={getValues()}
                    setIsLoading={setIsLoading}
                    textfieldReason={textfieldReason}
                />
                <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)} />
                {
                    isPreview ? (
                        <div className={classes.previewNews}>
                            <p className={classes.titlePreview}>Bản xem trước</p>
                            <p className={classes.titleNamePreview}>{getValues('name') || dataDetail?.DATA?.name}</p>
                            {
                                getValues('video_link') ?
                                    <div className={classes.videoPreviewContainer}>
                                        <img className={classes.imgPreview} src={
                                            convertImageToPreview(getValues('avatar') || dataDetail?.DATA?.avatar)
                                        }
                                            alt="avatar" />
                                        <img className={classes.playButton} src={icons.newBtnPlayVideo} />
                                    </div> :

                                    <img className={classes.imgPreview} src={
                                        convertImageToPreview(getValues('avatar') || dataDetail?.DATA?.avatar)
                                    }
                                        alt="avatar" />
                            }
                            <div className={classes.contentPreview} dangerouslySetInnerHTML={{ __html: getValues('content') || dataDetail?.DATA?.content }} />
                        </div>
                    ) :
                        <>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '34px', marginBottom: 39 }}>
                                <p className={classes.titleAddNews}>{isView ? 'Xem bài viết' : id ? 'Chỉnh sửa bài viết' : 'Thêm bài viết'}</p>
                                <p>{renderLabelStatus()}</p>
                            </div>
                            <Grid container spacing={3} className={classes.contentContainer}>
                                <Grid item xs={12} md={8} spacing={6}
                                    style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                    <p className={classes.titleInfoNews}>Thông tin bài viết</p>
                                    <div style={{ display: 'flex', gap: '24px' }}>
                                        {
                                            isView &&
                                            <TextField
                                                label={'Mã tin'}
                                                disabled={isView}
                                                textDefault={dataDetail?.DATA?.code}
                                                height={48}
                                                customWidth={413}
                                            />
                                        }
                                        <Select
                                            require
                                            control={control}
                                            name={'kind_of_news'}
                                            label={t('nhom_tin')}
                                            placeholder={t('chon_nhom_tin')}
                                            options={searching ? [] : dataOptionKindNews}
                                            onInputChange={_.debounce(onChangeSearch, 100)}
                                            isLoading={searching}
                                            isSearchable={true}
                                            width={isTablet ? '100%' : 413}
                                            height={48}
                                            disabled={isView}
                                            error={_.get(errors, 'kind_of_news', '')}
                                        />
                                    </div>
                                    {/* <Box style={{ paddingTop: '12px' }}>
                            </Box> */}
                                    <TextField
                                        label={t('tieu_de')}
                                        placeholder={t('nhap_tieu_de')}
                                        control={control}
                                        name='name'
                                        error={_.get(errors, 'name', '')}
                                        require
                                        handleOnChange={handleOnChangeTitle}
                                        disabled={isView}
                                        textDefault={dataDetail?.DATA?.name}
                                        height={48}
                                        maxLength={100}
                                    />

                                    <TextareaAutosizeCustom
                                        title={t('tom_tat')}
                                        placeholder={'Nội dung'}
                                        control={control}
                                        name='summary'
                                        require
                                        error={_.get(errors, 'summary', '')}
                                        handleOnChange={handleOnChangeContentBrief}
                                        rows={4}
                                        disabled={isView}
                                        textDefault={dataDetail?.DATA?.summary}
                                        maxLength={500}
                                    />
                                    <Grid item xs={12} md={12}>
                                        {/* <TinyMCEFieldCustom
                                            require
                                            // requireSignal
                                            handleOnChange={_.debounce(handleOnChangeContent, 300)}
                                            title={'Nội dung'}
                                            placeholder={t('nhap_noi_dung_bai_dang')}
                                            control={control}
                                            multiline
                                            rows={3}
                                            name='content_preview'
                                            error={_.get(errors, 'content_preview', '')}
                                            defaultValue={dataDetail?.DATA?.content}
                                            disabled={isView}
                                            initMCE={{
                                                menubar: true,
                                                plugins: [
                                                    'code',
                                                    'advlist autolink lists link charmap preview anchor',
                                                    'searchreplace visualblocks code fullscreen',
                                                    'insertdatetime media table paste code help wordcount image',
                                                    'textcolor colorpicker',
                                                ],
                                                toolbar:
                                                    'code | undo redo | styleselect | fontsizeselect | fontselect | alignleft aligncenter alignright alignjustify | outdent indent | bullist numlist | forecolor | backcolor',
                                                // 'removeformat | help',
                                                selector: 'textarea',
                                                paste_data_images: true,
                                                images_upload_credentials: true,
                                                automatic_uploads: false,
                                                block_unsupported_drop: false,
                                                file_picker_types: 'file image media',
                                                default_link_target: '_blank',
                                                target_list: false,
                                                font_formats:
                                                    'Andale Mono=andale mono,times; Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Oswald=oswald; Symbol=symbol; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva; Webdings=webdings; Wingdings=wingdings,zapf dingbats',
                                                content_style:
                                                    `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap'); body { font-family: Inter; font-size:14px; ${isView ? 'cursor: context-menu;' : ''}`,
                                                fontsize_formats:
                                                    '8px 10px 12px 14px 16px 18px 24px 32px 36px 40px 56px',
                                                file_picker_callback: function (cb, value, meta) {
                                                    var input = document.createElement('input');
                                                    input.setAttribute('type', 'file');
                                                    input.setAttribute('accept', 'image/*');
                                                    // input.setAttribute('multiple','true');
                                                    input.onchange = function () {
                                                        const formData = new FormData();
                                                        formData.append('login', userInfo.login);
                                                        for (let i = 0; i < this.files.length; i++) {
                                                            formData.append('file', this.files[i]);
                                                        }
                                                        uploadFileToBlobAuze(formData)
                                                            .then((response) => {
                                                                if (response) {
                                                                    const { data = {} } = response;
                                                                    const {
                                                                        RESULT = '',
                                                                        MESSAGE = '',
                                                                        DATA,
                                                                        STATUS_CODE = '',
                                                                    } = data;
                                                                    if (
                                                                        STATUS_CODE === '00' &&
                                                                        RESULT === 'SUCCESS' &&
                                                                        DATA?.length === 1
                                                                    ) {
                                                                        cb(DATA[0]?.url, { title: DATA[0]?.file });
                                                                    } else {
                                                                        toastFail(
                                                                            MESSAGE
                                                                                ? MESSAGE
                                                                                : t('da_co_loi_khi_upload_anh')
                                                                        );
                                                                    }
                                                                }
                                                            })
                                                            .catch((error) => {
                                                                console.error(error, '<<<<<<<<--- error');
                                                            });
                                                    };
                                                    input.click();
                                                },
                                            }}
                                        /> */}
                                        <TinyMCEFieldCustom
                                            require
                                            handleOnChange={_.debounce(handleOnChangeContent, 300)}
                                            title="Nội dung"
                                            placeholder={t("nhap_noi_dung_bai_dang")}
                                            control={control}
                                            name="content_preview"
                                            error={_.get(errors, "content_preview", "")}
                                            defaultValue={dataDetail?.DATA?.content}
                                            disabled={isView}
                                            styleComponent={{
                                                marginBottom: '40px'
                                            }}
                                            minHeight={600}
                                            showImageUpdate={true}
                                            onImageUploadBefore={async (files, info, uploadHandler) => {
                                                const formData = new FormData();
                                                formData.append('login', userInfo.login);
                                                for (let i = 0; i < files.length; i++) {
                                                    formData.append('file', files[i]);
                                                }
                                                try {
                                                    const response = await uploadFileToBlobAuze(formData);
                                                    const { data = {} } = response || {};
                                                    const { RESULT = '', MESSAGE = '', DATA, STATUS_CODE = '' } = data;
                                                    if (
                                                        STATUS_CODE === '00' &&
                                                        RESULT === 'SUCCESS' &&
                                                        DATA?.length >= 1
                                                    ) {
                                                        // SunEditor expects an array of { url, name }
                                                        uploadHandler({
                                                            result: DATA.map(f => ({
                                                                url: f.url,
                                                                name: f.file,
                                                            })),
                                                        });
                                                    } else {
                                                        toastFail(MESSAGE ? MESSAGE : t('da_co_loi_khi_upload_anh'));
                                                        uploadHandler(); // call with no args to cancel
                                                    }
                                                } catch (error) {
                                                    toastFail(t('da_co_loi_khi_upload_anh'));
                                                    uploadHandler();
                                                }
                                            }}
                                        />
                                    </Grid>
                                </Grid>
                                <Grid item xs={12} md={4}>
                                    <div className={classes.titleImgContainer}>
                                        <p className={classes.titleImg}>Hình ảnh</p>
                                        <span className={classes.required}>*</span>
                                    </div>

                                    <ImageUpload
                                        control={control}
                                        title={t('anh_bia')}
                                        setValue={setValue}
                                        getValues={getValues}
                                        disabled={isView}
                                        errors={errors}
                                        clearErrors={clearErrors}
                                        setError={setError}
                                        avatar={getValues('avatar') || dataDetail?.DATA?.avatar || ''}
                                        slideshow={getValues('slideshow') || dataDetail?.DATA?.slideshow || []}
                                    />
                                    <p className={classes.titleInfo}>Thông tin bổ sung</p>
                                    <div className={classes.divInfo}>
                                        <CheckboxLabelcustom
                                            label='Tin nổi bật'
                                            checked={isHighlight}
                                            handleChange={handleHighlight}
                                            disabled={isView || !isApprove}
                                        />
                                        <CheckboxLabelcustom
                                            label='Tin video'
                                            checked={isVideo}
                                            handleChange={handleChangeVideo}
                                            disabled={isView || !isApprove}
                                        />
                                        {
                                            isVideo ?
                                                <TextField
                                                    label={'Link video'}
                                                    placeholder='Link video'
                                                    disabled={isView || !isApprove}
                                                    width={311.75}
                                                    control={control}
                                                    name='video_link'
                                                    error={_.get(errors, 'video_link', '')}
                                                    require
                                                    maxLength={100}
                                                    handleOnChange={handleOnChangeVideoLink}
                                                    textDefault={dataDetail?.DATA?.video_link}
                                                    height={41}
                                                />
                                                :
                                                <></>
                                        }
                                    </div>
                                </Grid>
                                <Grid item xs={12} md={12}>
                                </Grid>
                                {id && (
                                    <Grid item xs={12} md={12}>
                                        <CommentAndAttachComponent
                                            stateComment={dataComment}
                                            isReload={isLoadingComment}
                                            handleCheckFileMax={handleCheckFileMax}
                                            handleCheckTypeSupported={handleCheckTypeSupported}
                                            txtMaxFile={txtMaxFile}
                                            handleChangefileRejections={handleChangefileRejections}
                                            messages={listDataComment?.length > 0 ? listDataComment : []}
                                            handleDataComment={handleDataComment}
                                            onClickUploadComment={onClickUploadComment}
                                            handleDownloadFile={handleDownloadFile}
                                            control={control}
                                            setValue={setValue}
                                            getValues={getValues}
                                        />
                                    </Grid>
                                )}
                            </Grid>
                        </>
                }
                <div className={classes.footer}>
                    {
                        !id && isPreview && isView &&
                        <p className={classes.buttonPreview}
                            onClick={() => {
                                setIsPreview(false);
                                setIsView(false);
                            }}
                        >Quay lại</p>
                    }
                    <Box className={classes.groupButton} style={{ display: isView ? 'none' : '' }}>
                        {
                            // id &&
                            <p className={classes.buttonPreview}
                                onClick={handleSubmit(onPreview)}
                            >{t('xem_truoc')}</p>
                        }
                        <Button
                            variant='outline'
                            type='submit'
                            onClick={() => {
                                setValue('type', '');
                            }}
                        >
                            {id && !isView ? 'Cập nhật' : t('luu_ban_nhap')}
                        </Button>
                        {!id && (
                            <Button
                                type='submit'
                                onClick={() => handleClickSendApprove()}
                                disabled={!hasAny}
                            >
                                {t('gui_duyet')}
                            </Button>
                        )}
                    </Box>
                    {id && isView && (
                        <Box
                            className={classes.divBtn}
                            style={{
                                display: dataDetail?.VIEW?.buttons?.length > 0 ? 'flex' : 'none',
                                alignItems: 'center',
                                gap: '18px',
                            }}
                        >
                            {
                                !isPreview && (
                                    <p className={classes.buttonPreview}
                                        onClick={onPreview}
                                    >{t('xem_truoc')}</p>
                                )
                            }
                            {Array.isArray(dataDetail?.VIEW?.buttons) &&
                                dataDetail?.VIEW?.buttons.map((item, index) => {
                                    let styleButtonApi;
                                    switch (item.key) {
                                        case 'edit':
                                            styleButtonApi = {
                                                variant: 'outline',
                                            };
                                            break;
                                        case 'action_refuse':
                                            styleButtonApi = {
                                                variant: 'fill',
                                            };
                                            break;
                                    }
                                    return (
                                        <Button
                                            variant={styleButtonApi?.variant}
                                            onClick={() => handleActionNewButton(item.key)}
                                        >
                                            {item?.name}
                                        </Button>
                                    );
                                })}
                        </Box>
                    )}
                </div>
            </PageComponent>
        </>
    );
};

export default CreateNewsComponent;

const ButtonCustom = (props) => {
    const { titleButton, style, onClick, isDisable } = props;

    return (
        <Button disabled={isDisable} onClick={onClick} style={style}>
            {titleButton}
        </Button>
    );
};

const styleButton = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '10px 16px',
    fontStyle: 'normal',
    fontWeight: 'normal',
    fontSize: 14,
    lineHeight: '16px',
    minWidth: 70,
    height: 40,
    borderRadius: 4,
};

const styles = {
    btnSmall: {
        ...styleButton,
        width: 120,
    },
    btnLarge: {
        ...styleButton,
        width: 162,
    },
};
