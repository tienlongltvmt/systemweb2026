import React, { useEffect, useState, useRef } from 'react';
import useStyles from './styles';
import { Box, useMediaQuery } from '@material-ui/core';
import PageComponent from '@helpers/PageComponent';
import { getUserInfoApi, uploadAvatarApi } from '@services/apis/user';
import { getUserInfoAruze, setUserProfileLogin } from '@commons/storage';
import { LoadingHelper } from '@helpers/';
import { toastFail, toastSuccess } from '@commons/utils';
import moment from "moment";

const ProfileComponent = (props) => {
    const { onClickSave } = props;
    const classes = useStyles();
    const [isLoading, setIsLoading] = useState(false);
    const [dataUserProfile, setDataUserProfile] = useState(null);
    const login = getUserInfoAruze()?.login;
    const fileInputRef = useRef(null);
    const isMobile = useMediaQuery('(max-width:768px)');

    const fetchData = () => {
        setIsLoading(true);
        getUserInfoApi({ login })
            .then((res) => {
                if (res.data.result.RESULT === 'SUCCESS') {
                    setDataUserProfile(res?.data?.result?.profile ?? {});
                    setUserProfileLogin(res?.data?.result?.profile ?? {});
                } else {
                    toastFail(res?.data?.result?.MESSAGE ?? 'Lấy thông tin nhân viên không thành công');
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy thông tin nhân viên');
                console.error(error, '<<<<<---error');
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleClickUpload = () => {
        fileInputRef.current.click();
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 100 * 1024 * 1024) {
            toastFail('Dung lượng file vượt quá 100MB');
            return;
        }

        const allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
        const fileExtension = file.name.split('.').pop().toLowerCase();
        if (!allowedExtensions.includes(fileExtension)) {
            toastFail('Chỉ chấp nhận file ảnh JPG, JPEG, PNG, GIF, WEBP');
            return;
        }

        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            toastFail('File tải lên không đúng định dạng ảnh hợp lệ');
            return;
        }

        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64String = reader.result;
            const rawBase64 = base64String.split(',')[1];
            
            setIsLoading(true);
            try {
                const res = await uploadAvatarApi({ params: {data: { avatar: rawBase64 }}});

                if (res.data.result.RESULT === 'SUCCESS') {
                    toastSuccess('Cập nhật avatar thành công');
                    setDataUserProfile((prev) => ({
                        ...prev,
                        avatar_url: res.data.result.avatar_url,
                    }));
                    setUserProfileLogin((prev) => ({
                        ...prev,
                        avatar_url: res.data.result.avatar_url,
                    }));
                } else {
                    toastFail(res.data.result.MESSAGE ?? 'Upload thất bại');
                }
            } catch (err) {
                console.error(err);
                toastFail('Có lỗi khi upload avatar');
            } finally {
                setIsLoading(false);
            }
        };

        reader.readAsDataURL(file);
    };

    return (
        <PageComponent showAll onClickSave={onClickSave} {...(!isMobile ? { paddingX: "0 155px" } : { paddingX: "0 24px" })}>
            <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)} />
            <Box className={classes.titlePage}>Hồ sơ cá nhân</Box>
            <div className={classes.content}>
                <div className={classes.infoContainer}>
                    <div className={classes.info}>
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "16px",
                                border: "1px solid #E3E3E3",
                                padding: "24px",
                                borderRadius: "20px",
                                height: "100%",
                            }}
                        >
                            <h5 className={classes.heading5}>Thông tin tài khoản</h5>

                            {/* Desktop */}
                            <div className={classes.desktopContent}>
                                <div className={classes.infoGroup}>
                                    <div className={classes.infoCard}>
                                        <div className={classes.P14}>Họ tên</div>
                                        <div className={classes.P16}>{dataUserProfile?.user_name}</div>
                                    </div>
                                    <div className={classes.infoCard}>
                                        <div className={classes.P14}>Email</div>
                                        <div className={classes.P16}>{dataUserProfile?.work_email}</div>
                                    </div>
                                    <div className={classes.infoCard}>
                                        <div className={classes.P14}>Thường trú</div>
                                        <div className={classes.P16}>{dataUserProfile?.address}</div>
                                    </div>
                                </div>

                                <div className={classes.infoGroup}>
                                    <div className={classes.infoCard}>
                                        <div className={classes.P14}>Ngày sinh</div>
                                        <div className={classes.P16}>{moment(dataUserProfile?.birthday).format('DD/MM/YYYY')}</div>
                                    </div>
                                    <div className={classes.infoCard}>
                                        <div className={classes.P14}>SĐT cá nhân</div>
                                        <div className={classes.P16}>{dataUserProfile?.mobile_phone}</div>
                                    </div>
                                    <div className={classes.infoCard}>
                                        <div className={classes.P14}>Tạm trú</div>
                                        <div className={classes.P16}>{dataUserProfile?.personal_address}</div>
                                    </div>
                                </div>

                                <div className={classes.infoGroup}>
                                    <div className={classes.infoCard}>
                                        <div className={classes.P14}>Giới tính</div>
                                        <div className={classes.P16}>{dataUserProfile?.gender === 'female' ? 'Nữ' : 'Nam'}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Mobile */}
                            <div className={classes.mobileContent}>
                                <div className={classes.infoGroup}>
                                    <div className={classes.infoCard}>
                                        <div className={classes.P14}>Họ tên</div>
                                        <div className={classes.P16}>{dataUserProfile?.user_name}</div>
                                    </div>
                                    <div className={classes.infoCard}>
                                        <div className={classes.P14}>Giới tính</div>
                                        <div className={classes.P16}>{dataUserProfile?.gender === 'female' ? 'Nữ' : 'Nam'}</div>
                                    </div>
                                    <div className={classes.infoCard}>
                                        <div className={classes.P14}>Email</div>
                                        <div className={classes.P16}>{dataUserProfile?.work_email}</div>
                                    </div>
                                    <div className={classes.infoCard}>
                                        <div className={classes.P14}>Thường trú</div>
                                        <div className={classes.P16}>{dataUserProfile?.address}</div>
                                    </div>
                                </div>

                                <div className={classes.infoGroup}>
                                    <div className={classes.infoCard}>
                                        <div className={classes.P14}>Ngày sinh</div>
                                        <div className={classes.P16}>{moment(dataUserProfile?.birthday).format('DD/MM/YYYY')}</div>
                                    </div>
                                    <div className={classes.infoCard}>
                                        <div className={classes.P14}>SĐT cá nhân</div>
                                        <div className={classes.P16}>{dataUserProfile?.mobile_phone}</div>
                                    </div>
                                    <div className={classes.infoCard}>
                                        <div className={classes.P14}>Tạm trú</div>
                                        <div className={classes.P16}>{dataUserProfile?.personal_address}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Avatar */}
                    <div className={classes.avatar}>
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "20px",
                                width: "211px",
                                alignItems: "center",
                            }}
                        >
                            <img className={classes.img} src={dataUserProfile?.avatar_url} alt="avatar" />

                            <div className={classes.button} onClick={handleClickUpload}>
                                <div style={{ display: "flex", gap: "8px", alignItems: "center", cursor: "pointer" }}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
                                        <path d="..." fill="white"/>
                                    </svg>
                                    <div className={classes.P14Medium}>Đổi Avatar</div>
                                </div>
                            </div>

                            <input
                                type="file"
                                accept="image/*"
                                ref={fileInputRef}
                                style={{ display: "none" }}
                                onChange={handleFileChange}
                            />
                        </div>

                        <div className={classes.avatarDescription}>
                            <div className={classes.P12}>Kích thước: 150px*150px</div>
                            <div className={classes.P12}>Dung lượng tối đa: 100MB</div>
                        </div>
                    </div>
                </div>
            </div>
        </PageComponent>
    );
};

export default ProfileComponent;
