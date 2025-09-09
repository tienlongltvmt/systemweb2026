import React, { useEffect, useState } from "react";
import Slider from "react-slick";
import useStyles from "./styles";
import { useMediaQuery } from "@material-ui/core";
import PageComponent from "@helpers/PageComponent";
import { getUserInfoApi } from "@services/apis/user";
import "./slick.css";
import "./slick-theme.css";
import { getHotNews, getDataCatogories, getDataBirthday } from "@services/apis/homePage";
import { getUserInfoAruze } from "@commons/storage";
import { LoadingHelper } from "@helpers/";
import { toastFail } from "@commons/utils";
import moment from "moment";
import SvgIcon from "./SvgIcon";
import images from "@assets/images";
import BirthdayPopup from "./BirthdayPopup";
import QrCode from "./QrCode";
import { Link } from "react-router-dom";

const ProfileComponent = (props) => {
    const { onClickSave } = props;
    const classes = useStyles();
    const [isLoading, setIsLoading] = useState(false);

    const [imagesHotNews, setImagesHotNews] = useState([]);
    const [birthDay, setBirthDay] = useState([]);
    const [listCategories, setListCategories] = useState([]);
    const [activeIndex, setActiveIndex] = useState(0);
    const [tabData, setTabData] = useState([]);
    const [dataUserProfile, setDataUserProfile] = useState(null);

    const [showBirthdayPopup, setShowBirthdayPopup] = useState(false);
    const [showQr, setShowQr] = useState(false);
    const [hasShownQrThisLogin, setHasShownQrThisLogin] = useState(false); // 👈 kiểm soát trong session login

    useEffect(() => {
        const userId = getUserInfoAruze()?.uid;
        if (!userId) return;

        const key = `hasSeenQr_${userId}`;
        const hasSeenQr = localStorage.getItem(key);

        if (!hasSeenQr && !hasShownQrThisLogin) {
            setShowQr(true);
            localStorage.setItem(key, "true");
            setHasShownQrThisLogin(true); // 👈 đảm bảo chỉ show 1 lần sau login
        }
    }, [getUserInfoAruze()?.uid, hasShownQrThisLogin]);

    const login = getUserInfoAruze()?.login;
    const isMobile = useMediaQuery("(max-width:768px)");
    const today = moment().format("MM-DD");

    // ================== SLIDER CONFIG ==================
    const settings = {
        dots: true,
        infinite: true,
        speed: 500,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 3000,
        arrows: false,
        responsive: [
            { breakpoint: 1024, settings: { slidesToShow: 1, slidesToScroll: 1 } },
            { breakpoint: 600, settings: { slidesToShow: 1, slidesToScroll: 1, initialSlide: 2 } },
            { breakpoint: 480, settings: { slidesToShow: 1, slidesToScroll: 1 } },
        ],
    };

    // ================== API CALLS ==================
    const fetchUserInfo = async () => {
        try {
            const res = await getUserInfoApi({ login });
            if (res.data.result.RESULT === "SUCCESS") {
                const profile = res?.data?.result?.profile ?? {};
                setDataUserProfile(profile);

                // 👉 reset flag khi login thành công
                if (profile?.uid) {
                    localStorage.removeItem(`hasSeenQr_${profile.uid}`);
                    setHasShownQrThisLogin(false); // reset session flag
                }
            } else {
                console.log(res?.data?.result?.MESSAGE ?? "Lấy thông tin nhân viên không thành công");
            }
        } catch (err) {
            console.error("fetchUserInfo error:", err);
        }
    };

    const fetchHotNews = async () => {
        try {
            const data = { params: { limit: 5, page: 1, sort: "date_submit DESC", filter_conditions: { hot_news: true } } };
            const res = await getHotNews(data);
            if (res.data.result.RESULT === "SUCCESS") {
                setImagesHotNews(res.data.result.DATA.records || []);
                console.log("Hot news:", res.data.result.DATA.records || []);
            } else {
                toastFail(res?.data?.result?.MESSAGE ?? "Lấy hot news thất bại");
            }
        } catch (err) {
            toastFail("Đã có lỗi khi lấy hot news");
            console.error(err);
        }
    };

    const fetchBirthDay = async () => {
        try {
            const currentMonth = new Date().getMonth() + 1;
            const data = { params: { page: 1, limit: 10, filter_conditions: { month_birthday: currentMonth } } };
            const res = await getDataBirthday(data);
            if (res?.data?.result?.RESULT === "SUCCESS") {
                let records = res?.data?.result?.DATA?.records || [];
                // sort: hôm nay -> lớn hơn hôm nay -> nhỏ hơn hôm nay
                records = records.sort((a, b) => {
                    const aDate = moment(a.birthday, "YYYY-MM-DD").format("MM-DD");
                    const bDate = moment(b.birthday, "YYYY-MM-DD").format("MM-DD");
                    if (aDate === today && bDate !== today) return -1;
                    if (bDate === today && aDate !== today) return 1;
                    if (aDate >= today && bDate < today) return -1;
                    if (bDate >= today && aDate < today) return 1;
                    return aDate.localeCompare(bDate);
                });
                setBirthDay(records);
            } else {
                toastFail(res?.data?.result?.MESSAGE ?? "Lấy sinh nhật thất bại");
            }
        } catch {
            toastFail("Đã có lỗi khi lấy sinh nhật");
        }
    };

    const fetchCategories = async () => {
        try {
            const params = { params: { front_page: true } };
            const res = await getDataCatogories(params);
            if (res.data.result.RESULT === "SUCCESS") {
                const categories = res.data.result.DATA.DATA || [];
                setListCategories(categories);
                if (categories.length > 0) fetchTabData(categories[0].id);
            } else {
                toastFail(res?.data?.result?.MESSAGE ?? "Lấy categories thất bại");
            }
        } catch (err) {
            toastFail("Đã có lỗi khi lấy categories");
            console.error(err);
        }
    };

    const fetchTabData = async (categoryId) => {
        try {
            const params = { params: { page: 1, limit: 5, sort: "date_submit DESC", filter_conditions: { kind_of_news_id: categoryId } } };
            const res = await getHotNews(params);
            if (res.data.result.RESULT === "SUCCESS") {
                setTabData(res.data.result.DATA.records || []);
            }
        } catch (err) {
            console.log("fetchTabData error:", err);
        }
    };

    // ================== INIT LOAD ==================
    useEffect(() => {
        setIsLoading(true);

        Promise.allSettled([fetchUserInfo(), fetchHotNews(), fetchBirthDay()])
            .then(() => {
                fetchCategories();
            })
            .finally(() => setIsLoading(false));
    }, []);

    const handleTabClick = (index, categoryId) => {
        setActiveIndex(index);
        fetchTabData(categoryId);
    };

    // ================== YEARS/MONTHS/DAYS ==================
    const joinDate = getUserInfoAruze().date_join_company;
    let year = 0,
        month = 0,
        day = 0;
    if (joinDate) {
        const start = moment(joinDate, "YYYY-MM-DD");
        const now = moment();
        year = now.diff(start, "years");
        const afterYear = start.add(year, "years");
        month = now.diff(afterYear, "months");
        const afterMonth = afterYear.add(month, "months");
        day = now.diff(afterMonth, "days");
    }

    // ================== RENDER ==================

    return (
        <PageComponent showAll onClickSave={onClickSave} {...(!isMobile ? { paddingX: "0px 159px" } : { paddingX: "0px 24px" })}>
            <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)} />
            <div className={classes.container}>
                <div className={classes.dashboardContainer}>
                    <div className={classes.sliderWrapper}>
                        <Slider {...settings}>
                            {imagesHotNews.map((item, index) => (
                                <div key={index} className={classes.slickSlide}>
                                    <div
                                        className={classes.dashboardCardImage}
                                        style={{
                                            backgroundImage: `url(${item.avatar})`,
                                            backgroundSize: "cover",
                                            backgroundPosition: "center",
                                        }}
                                    >
                                        {/* Overlay */}
                                        <div className={classes.overlay}>
                                            <div className={classes.overlayContent}>
                                                <div className={classes.advertiseHeader}>
                                                    <div className={classes.advertiseHeaderAdvertiseTitle}>
                                                        <Link
                                                            to={`/news/news-detail/${item.id}`}
                                                            style={{ color: "inherit", textDecoration: "none" }}
                                                        >
                                                            {item.name}
                                                        </Link>
                                                    </div>
                                                </div>

                                                <div className={classes.advertiseFooter}>
                                                    <div className={classes.followerContainer}>
                                                        <div
                                                            style={{
                                                                display: "flex",
                                                                alignItems: "center",
                                                                gap: "8px",
                                                            }}
                                                        >
                                                            <div className={classes.avatar}>
                                                                <img
                                                                    width="24"
                                                                    height="24"
                                                                    src={item.author.avatar}
                                                                    alt=""
                                                                    style={{
                                                                        borderRadius: "50%",
                                                                    }}
                                                                />
                                                            </div>
                                                            <div className={classes.userName}>{item.author.name}</div>
                                                        </div>

                                                        <div
                                                            style={{
                                                                display: "flex",
                                                                alignItems: "center",
                                                                gap: "16px",
                                                            }}
                                                        >
                                                            <div
                                                                style={{
                                                                    display: "flex",
                                                                    gap: "4px",
                                                                }}
                                                            >
                                                                <div>
                                                                    {/* SVG 1 */}
                                                                    <img src={images.view} alt="" />
                                                                </div>
                                                                <div className={classes.numberCount}>{item.count_view || 0}</div>
                                                            </div>
                                                            <div
                                                                style={{
                                                                    display: "flex",
                                                                    gap: "4px",
                                                                }}
                                                            >
                                                                <div>
                                                                    <img src={images.tym} alt="" />
                                                                </div>
                                                                <div className={classes.numberCount}>{item.count_liked || 0}</div>
                                                            </div>
                                                            <div
                                                                style={{
                                                                    display: "flex",
                                                                    gap: "4px",
                                                                }}
                                                            >
                                                                <div>
                                                                    <img src={images.comment} alt="" />
                                                                </div>
                                                                <div className={classes.numberCount}>{item.count_comment || 0}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </Slider>
                    </div>

                    <div className={classes.dashboardCardWork}>
                        <div className={classes.dashboardCardWorkGroup}>
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "24px",
                                }}
                            >
                                <div className={classes.heading4}>Công việc</div>
                                <div className={classes.workGroup}>
                                    <div className={classes.workItem} style={{ background: "#E6EFF7" }}>
                                        <div
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                gap: "8px",
                                            }}
                                        >
                                            <div className={classes.p14Regular}>Công việc</div>
                                            <div className={classes.heading2}>412</div>
                                        </div>
                                        <div className={classes.workIconItem}>
                                            <img src={images.congviec1} alt="Công việc" />
                                        </div>
                                    </div>

                                    <div className={classes.workItem} style={{ background: "#FFF1E9" }}>
                                        <div
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                gap: "8px",
                                            }}
                                        >
                                            <div className={classes.p14Regular}>Công việc đến hạn</div>
                                            <div className={classes.heading2}>412</div>
                                        </div>
                                        <div className={classes.workIconItem}>
                                            <img src={images.congviec2} alt="Công việc" />
                                        </div>
                                    </div>

                                    <div className={classes.workItem} style={{ background: "#FFEDED" }}>
                                        <div
                                            style={{
                                                display: "flex",
                                                flexDirection: "column",
                                                gap: "8px",
                                            }}
                                        >
                                            <div className={classes.p14Regular}>Công việc quá hạn</div>
                                            <div className={classes.heading2}>412</div>
                                        </div>
                                        <div className={classes.workIconItem}>
                                            <img src={images.congviec3} alt="Công việc" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Thanks group */}
                            <div className={classes.dashboardCardThanksGroup}>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "24px",
                                    }}
                                >
                                    {/* Circle Background SVG */}
                                    <div className={classes.imgCardThanksGroup}>
                                        <img className={classes.imgCardThanksGroup} src={images.Group69} alt="Group69" />
                                    </div>

                                    {/* Text Content */}
                                    <div
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "8px",
                                        }}
                                    >
                                        <div>
                                            <span className={classes.titleThanksGroup}>EuroWindow</span>
                                            <span className={classes.contentThanksGroup} style={{ fontWeight: 400 }}>
                                                {" "}
                                                cảm ơn bạn vì đã đồng hành cùng chúng tôi trong
                                            </span>
                                        </div>
                                        <div>
                                            <span className={classes.customP2} style={{ fontWeight: 600 }}>
                                                {year}
                                            </span>
                                            <span className={classes.customP2} style={{ fontWeight: 400 }}>
                                                {" "}
                                                năm{" "}
                                            </span>
                                            <span className={classes.customP2} style={{ fontWeight: 600 }}>
                                                {month}
                                            </span>
                                            <span className={classes.customP2} style={{ fontWeight: 400 }}>
                                                {" "}
                                                tháng{" "}
                                            </span>
                                            <span className={classes.customP2} style={{ fontWeight: 600 }}>
                                                {day}
                                            </span>
                                            <span className={classes.customP2} style={{ fontWeight: 400 }}>
                                                {" "}
                                                ngày
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className={classes.dashboardCardBirthdayGroup}>
                            <div className={classes.birthdayHeader}>
                                <div className={classes.heading4}>Sinh nhật tháng {new Date().getMonth() + 1}</div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "4px",
                                        color: "#005FAF",
                                        fontSize: "14px",
                                        cursor: "pointer",
                                    }}
                                    onClick={() => setShowBirthdayPopup(true)}
                                >
                                    Xem tất cả
                                    <SvgIcon icon="arrowRight" width={16} height={16} />
                                </div>
                            </div>
                            <div className={classes.dashboardCardBirthdayCard}>
                                <div className={classes.birthdayScroll}>
                                    {(() => {
                                        const today = moment().format("MM-DD");
                                        const loginUid = getUserInfoAruze()?.uid?.toString();
                                        // Tìm user login có sinh nhật trùng hôm nay
                                        const birthdayTodayLogin = birthDay.find((u) => {
                                            return moment(u.birthday).format("MM-DD") === today && u.code?.toString() === loginUid;
                                        });
                                        // Các user khác
                                        const otherBirthdays = birthDay.filter(
                                            (u) => !(moment(u.birthday).format("MM-DD") === today && u.code?.toString() === loginUid),
                                        );

                                        // Hiển thị user login lên đầu nếu có
                                        const list = [...(birthdayTodayLogin ? [birthdayTodayLogin] : []), ...otherBirthdays];

                                        if (list.length === 0) {
                                            return <div style={{ color: "#888" }}>Không có sinh nhật</div>;
                                        }

                                        return list.map((u, idx) => {
                                            const isLogin = u.code?.toString() === loginUid?.toString();
                                            const isToday = moment(u.birthday).format("MM-DD") === today;

                                            // Chỉ đánh dấu đặc biệt nếu là user login và sinh nhật hôm nay
                                            if (isLogin && isToday) {
                                                return (
                                                    <div
                                                        key={u.uid || idx}
                                                        className={classes.birthdaySpecial}
                                                        style={{
                                                            backgroundColor: "lightgray",
                                                            backgroundImage: `url(${images.birthday})`,
                                                            backgroundRepeat: "no-repeat",
                                                            backgroundPosition: "center center",
                                                            backgroundSize: "cover",
                                                        }}
                                                    >
                                                        <div className={classes.birthdayUser}>
                                                            <img
                                                                src={u.avatar || "Avatar.png"}
                                                                alt={u.name}
                                                                className={classes.birthdayAvatar}
                                                                style={{
                                                                    borderRadius: "50%",
                                                                }}
                                                            />
                                                            <div className={classes.birthdayName}>{u.name} (Bạn)</div>
                                                        </div>
                                                        <div
                                                            style={{
                                                                display: "flex",
                                                                alignItems: "center",
                                                                gap: "6px",
                                                            }}
                                                        >
                                                            <img src={images.iconBirthday} alt="iconBirthday" />
                                                            <span>{moment(u.birthday).format("DD/MM")}</span>
                                                        </div>
                                                    </div>
                                                );
                                            }

                                            // Các trường hợp còn lại
                                            return (
                                                <div key={u.uid || idx} className={classes.birthdayItem}>
                                                    <div className={classes.birthdayUser}>
                                                        <img
                                                            src={u.avatar || "Avatar.png"}
                                                            alt={u.name}
                                                            className={classes.birthdayAvatar}
                                                            style={{
                                                                borderRadius: "50%",
                                                            }}
                                                        />
                                                        <div className={classes.birthdayName}>
                                                            {u.name}
                                                            {isLogin ? <b> (Bạn)</b> : null}
                                                        </div>
                                                    </div>
                                                    {isToday ? (
                                                        <button className={classes.birthdayBtn}>Gửi lời chúc</button>
                                                    ) : (
                                                        <div className={classes.birthdayDate}>{moment(u.birthday).format("DD/MM")}</div>
                                                    )}
                                                </div>
                                            );
                                        });
                                    })()}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className={classes.noticeContainer}>
                    <div className={classes.noticeGroup}>
                        <div className={classes.tabScroll}>
                            {listCategories.map((cat, index) => (
                                <div
                                    key={cat.id || index}
                                    //   onClick={() => setActiveIndex(index)}
                                    onClick={() => handleTabClick(index, cat.id)}
                                    style={{
                                        position: "relative",
                                        flex: "0 0 auto",
                                        cursor: "pointer",
                                        paddingBottom: "8px",
                                    }}
                                >
                                    <div
                                        className={classes.heading4}
                                        style={{
                                            color: activeIndex === index ? "#151515" : "#677383",
                                            fontWeight: activeIndex === index ? 600 : 400,
                                        }}
                                    >
                                        {cat.name}
                                    </div>

                                    {activeIndex === index && (
                                        <div
                                            style={{
                                                width: "48px",
                                                height: "2px",
                                                position: "absolute",
                                                bottom: 0,
                                                left: "50%",
                                                transform: "translateX(-50%)",
                                                background: "#005FAF",
                                                borderRadius: "2px",
                                            }}
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                            <div className={classes.p14Medium}>Xem tất cả</div>
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <path
                                    d="M8 5.33325L12 9.99992L8 14.6666"
                                    stroke="#005FAF"
                                    stroke-width="1.5"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                />
                            </svg>
                        </div>
                    </div>

                    <div className={classes.postContainer} style={{ marginTop: "20px" }}>
                        {tabData.length > 0 ? (
                            <>
                                {/* Main Post */}
                                <div className={classes.postMain}>
                                    <div
                                        className={classes.mainPostImage}
                                        style={{
                                            backgroundImage: `url(${tabData[0]?.avatar})`,
                                            backgroundPosition: "center",
                                            backgroundRepeat: "no-repeat",
                                            backgroundSize: "cover",
                                        }}
                                    ></div>

                                    <div
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "12px",
                                        }}
                                    >
                                        <div className={classes.p18Medium}>
                                            <Link
                                                to={`/news/news-detail/${tabData[0]?.id}`}
                                                style={{
                                                    color: "inherit",
                                                    textDecoration: "none",
                                                    wordWrap: "break-word" /* cho phép ngắt từ */,
                                                    overflowWrap: "break-word" /* modern browsers */,
                                                    wordBreak: "break-word" /* fallback */,
                                                    whiteSpace: "pre-wrap" /* giữ xuống dòng và khoảng trắng */,
                                                }}
                                            >
                                                {tabData[0]?.name}
                                            </Link>
                                        </div>

                                        {/* Author + Stats */}
                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "20px",
                                            }}
                                        >
                                            {/* Avatar + User */}
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "8px",
                                                }}
                                            >
                                                <div className={classes.avatar}>
                                                    <img
                                                        width="24"
                                                        height="24"
                                                        src={tabData[0]?.author?.avatar || "Avatar.png"}
                                                        alt=""
                                                        style={{
                                                            borderRadius: "50%",
                                                        }}
                                                    />
                                                </div>
                                                <div className={classes.userName} style={{ color: "#151515" }}>
                                                    {tabData[0]?.author?.name || "LanNTD"}
                                                </div>
                                            </div>

                                            {/* Stats */}
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "16px",
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        gap: "4px",
                                                    }}
                                                >
                                                    <div>
                                                        <img src={images.view1} alt="" />
                                                    </div>
                                                    <div
                                                        className={classes.numberCount}
                                                        style={{
                                                            color: "#7C8694",
                                                        }}
                                                    >
                                                        {tabData[0]?.count_view || 0}
                                                    </div>
                                                </div>
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        gap: "4px",
                                                    }}
                                                >
                                                    <div>
                                                        <img src={images.tym1} alt="" />
                                                    </div>
                                                    <div
                                                        className={classes.numberCount}
                                                        style={{
                                                            color: "#7C8694",
                                                        }}
                                                    >
                                                        {tabData[0]?.count_liked || 0}
                                                    </div>
                                                </div>
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        gap: "4px",
                                                    }}
                                                >
                                                    <div>
                                                        <img src={images.comment1} alt="" />
                                                    </div>
                                                    <div
                                                        className={classes.numberCount}
                                                        style={{
                                                            color: "#7C8694",
                                                        }}
                                                    >
                                                        {tabData[0]?.count_comment || 0}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* List Post */}
                                <div className={classes.postList}>
                                    {tabData.slice(1).map((item) => (
                                        <div className={classes.postItemGroup} key={item.id}>
                                            <div
                                                className={classes.postImgItem}
                                                style={{
                                                    backgroundImage: `url(${item?.avatar})`,
                                                    backgroundPosition: "center",
                                                    backgroundRepeat: "no-repeat",
                                                    backgroundSize: "cover",
                                                }}
                                            ></div>

                                            <div className={classes.postItem}>
                                                <div className={classes.p16Medium}>
                                                    <Link
                                                        to={`/news/news-detail/${item.id}`}
                                                        style={{ color: "inherit", textDecoration: "none" }}
                                                    >
                                                        {item.name}
                                                    </Link>
                                                </div>

                                                {/* Author + Stats */}
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: "20px",
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: "8px",
                                                        }}
                                                    >
                                                        <div className={classes.avatar}>
                                                            <img
                                                                width="24"
                                                                height="24"
                                                                src={item.author?.avatar || "Avatar.png"}
                                                                alt=""
                                                                style={{
                                                                    borderRadius: "50%",
                                                                }}
                                                            />
                                                        </div>
                                                        <div
                                                            className={classes.userName}
                                                            style={{
                                                                color: "#151515",
                                                            }}
                                                        >
                                                            {item.author?.name || "LanNTD"}
                                                        </div>
                                                    </div>

                                                    {/* Stats */}
                                                    <div
                                                        style={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: "16px",
                                                        }}
                                                    >
                                                        <div
                                                            style={{
                                                                display: "flex",
                                                                gap: "4px",
                                                            }}
                                                        >
                                                            <div>
                                                                <img src={images.view1} alt="" />
                                                            </div>
                                                            <div
                                                                className={classes.numberCount}
                                                                style={{
                                                                    color: "#7C8694",
                                                                }}
                                                            >
                                                                {item.count_view || 0}
                                                            </div>
                                                        </div>
                                                        <div
                                                            style={{
                                                                display: "flex",
                                                                gap: "4px",
                                                            }}
                                                        >
                                                            <div>
                                                                <img src={images.tym1} alt="" />
                                                            </div>
                                                            <div
                                                                className={classes.numberCount}
                                                                style={{
                                                                    color: "#7C8694",
                                                                }}
                                                            >
                                                                {item.count_liked || 0}
                                                            </div>
                                                        </div>
                                                        <div
                                                            style={{
                                                                display: "flex",
                                                                gap: "4px",
                                                            }}
                                                        >
                                                            <div>
                                                                <img src={images.comment1} alt="" />
                                                            </div>
                                                            <div
                                                                className={classes.numberCount}
                                                                style={{
                                                                    color: "#7C8694",
                                                                }}
                                                            >
                                                                {item.count_comment || 0}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <p>Không có dữ liệu</p>
                        )}
                    </div>
                </div>
            </div>
            {showQr && <QrCode onClose={() => setShowQr(false)} />}

            {showBirthdayPopup && (
                <div
                    style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100vw",
                        height: "100vh",
                        background: "rgba(0,0,0,0.25)",
                        zIndex: 9999,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <BirthdayPopup month={new Date().getMonth() + 1} onClose={() => setShowBirthdayPopup(false)} />
                </div>
            )}
        </PageComponent>
    );
};

export default ProfileComponent;
