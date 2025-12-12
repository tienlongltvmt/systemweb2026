import React, { memo, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { withStyles } from '@material-ui/core/styles';
import TreeView from '@material-ui/lab/TreeView';
import TreeItem from '@material-ui/lab/TreeItem';
import Collapse from '@material-ui/core/Collapse';
import { useSpring, animated } from 'react-spring'; // web.cjs is required for IE 11 support
import { Box, CircularProgress, Typography } from '@material-ui/core';
import useStyles from './styles';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory, useParams, useLocation } from 'react-router';
import { icons } from '@assets';
import DialogListFile from '@helpers/DialogListFile';
import ItemTreeBusiness from './ItemTreeBusiness';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { getTokenAzure, getUserInfoAruze } from '@commons/storage';
import { API_END_POINT } from '@services/types/apiEndPoint';
import axios from 'axios';
import { toastFail } from '@commons/utils';
import AddReasonDialogComponent from '../../DialogHandle/AddReasonDialogComponent';
import ShowHistoryDialog from '../../DialogHandle/ShowHistoryDialog';
import { useTranslation } from 'react-i18next';
import CollapseDetail from '@newCommon/CollapseDetail';

function TransitionComponent(props) {
    const style = useSpring({
        from: { opacity: 0, transform: 'translate3d(20px,0,0)' },
        to: {
            opacity: props.in ? 1 : 0,
            transform: `translate3d(${props.in ? 0 : 20}px,0,0)`,
        },
    });

    return (
        <animated.div style={style}>
            <Collapse {...props} />
        </animated.div>
    );
}

TransitionComponent.propTypes = {
    /**
     * Show the component; triggers the enter or exit states
     */
    in: PropTypes.bool,
};

const StyledTreeItem = withStyles((theme) => ({
    iconContainer: {
        '& .close': {
            opacity: 0.3,
        },
    },
    group: {
        marginLeft: 0,
        gap: 8,
    },
    '& .MuiTreeItem-label': {
        marginLeft: 8,
    },
    '& .MuiTreeItem-label': {
        marginLeft: 8,
    },
}))((props) => (
    <Box>
        <TreeItem {...props} TransitionComponent={TransitionComponent} />
        {props.content}
    </Box>
));

