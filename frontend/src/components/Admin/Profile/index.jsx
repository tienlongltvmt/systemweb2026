import React, { useEffect, useState, useRef } from "react";
import useStyles from "./styles";
import { Box, useMediaQuery } from "@material-ui/core";
import PageComponent from "@helpers/PageComponent";
import { getUserInfoApi, uploadAvatarApi } from "@services/apis/user";
import { getUserInfoAruze, setUserProfileLogin, updateUserProfileLogin } from "@commons/storage";
import { LoadingHelper } from "@helpers/";
import { toastFail, toastSuccess } from "@commons/utils";
import moment from "moment";

const MAX_AVATAR_MB = 10;
const ALLOWED_EXTS = ["jpg", "jpeg", "png", "gif", "webp"];
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

const ProfileComponent = (props) => {
  const { onClickSave } = props;
  const classes = useStyles();
  const [isLoading, setIsLoading] = useState(false);
  const [dataUserProfile, setDataUserProfile] = useState(null);
  const [previewAvatar, setPreviewAvatar] = useState(null);
  const [rawBase64, setRawBase64] = useState(null);
  const login = getUserInfoAruze()?.login;
  const fileInputRef = useRef(null);

  const isMobile = useMediaQuery("(max-width:768px)");
  const isTabletOrBelow = useMediaQuery("(max-width:1200px)");

  const resetFileInput = () => {
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const fetchData = () => {
    setIsLoading(true);
    getUserInfoApi({ login })
      .then((res) => {
        if (res.data.result.RESULT === "SUCCESS") {
          setDataUserProfile(res?.data?.result?.profile ?? {});
          setUserProfileLogin(res?.data?.result?.profile ?? {});
        } else {
          toastFail(res?.data?.result?.MESSAGE ?? "Lấy thông tin nhân viên không thành công");
        }
      })
      .catch((error) => {
        toastFail(error?.data?.MESSAGE ?? "Đã có lỗi xảy ra khi lấy thông tin nhân viên");
        console.error(error, "<<<<<---error");
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleClickUpload = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const input = e.target;
    const file = input.files && input.files[0];
    if (!file) {
      resetFileInput();
      return;
    }

    const MAX_BYTES = MAX_AVATAR_MB * 1024 * 1024;

    const fail = (msg) => {
      toastFail(msg);
      setPreviewAvatar(null);
      setRawBase64(null);
      resetFileInput(); // cho phép chọn lại cùng file vẫn trigger onChange
    };

    // 1) Size
    if (file.size > MAX_BYTES) {
      fail(`Dung lượng file vượt quá ${MAX_AVATAR_MB}MB`);
      return;
    }

    // 2) Định dạng
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (!ALLOWED_EXTS.includes(ext) || !ALLOWED_TYPES.includes(file.type)) {
      fail("Chỉ chấp nhận file ảnh JPG, JPEG, PNG, GIF, WEBP");
      return;
    }

    // 3) Đọc file
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result;
      const raw = String(base64String).split(",")[1];
      setPreviewAvatar(base64String);
      setRawBase64(raw);
      resetFileInput();
    };
    reader.readAsDataURL(file);
  };

  const handleSaveAvatar = async () => {
    if (!rawBase64) return;
    setIsLoading(true);
    try {
      const res = await uploadAvatarApi({ params: { data: { avatar: rawBase64 } } });
      if (res.data.result.RESULT === "SUCCESS") {
        toastSuccess("Cập nhật avatar thành công");
        const newAvatar = `${res.data.result.avatar_url}?t=${Date.now()}`;

        setDataUserProfile((prev) => ({ ...prev, avatar_url: newAvatar }));
        updateUserProfileLogin({ avatar_url: newAvatar });

        setPreviewAvatar(null);
        setRawBase64(null);
        resetFileInput();
      } else {
        toastFail(res.data.result.MESSAGE ?? "Upload thất bại");
      }
    } catch (err) {
      console.error(err);
      toastFail("Có lỗi khi upload avatar");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelPreview = () => {
    setPreviewAvatar(null);
    setRawBase64(null);
    resetFileInput();
  };

  return (
    <PageComponent
      showAll
      onClickSave={onClickSave}
      paddingX={isTabletOrBelow ? "0 24px" : "0 155px"}
    >
      <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)} />
      <Box className={classes.titlePage}>Hồ sơ cá nhân</Box>

      <div className={classes.content}>
        <div className={classes.infoContainer}>
          {/* Thông tin tài khoản */}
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

              {/* Desktop/Tablet: 2 cột đúng thứ tự theo thiết kế */}
              <div className={classes.desktopContent}>
                {/* Cột trái */}
                <div className={classes.infoGroup}>
                  <div className={classes.infoCard}>
                    <div className={classes.P14}>Họ tên</div>
                    <div className={classes.P16}>{dataUserProfile?.user_name}</div>
                  </div>

                  

                  <div className={classes.infoCard}>
                    <div className={classes.P14}>Email</div>
                    <div className={classes.P16}>{dataUserProfile?.work_email}</div>
                  </div>

                  {/* {
                    dataUserProfile?.user_code && 
                    <div className={classes.infoCard}>
                      <div className={classes.P14}>Mã nhân viên</div>
                      <div className={classes.P16}>{dataUserProfile?.user_code}</div>
                    </div>
                  } */}
                  {
                    dataUserProfile?.address && 
                    <div className={classes.infoCard}>
                      <div className={classes.P14}>Thường trú</div>
                      <div className={classes.P16}>{dataUserProfile?.address}</div>
                    </div>
                  }
                </div>

                {/* Cột giữa */}
                <div className={classes.infoGroup}>
                  <div className={classes.infoCard}>
                    <div className={classes.P14}>Ngày sinh</div>
                    <div className={classes.P16}>
                      {dataUserProfile?.birthday ? moment(dataUserProfile?.birthday).format("DD/MM/YYYY") : ""}
                    </div>
                  </div>

                  <div className={classes.infoCard}>
                    <div className={classes.P14}>SĐT cá nhân</div>
                    <div className={classes.P16}>{dataUserProfile?.mobile_phone}</div>
                  </div>

                  {
                    dataUserProfile?.personal_address && 
                    <div className={classes.infoCard}>
                      <div className={classes.P14}>Tạm trú trú</div>
                      <div className={classes.P16}>{dataUserProfile?.personal_address}</div>
                    </div>
                  }
                </div>
                
                {/* Cột phải */}
                <div className={classes.infoGroup}>
                    <div className={classes.infoCard}>
                        <div className={classes.P14}>Giới tính</div>
                        <div className={classes.P16}>
                          {dataUserProfile?.gender === "female" 
                            ? "Nữ" 
                            : dataUserProfile?.gender === "male" 
                            ? "Nam" 
                            : dataUserProfile?.gender === "other"
                            ? "Khác"
                            : ""}
                        </div>
                    </div>
                </div>
              </div>

              {/* Mobile: mỗi mục 1 dòng, đúng thứ tự đọc */}
              <div className={classes.mobileContent}>
                <div className={classes.infoCard}>
                  <div className={classes.P14}>Họ tên</div>
                  <div className={classes.P16}>{dataUserProfile?.user_name}</div>
                </div>
                <div className={classes.infoCard}>
                  <div className={classes.P14}>Ngày sinh</div>
                  <div className={classes.P16}>
                    {dataUserProfile?.birthday ? moment(dataUserProfile?.birthday).format("DD/MM/YYYY") : ""}
                  </div>
                </div>
                <div className={classes.infoCard}>
                  <div className={classes.P14}>Giới tính</div>
                  <div className={classes.P16}>
                    {dataUserProfile?.gender === "female" 
                      ? "Nữ" 
                      : dataUserProfile?.gender === "male" 
                      ? "Nam" 
                      : dataUserProfile?.gender === "other"
                      ? "Khác"
                      : ""}
                  </div>
                </div>
                <div className={classes.infoCard}>
                  <div className={classes.P14}>SĐT cá nhân</div>
                  <div className={classes.P16}>{dataUserProfile?.mobile_phone}</div>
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
              <img
                className={classes.img}
                src={previewAvatar || dataUserProfile?.avatar_url}
                alt="avatar"
              />

              {previewAvatar ? (
                <div className={classes.actions}>
                  <div
                    className={`${classes.buttonBase} ${classes.buttonPrimary}`}
                    onClick={handleSaveAvatar}
                    aria-label="Lưu ảnh đại diện"
                  >
                    <div className={classes.P14Medium}>Lưu Ảnh</div>
                  </div>
                  <div
                    className={`${classes.buttonBase} ${classes.buttonSecondary}`}
                    onClick={handleCancelPreview}
                    aria-label="Huỷ thay đổi ảnh đại diện"
                  >
                    <div className={classes.P14Medium}>Huỷ</div>
                  </div>
                </div>
              ) : (
                <div
                  className={`${classes.buttonBase} ${classes.buttonPrimary}`}
                  onClick={handleClickUpload}
                  aria-label="Đổi ảnh đại diện"
                >
                  {/* Icon camera */}
                                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <path d="M4.45319 9.55556H3.70319V9.55556L4.45319 9.55556ZM4.45319 10.6667L3.92494 11.1991C4.21735 11.4892 4.68902 11.4892 4.98143 11.1991L4.45319 10.6667ZM6.1013 10.088C6.39535 9.79623 6.39721 9.32135 6.10547 9.02731C5.81373 8.73327 5.33886 8.73141 5.04482 9.02315L5.57306 9.55556L6.1013 10.088ZM3.86156 9.02315C3.56751 8.73141 3.09264 8.73327 2.8009 9.02731C2.50916 9.32135 2.51103 9.79623 2.80507 10.088L3.33331 9.55556L3.86156 9.02315ZM14.1974 7.05946C14.4143 7.41232 14.8762 7.52252 15.2291 7.30558C15.582 7.08865 15.6921 6.62674 15.4752 6.27388L14.8363 6.66667L14.1974 7.05946ZM10.0526 4V3.25C6.55146 3.25 3.70319 6.06755 3.70319 9.55556H4.45319H5.20319C5.20319 6.90706 7.36876 4.75 10.0526 4.75V4ZM4.45319 9.55556L3.70319 9.55556L3.70319 10.6667H4.45319L5.20319 10.6667L5.20319 9.55556H4.45319ZM4.45319 10.6667L4.98143 11.1991L6.1013 10.088L5.57306 9.55556L5.04482 9.02315L3.92494 10.1343L4.45319 10.6667ZM4.45319 10.6667L4.98143 10.1343L3.86156 9.02315L3.33331 9.55556L2.80507 10.088L3.92494 11.1991L4.45319 10.6667ZM14.8363 6.66667L15.4752 6.27388C14.3604 4.46049 12.348 3.25 10.0526 3.25V4V4.75C11.8091 4.75 13.346 5.67466 14.1974 7.05946L14.8363 6.66667Z" fill="white"/>
                        <path d="M15.5426 9.33301L16.0698 8.79959C15.7777 8.51081 15.3076 8.51081 15.0154 8.79959L15.5426 9.33301ZM13.8912 9.9107C13.5966 10.2019 13.5939 10.6767 13.885 10.9713C14.1762 11.2659 14.6511 11.2687 14.9457 10.9775L14.4185 10.4441L13.8912 9.9107ZM16.1395 10.9775C16.4341 11.2687 16.909 11.2659 17.2002 10.9713C17.4914 10.6767 17.4886 10.2019 17.194 9.9107L16.6668 10.4441L16.1395 10.9775ZM5.75806 12.9391C5.54053 12.5866 5.07843 12.4772 4.72593 12.6948C4.37344 12.9123 4.26403 13.3744 4.48156 13.7269L5.11981 13.333L5.75806 12.9391ZM9.92184 15.9997V16.7497C13.432 16.7497 16.2926 13.9348 16.2926 10.4441H15.5426H14.7926C14.7926 13.0899 12.6202 15.2497 9.92184 15.2497V15.9997ZM15.5426 10.4441H16.2926V9.33301H15.5426H14.7926V10.4441H15.5426ZM15.5426 9.33301L15.0154 8.79959L13.8912 9.9107L14.4185 10.4441L14.9457 10.9775L16.0698 9.86642L15.5426 9.33301ZM15.5426 9.33301L15.0154 9.86642L16.1395 10.9775L16.6668 10.4441L17.194 9.9107L16.0698 8.79959L15.5426 9.33301ZM5.11981 13.333L4.48156 13.7269C5.60076 15.5404 7.62001 16.7497 9.92184 16.7497V15.9997V15.2497C8.15621 15.2497 6.61255 14.3238 5.75806 12.9391L5.11981 13.333Z" fill="white"/>
                    </svg>

                  <div className={classes.P14Medium}>Đổi ảnh đại diện</div>
                </div>
              )}

              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={handleFileChange}
              />
            </div>

            <div className={classes.avatarDescription}>
              <div className={classes.P12}>Kích thước: 200px*200px</div>
              <div className={classes.P12}>Dung lượng tối đa: {MAX_AVATAR_MB}MB</div>
            </div>
          </div>
        </div>
      </div>
    </PageComponent>
  );
};

export default ProfileComponent;
