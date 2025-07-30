import { LoadingHelper } from '@helpers/';
import PageComponent from '@commons/PageComponent';
import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Footer from './Footer';
import validate from './validate';
import useStyles from './styles';
import { Box, Grid, Typography } from '@material-ui/core';
import * as _ from 'lodash';
import CheckboxLabelcustom from '@helpers/CheckboxLabel';
import TableAttribute from './TableAttribute';
import { listOptionAction } from './data';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { toastFail, toastSuccess } from '@commons/utils';
import { useHistory, useParams } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import TextFieldDefault from '@commons/TextFieldDefault';

const CreateConfigAttribute = () => {
    const {
        formState: { errors },
        control,
        handleSubmit,
        reset
    } = useForm({ resolver: yupResolver(validate) });
    const classes = useStyles();

    const userInfo = getUserInfoAruze();
    const { id } = useParams();
    const history = useHistory();
    const [isLoadingPage, setIsLoadingPage] = useState(false);
    const [dataSubmit, setDataSubmit] = useState({
        code: '',
        name: '',
        // is_fund: false,
        // is_fund_advance: false,
        // is_submission_group: false,
        attribute_values: [],
    });
    const onClickSave = () => {
        setIsLoadingPage(true)
        const data = handleDataSubmit(dataSubmit);
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    values: {
                        ...data,
                    },
                },
                id: id ? +id : undefined,
            },
            key: 'bas.attribute',
            method: id ? 'update_attribute' : 'create_attribute',
        };

        commonApi(payload)
            .then((response) => {
                if(response?.data?.result?.RESULT === 'SUCCESS' && response?.data?.result?.STATUS_CODE ==='00'){
                    toastSuccess(response.data.result.MESSAGE ?? showMessage() + ' thành công')
                    if(id){
                        getDataDetail(id)
                    }else{
                        history.push(PATH_ROUTE.configurationAttribute)

                    }
                }else{
                    toastFail(response.data.result.MESSAGE ?? showMessage() + ' thất bại');
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : `Đã có lỗi xảy ra khi ${showMessage()}`);
                console.error(error);
            })
            .finally(() => {
                setIsLoadingPage(false)
            });
    };

    const showMessage = () => {
        if(id){
            return 'Chỉnh sửa thuộc tính'
        }
        return 'Tạo mới thuộc tính'
    }

    const handleDataSubmit = (data) => {
        return {
            ...data,
            active: data?.active?.value ?? undefined,
        };
    };

    const handleChangeValueSubmit = (name, value) => {
        setDataSubmit((old) => {
            return {
                ...old,
                [name]: value,
            };
        });
    };
    const handleChangeActive = (event) => {
        setDataSubmit((old) => {
            return {
                ...old,
                active: event,
            };
        });
    };

    useEffect(() => {
        if(id) {
            getDataDetail(id)
        }
    },[id])

    const getDataDetail = (id) => {
        setIsLoadingPage(true)
        const payload = {
            data: {
                login: userInfo?.login,
                id:+id,
                params:{}
            },
            key: 'bas.attribute',
            method: 'get_detail',
        };

        commonApi(payload)
            .then((response) => {
                if(response?.data?.result?.RESULT === 'SUCCESS' && response?.data?.result?.STATUS_CODE ==='00'){
                    const data = response?.data?.result?.DATA;
                    const newData = {
                        ...data,
                        active: listOptionAction.find(action => String(action.value) === String(data?.active))
                    }
                    reset(newData)
                    setDataSubmit(newData)
                }else{
                    toastFail(response.data.result.MESSAGE ??'Lấy dữ liệu thuộc tính thất bại');
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : 'Đã có lỗi xảy ra khi lấy dữ liệu thuộc tính');
                console.error(error);
            })
            .finally(() => {
                setIsLoadingPage(false)
            });
    }
    return (
        <PageComponent onClickSave={onClickSave} handleSubmit={handleSubmit}>
            <LoadingHelper openDialog={isLoadingPage} onCloseDialog={() => setIsLoadingPage(false)} />
            <Box className={classes.root}>
                <Box bgcolor="#FFFFFF" borderRadius="10px" py={1} px={2} mb={2} style={{overflow:'hidden',height:'calc(100vh - 152px)',overflowY:'auto'}}>
                    <Typography className={classes.headerSearchTitle}>{showMessage()}</Typography>
                    <Grid container spacing={2} className={classes.main}>
                        <Grid item md={4} xs={12}>
                            <Box className={classes.boxSelect}>
                                <TextFieldDefault
                                    title="Mã thuộc tính"
                                    isNoLabel={false}
                                    placeholder="Nhập mã thuộc tính"
                                    name="code"
                                    idError="code"
                                    control={control}
                                    requireSignal
                                    require
                                    handleOnChange={handleChangeValueSubmit}
                                    maxLength={10}
                                    value={dataSubmit.code}
                                    isCountLength
                                    error={_.get(errors, 'code', '')}
                                />
                            </Box>
                        </Grid>
                        <Grid item md={4} xs={12}>
                            <Box className={classes.boxSelect}>
                                <TextFieldDefault
                                    title="Tên thuộc tính"
                                    isNoLabel={false}
                                    placeholder="Nhập tên thuộc tính"
                                    name="name"
                                    idError="name"
                                    control={control}
                                    requireSignal
                                    require
                                    handleOnChange={handleChangeValueSubmit}
                                    value={dataSubmit.name}
                                    error={_.get(errors, 'name', '')}
                                />
                            </Box>
                        </Grid>
                        {/* <Grid item md={4} xs={12}>
                            <Box className={classes.boxSelect}>
                                <CheckboxLabelcustom
                                    checked={dataSubmit.is_fund}
                                    label="Dành cho giá trị ngân sách"
                                    handleChange={(event) => handleChangeValueSubmit('is_fund', event.target.checked)}
                                />
                            </Box>
                        </Grid> */}
                        <Grid item style={{width:'100%'}}>
                            <Typography className={classes.titleName}>Giá trị thuộc tính</Typography>
                            <TableAttribute dataSubmit={dataSubmit} control={control} setDataSubmit={setDataSubmit} />
                        </Grid>
                    </Grid>
                </Box>
            </Box>
            <Footer />
        </PageComponent>
    );
};

export default CreateConfigAttribute;