const TreeBusiness = (props) => {
    const {
        children,
        additional_request,
        handleClickFile,
        setReload,
        showListUser,
        root_request_id,
        setTypeDialog,
        loadingSubtask,
        loadingAdditionalRequest,
        loadingSubTaskDetail,
        loadingRequestDetail,
        dataSource,
    } = props;
    const { t } = useTranslation();
    const { id } = useParams();
    const [checkedType, setCheckedType] = useState([]);
    const [dataAllIds, setDataAllIds] = useState([]);
    const [loadingExportExcell, setLoadingExportExcell] = useState(false);

    const history = useHistory();
    const [dataModalFile, setDataModalFile] = useState(false);
    const [openPopup, setOpenPopup] = useState(false);
    const [dataAction, setDataAction] = useState({
        type: '',
        data: null,
    });
    const changePageSubTask = (request_id) => {
        history.push({
            pathname: `${PATH_ROUTE.detailRequestNew}/${request_id}`,
        });
        setReload(true);
    };

    useEffect(() => {
        let subTaskIds = [];
        if (children?.length > 0) {
            children.map((i) => {
                subTaskIds = subTaskIds.concat(getIds(i.subtask));
            });
        }
        const additionalIds = getIds(additional_request);
        setDataAllIds([...subTaskIds, ...additionalIds]);
    }, []);

    const getIds = (data = []) => {
        if (data?.length <= 0) return [];
        const parentArray = data.map((item) => item.id);
        const childArray = data.map((item) => {
            return item?.additional_request?.length > 0
                ? item?.additional_request?.map((item) => item?.id)
                : [];
        });
        return [...childArray, ...parentArray].flatMap((item) => item);
    };

    const handleSelectedFileExport = (item) => {
        let array = [];
        const list_ids =
            item?.additional_request?.length > 0 ? item?.additional_request.map((i) => i.id) : [];
        const newArray = [...list_ids, item?.id];
        if (Array.isArray(checkedType) && !checkedType?.includes(item?.id)) {
            array = array.concat(checkedType, newArray);
            setCheckedType(array);
        } else {
            array = checkedType.filter((id) => !newArray.includes(id));
            setCheckedType(array);
        }
    };
    const handleExport = () => {
        setLoadingExportExcell(true);
        const formData = new FormData();
        formData.append('login', getUserInfoAruze()?.login);
        const params = {
            request_ids: checkedType?.length > 0 ? checkedType : dataAllIds,
        };
        formData.append('params', JSON.stringify(params));
        const xAccessToken = getTokenAzure();
        const headers = {
            Authorization: `Bearer ${xAccessToken}`,
            'Content-Type': 'application/json',
        };
        axios({
            url: `${API_END_POINT}/v2/common/download/request.request/export_request_processing_info`,
            method: 'POST',
            data: formData,
            responseType: 'blob', // important
            headers: headers,
        })
            .then((r) => {
                const url = window.URL.createObjectURL(new Blob([r.data]));
                const link = document.createElement('a');
                link.href = url;
                link.target = '_blank';
                link.setAttribute('download', `${root_request_id?.name}_Nội dung ý kiến.pdf`); //or any other extension
                document.body.appendChild(link);
                link.click();
                setLoadingExportExcell(false);
            })
            .catch((err) => {
                setLoadingExportExcell(false);
                toastFail('Đã có lỗi xảy ra khi tải file xuống');
            });
    };

    const classes = useStyles();
    const [ids, setIds] = React.useState([]);
    // const isCalling = useSelector((state) => state?.work?.status?.isCalling);
    const handleLoadMore = (key) => {
        const idExist = ids.findIndex((item) => item === key);
        const cloneIds = [...ids];
        if (idExist !== -1) {
            cloneIds.splice(idExist, 1);
        } else {
            cloneIds.push(key);
        }
        setIds(cloneIds);
    };
    // render rich text
    const onClickShowListFile = (attachments) => {
        setDataModalFile(attachments);
    };

    const onCloseModalFile = () => {
        setDataModalFile(false);
    };

    const handleShowPopupAction = (type, data) => {
        setDataAction({
            type,
            data,
        });
        setOpenPopup(true);
        setTypeDialog(type);
    };

    const handleClosePopupAction = (type) => {
        setOpenPopup(false);
        setDataAction({
            type: '',
            data: null,
        });
        setTypeDialog('');
        if (type === true) {
            setReload(true);
        }
    };

    return (
        <Box className={classes.root}>
            <>
                {loadingSubtask ? (
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minHeight: 120,
                        }}
                    >
                        <CircularProgress />
                    </div>
                ) : (
                    <>
                        <Box display={'flex'} justifyContent={'space-between'}>
                            <Typography className={classes.titleRootTree}>
                                {t('luong_xu_ly')}
                            </Typography>
                            <Typography onClick={loadingExportExcell ? undefined : handleExport}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              cursor: 'pointer',
                            }}
                            >
                              <img src={icons?.exportExcel} alt="export" />
                              <span>Xuất tệp</span>
                            </Typography>
                            {/* <ButtonContainer
                                isLoading={loadingExportExcell}
                                onClick={handleExport}
                                title={t('xuat_file')}
                            ></ButtonContainer> */}
                        </Box>

                        <Box style={{ paddingTop: '2px' }}>
                            {Array.isArray(children) && children?.length > 0 ? (
                                <TreeView
                                    className={classes.rootTrees}
                                    defaultCollapseIcon={
                                        <img
                                            className={classes.collapseIcon}
                                            src={icons?.arrowDown}
                                        />
                                    }
                                    defaultExpandIcon={
                                        <img
                                            className={classes.expandIcon}
                                            src={icons?.arrowDown}
                                        />
                                    }
                                >
                                    {Array.isArray(children) &&
                                        children?.length > 0 &&
                                        children?.map((item, index) => {
                                            return (
                                                <Box className={`style-trees ${classes.styleTrees}`}>
                                                    {/* <StyledTreeItem
                                                        nodeId={index}
                                                        label={item?.department?.name || ''}
                                                        key={index}
                                                    > */}
                                                      <CollapseDetail defaultShow={true} key={index} title={item?.department?.name || ''}>
                                                        {Array.isArray(item.subtask) &&
                                                            item?.subtask.length > 0 &&
                                                            item.subtask.map((child, index) => {
                                                                return (
                                                                    <StyledTreeItem
                                                                        nodeId={child.key}
                                                                        key={child.key}
                                                                        content={
                                                                            <>
                                                                                <ItemTreeBusiness
                                                                                    item={{
                                                                                        ...child,
                                                                                        number_of_artifacts: item.number_of_artifacts
                                                                                    }}
                                                                                    changePageSubTask={
                                                                                        changePageSubTask
                                                                                    }
                                                                                    showListUser={
                                                                                        showListUser
                                                                                    }
                                                                                    handleLoadMore={
                                                                                        handleLoadMore
                                                                                    }
                                                                                    ids={ids}
                                                                                    onClickShowListFile={
                                                                                        onClickShowListFile
                                                                                    }
                                                                                    handleSelectedFileExport={
                                                                                        handleSelectedFileExport
                                                                                    }
                                                                                    handleShowPopupAction={
                                                                                        handleShowPopupAction
                                                                                    }
                                                                                    loadingDetail={
                                                                                        loadingSubTaskDetail
                                                                                    }
                                                                                    checkedType={
                                                                                        checkedType
                                                                                    }
                                                                                    dataSource={dataSource}
                                                                                />
                                                                            </>
                                                                        }
                                                                    >
                                                                        {child?.children &&
                                                                            child?.children.length >
                                                                                0 &&
                                                                            child?.children.map(
                                                                                (item, key) => {
                                                                                    return (
                                                                                        <StyledTreeItem
                                                                                            nodeId={
                                                                                                item.id
                                                                                            }
                                                                                            key={
                                                                                                item.id
                                                                                            }
                                                                                            content={
                                                                                                <ItemTreeBusiness
                                                                                                    item={{
                                                                                                        ...item,
                                                                                                        number_of_artifacts: child.number_of_artifacts
                                                                                                    }}
                                                                                                    changePageSubTask={
                                                                                                        changePageSubTask
                                                                                                    }
                                                                                                    showListUser={
                                                                                                        showListUser
                                                                                                    }
                                                                                                    handleLoadMore={
                                                                                                        handleLoadMore
                                                                                                    }
                                                                                                    ids={
                                                                                                        ids
                                                                                                    }
                                                                                                    checkedType={
                                                                                                        checkedType
                                                                                                    }
                                                                                                    onClickShowListFile={
                                                                                                        onClickShowListFile
                                                                                                    }
                                                                                                    handleShowPopupAction={
                                                                                                        handleShowPopupAction
                                                                                                    }
                                                                                                    dataSource={dataSource}
                                                                                                />
                                                                                            }
                                                                                        />
                                                                                    );
                                                                                }
                                                                            )}
                                                                    </StyledTreeItem>
                                                                );
                                                            })}
                                                    </CollapseDetail>
                                                </Box>
                                            );
                                        })}
                                </TreeView>
                            ) : (
                                <div className={classes.styleNoTree}>
                                    {t('khong_co_ket_qua_xu_li')}
                                </div>
                            )}
                        </Box>
                    </>
                )}
                {loadingAdditionalRequest ? (
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minHeight: 120,
                        }}
                    >
                        <CircularProgress />
                    </div>
                ) : (
                    <>
                        {additional_request && additional_request?.length > 0 && (
                            <Box className={`root-trees ${classes.rootTrees}`}>
                                <Typography
                                    className={classes.titleRootTree}
                                    style={{ marginBottom: '16px' }}
                                >
                                    Công việc bổ sung
                                </Typography>
                                <div
                                    style={{
                                        display: 'flex',
                                        gap: 16,
                                        flexDirection: 'column',
                                        width: '100%',
                                    }}
                                >
                                    {additional_request.map((i, index) => {
                                        return (
                                            <>
                                                {
                                                    <ItemTreeBusiness
                                                        item={i}
                                                        changePageSubTask={changePageSubTask}
                                                        showListUser={showListUser}
                                                        handleLoadMore={handleLoadMore}
                                                        ids={ids}
                                                        onClickShowListFile={onClickShowListFile}
                                                        handleSelectedFileExport={
                                                            handleSelectedFileExport
                                                        }
                                                        checkedType={checkedType}
                                                        handleShowPopupAction={
                                                            handleShowPopupAction
                                                        }
                                                        loadingDetail={loadingRequestDetail}
                                                        dataSource={dataSource}
                                                    />
                                                }
                                            </>
                                        );
                                    })}
                                </div>
                            </Box>
                        )}
                    </>
                )}
                <DialogListFile
                    openDialog={!!dataModalFile}
                    onCloseDialog={onCloseModalFile}
                    // loading={isLoading}
                    handleClickFile={handleClickFile}
                    files={dataModalFile}
                    isPreview={true}
                />
                {dataAction.type === 'add-reason' && (
                    <AddReasonDialogComponent
                        openDialog={openPopup}
                        closeDialog={handleClosePopupAction}
                        typeDialog={dataAction.type}
                        id={dataAction?.data?.id}
                        dataSource={dataAction}
                    />
                )}
                {dataAction.type === 'show-history' && (
                    <ShowHistoryDialog
                        openDialog={openPopup}
                        closeDialog={handleClosePopupAction}
                        id={dataAction?.data?.id}
                        typeDialog={dataAction.type}
                    />
                )}
            </>
        </Box>
    );
};
export default memo(TreeBusiness);
