// created by vandao on 20/04/2022;
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, withRouter } from 'react-router';
import { compose } from 'redux';
import useStyles from './styles';
import Avatar from '@material-ui/core/Avatar';
import { Box, Grid, Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import { getUserInfoAruze } from '@commons/storage';
import { LoadingHelper } from '@helpers/';
import { convertDateToShow, getAvatarUrl } from '@constants/shared';
import images from '@assets/images';
import { toastFail } from '@commons/utils';
import DiagramOrganization from './DiagramOrganization';
import { useDispatch } from 'react-redux';
import { PATH_ROUTE } from '@constants/pathRoute';
import * as settingCommonAction from '@actions/settingCommon';
import icons from '@assets/icon';
import { GENDER_LABELS } from '@constants/gender';
import { MARITAL_STATUS_LABELS } from '@constants/maritalStatus';
import { Select, MenuItem } from '@mui/material';
import clsx from 'clsx';
import { getDataDiagram } from './DiagramOrganization/actions';
import PageComponent from '@helpers/PageComponent';
 import { useLocation } from 'react-router-dom';

const DetailUserContact = () => {
    const classes = useStyles();
    const { id } = useParams();
    const [dataDetail, setDataDetail] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const [dataDiagram, setDataDiagram] = useState(null);
    const [selectedPosition, setSelectedPosition] = useState('');
    const [open, setOpen] = useState(false);
    const login = getUserInfoAruze()?.login;
    const dispatch = useDispatch();
    const location = useLocation();

    const selectedIds = useMemo(() => {
        const params = new URLSearchParams(location.search);
        return params.getAll('selectedId').map(Number);
    }, [location.search]) || [];



    useEffect(() => {
        if (id) {
            const payload = {
                data: { 
                    login, 
                    params: { id: +id }, 
                    ...(selectedIds?.length > 0 && { search_department_ids: selectedIds })
                },
                key: 'hr.employee',
                method: 'get_contact_info',
            };
            handlerApiCommon(payload);
        }
    }, [id, selectedIds]);

    useEffect(() => {
        if (dataDetail?.positions?.length) {
            const mainPos = dataDetail.positions.find(p => p.is_main) || dataDetail.positions[0];
            setSelectedPosition(mainPos.id);
        }
    }, [dataDetail]);

    useEffect(() => {
        if(dataDetail) {
            // Set breadcrumb for news list page
            dispatch(settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: PATH_ROUTE.homePage },
                { label: 'Danh bạ', path: PATH_ROUTE.userContacts },
                { label: 'Thông tin nhân sự', path: `${PATH_ROUTE.userContacts}/${id}` }
            ]));
            return () => {
                dispatch(settingCommonAction.clearBreadcrumb());
            };
        }
    }, [dataDetail, dispatch, id]);

    const handlerApiCommon = async (payload) => {
        setIsLoading(true);
        try {
            const res = await commonApi(payload);
            const { data = {} } = res;

            if (data?.result?.RESULT === 'SUCCESS') {
                const detail = data?.result?.DATA?.DATA || {};
                setDataDetail(detail);

                if (detail?.positions?.length) {
                    const mainPos = detail.positions.find(p => p.is_main) || detail.positions[0];
                    const payloadDiagram = {
                        login: login,
                        params: {
                            employee_id: +id,
                            position_id: mainPos?.id,
                        },
                    };

                    const diagramData = await getDataDiagram(payloadDiagram);
                    setDataDiagram(diagramData || {});
                }
            } else {
                toastFail(data?.result?.MESSAGE || 'Lấy chi tiết nhân viên thất bại');
            }
        } catch (err) {
            const { data = {} } = err;
            const { error = {} } = data;
            toastFail(error?.result?.MESSAGE || 'Đã có lỗi xảy ra khi lấy chi tiết nhân viên');
        } finally {
            setIsLoading(false);
        }
    };

    const CustomArrowIcon = (props) => {
        return <img src={icons.arrowDown} alt="arrowDown"
                    className={clsx(classes.arrowDown, open && classes.iconOpen)} />;
    };

    const handleChangePosition = async (event) => {
        const positionId = event.target.value;
        setSelectedPosition(positionId);

        const payloadDiagram = {
            login: login,
            params: {
                employee_id: +id,
                position_id: positionId,
            },
        };

        try {
            const diagramData = await getDataDiagram(payloadDiagram);
            setDataDiagram(diagramData || {});
        } catch (error) {
            toastFail('Lỗi khi lấy sơ đồ với position mới');
        }
    };

    return (
        <PageComponent showAll>
            <Box className={classes.scrollBox}>
                <Box className={classes.detailContact}>
                    <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)} />

                    {/* Header */}
                    <Box className={classes.header}>
                        <Avatar
                            alt=""
                            src={dataDetail ? getAvatarUrl(dataDetail) : images?.avatarDefault}
                            className={classes.avatarMain}
                        />
                        <Box className={classes.nameRow}>
                            <Typography className={classes.name}>{dataDetail?.name}</Typography>
                            <img src={icons.verified} alt="verified" className={classes.verifiedIcon} />
                        </Box>
                        <Box className={classes.positionRow}>
                            {dataDetail?.positions?.length > 0 && (
                                <Select
                                    value={selectedPosition}
                                    onChange={handleChangePosition}
                                    className={classes.customSelectPosition}
                                    open={open}
                                    onOpen={() => setOpen(true)}
                                    onClose={() => setOpen(false)}
                                    IconComponent={CustomArrowIcon}
                                    renderValue={(selected) => {
                                        const pos = dataDetail.positions.find((p) => p.id === selected);
                                        if (!pos) return '';
                                        return (
                                            <span className={classes.truncateText}>
                                              {`${pos.job_name} - ${pos.department_name}`}
                                            </span>
                                        );
                                    }}
                                >
                                    {dataDetail.positions.map((pos) => (
                                        <MenuItem key={pos.id} value={pos.id}>
                                            <span className={classes.wrapText}>
                                                {`${pos.job_name} - ${pos.department_name}`}
                                            </span>
                                        </MenuItem>
                                    ))}
                                </Select>
                            )}

                            <LinkOutlook email={dataDetail?.work_email} customClass={classes.emailButton}/>
                        </Box>
                    </Box>

                    {/* Body */}
                    <Grid container spacing={2} className={classes.body}>
                        {/* Left: Info */}
                        <Grid item className={classes.leftCol}>
                            <Box className={classes.infoCard}>
                                <Typography className={classes.sectionTitle}>Thông tin cá nhân</Typography>
                                <ItemView title="Ngày sinh" text={convertDateToShow(dataDetail?.birthday)} />
                                <ItemView title="Giới tính" text={GENDER_LABELS[dataDetail?.gender] || ''} />
                                <ItemView title="Email công việc" text={dataDetail?.work_email} customClass={classes.emailText} />
                                <ItemView title="Email cá nhân" text={dataDetail?.private_email} customClass={classes.emailText} />
                                <ItemView title="SĐT công việc" text={dataDetail?.work_phone} />
                                <ItemView title="SĐT cá nhân" text={dataDetail?.mobile_phone} />
                                <ItemView title="Tình trạng hôn nhân" text={MARITAL_STATUS_LABELS[dataDetail?.marital_status] || ''} />
                                <ItemView title="Địa chỉ" text={dataDetail?.personal_address} />
                            </Box>

                            <Box className={classes.infoCard}>
                                <Typography className={classes.sectionTitle}>Thông tin công việc</Typography>
                                <ItemView title="Loại hợp đồng" text={dataDetail?.contract_type} customClass={classes.contractTypeCustom} />
                                <ItemView title="Chức danh" text={dataDiagram?.self?.job?.name} />
                                <ItemView title="Ngày vào công ty" text={convertDateToShow(dataDetail?.date_join_company)} />
                                <ItemView title="Địa chỉ làm việc" text={dataDetail?.address_office} />
                            </Box>
                        </Grid>

                        {/* Right: Diagram */}
                        <Grid item className={classes.rightCol}>
                            <DiagramOrganization dataDiagram={dataDiagram} loading={isLoading} />
                        </Grid>
                    </Grid>
                </Box>
            </Box>
        </PageComponent>
    );
};

