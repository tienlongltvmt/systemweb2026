import { LoadingHelper } from "@helpers/";
import PageComponent from "@commons/PageComponent";
import { yupResolver } from "@hookform/resolvers/yup";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import Footer from "./Footer";
import useStyles from "./styles";
import { Box, Grid, Typography } from "@material-ui/core";
import * as _ from "lodash";
import CustomizedTable from "@commons/CustomizedTable";
import InputSearchComponent from "@commons/InputSearchComponent";
import ButtonContainer from "@commons/Button/ButtonContainer";
import { getAzureUserInfo } from "@commons/storage";
import { toastFail } from "@commons/utils";

const ViewInspector = (props) => {
    const { viewDetail } = props;
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    //fitler
    const [contentSearch, setContentSearch] = useState("");
    const classes = useStyles();
    const [isLoading, setIsLoading] = useState(false);
    const dataSource = [];
    const userInfo = getAzureUserInfo();
    const columns = [
        {
            id: 1,
            title: "Mã loại hồ sơ",
            key: "code",
            minWidth: 100,
            render: (row) => {
                return <></>;
            },
        },
        {
            id: 2,
            title: "Tên loại hồ sơ",
            key: "  name",
            minWidth: 100,
            render: (row) => {
                return <></>;
            },
        },
    ];

    const handSearch = () => {
        // setIsLoadingPage(true)
        const payload = {
            data: {
                login: userInfo?.login,
                params:{}
            },
            key: 'abc',
            method: 'abc',
        };

        commonApi(payload)
            .then((response) => {
                if(response?.data?.result?.RESULT === 'SUCCESS' && response?.data?.result?.STATUS_CODE ==='00'){
                    
                }else{
                    toastFail(response.data.result.MESSAGE ??'Đã có lỗi xảy ra');
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : 'Đã có lỗi xảy ra');
                console.error(error);
            })
            .finally(() => {
                // setIsLoadingPage(false)
            });
    };

    return (
        <>
            <Typography className={classes.headerSearchTitle}>
                Xem chi tiết người thanh, kiểm tra
            </Typography>
            <Grid container >
                <Grid item md={4} xs={6}>
                    <Box display={"flex"} style={{ padding: "10px 0" }}>
                        <Typography style={{ flexBasis: "40%" }}>
                            Người thanh kiểm tra:
                        </Typography>
                        <Typography
                            style={{ flexBasis: "60%", fontWeight: "600" }}
                        >
                            Nguyễn Văn A
                        </Typography>
                    </Box>
                    <Box display={"flex"} style={{ padding: "10px 0" }}>
                        <Typography style={{ flexBasis: "40%" }}>
                            Trạng thái:
                        </Typography>
                        <Typography
                            style={{ flexBasis: "60%", fontWeight: "600" }}
                        >
                            Hiệu lực
                        </Typography>
                    </Box>
                    <Box display={"flex"} style={{ padding: "10px 0 0 0" }}>
                        <Typography style={{ flexBasis: "40%" }}>
                            Người tạo:
                        </Typography>
                        <Typography
                            style={{ flexBasis: "60%", fontWeight: "600" }}
                        >
                            Nguyễn Văn A
                        </Typography>
                    </Box>
                </Grid>
                <Grid item md={4} xs={6}>
                <Box display={"flex"} style={{ padding: "10px 0 0 0" }}>
                        <Typography style={{ flexBasis: "30%" }}>
                            Ngày tạo:
                        </Typography>
                        <Typography
                            style={{ flexBasis: "70%", fontWeight: "600" }}
                        >
                            14/06/1998
                        </Typography>
                    </Box>
                </Grid>
                <Grid item style={{ width: "100%" }}>
                    <Box display={"flex"} justifyContent={"space-between"} alignItems='center'>
                        <Typography style={{ fontSize: '20px', fontWeight: '400' }}>
                            Loại hồ sơ
                        </Typography>
                        <Box display={"flex"}>
                            <Box width={220} style={{ paddingBottom: "20px" }}>
                                <InputSearchComponent
                                    name="contentSearch"
                                    error=""
                                    control={control}
                                    placeholder="Nhập nội dung tìm kiếm"
                                    value={contentSearch}
                                    setValue={setContentSearch}
                                    dataOption={[]}
                                    handleSearch={handSearch}
                                />
                            </Box>
                            <Box
                                style={{
                                    paddingTop: "20px",
                                    paddingLeft: "10px",
                                }}
                            >
                                <ButtonContainer
                                    onClick={handSearch}
                                    style={{
                                        backgroundColor: "rgb(247, 194, 69)",
                                        width: 150,
                                        color: "rgb(255, 255, 255)",
                                        fontWeight: 500,
                                        fontSize: "14px",
                                    }}
                                    title="Tìm kiếm"
                                ></ButtonContainer>
                            </Box>
                        </Box>
                    </Box>
                    <CustomizedTable
                        columns={columns}
                        dataSource={dataSource}
                        isHasCheckbox={false}
                        isLoading={isLoading}
                        height={"550px"}
                    />
                </Grid>
            </Grid>
        </>
    );
};

export default ViewInspector;