export default compose(withRouter)(DetailUserContact);

const ItemView = ({ title, text, customClass = '' }) => {
    const classes = useStyles();
    return (
        <Grid container item className={classes.wrapInfo}>
            <Grid xs={4} className={classes.titleInfo}>
                {title}
            </Grid>
            <Grid xs={8} className={classes.textInfo}>
                {text && <div className={customClass}>{text}</div>}
            </Grid>
        </Grid>
    );
};

export const ItemLinkOutlook = ({ title = '', email = '' }) => {
    const classes = useStyles();

    return (
        <Grid container item className={classes.wrapInfo}>
            <Grid xs={4} className={classes.titleInfo}>
                {title}
            </Grid>
            <Grid xs={8} className={classes.textInfo}>
                <LinkOutlook email={email} />
            </Grid>
        </Grid>
    );
};

export const LinkOutlook = ({ email, customClass = '' }) => {
    const mailtoHref = `mailto:${email}?subject=SendMail&body=Description`;

    if(customClass){
        return <a href={mailtoHref} className={customClass}>
                    <img src={icons.emailButton} alt="email-icon" />
                    <p>Gửi email</p>
               </a>;
    } else {
        return <a href={mailtoHref} style={{overflowWrap: 'break-word'}}>{email}</a>;
    }
};
